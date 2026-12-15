import { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, shell, webContents } from 'electron';
import type { IpcMainInvokeEvent } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { SerialPort } from 'serialport';
import { KnownHosts, SessionStore, SettingsStore } from './store';
import type { ResolvedSession } from './store';
import { openLocal, openSerial, openSsh, openTelnet } from './connections';
import type { Conn } from './connections';
import { assertBaseName, chmodRemote, downloadTree, joinRemote, mkfileRemote, planLocalUpload, planRemoteDownload, removeTree, sftpOps, statRemote, treeSizeRemote, uniqueName, uploadTree } from './sftp';
import { Transfer } from './transfer';
import { EditManager, validateProgram } from './editor';
import { copyItems } from './sftp-copy';
import { readClipboardFiles } from './os-clipboard';
import { Updater } from './updater';
import { checkSize, parseSessionInput, parseSettingsPatch } from './validate';
import { MonitorHub } from './monitor';
import { REGISTRY, buildPreview, detectSources, loadSource } from './importers';
import { sessionKey } from './importers/common';
import type { ImportSourceId, OpenRequest, OpenResult, PasteConflictItem, PasteConflictMode, PasteFilesPrepared, TreeTransferResult } from '../shared/types';

const INDEX = path.join(__dirname, '..', 'renderer', 'index.html');
const INDEX_URL = pathToFileURL(INDEX).href;

interface Live {
  conn: Conn;
  owner: number;
  closed: boolean;
}
const live = new Map<string, Live>();
const dropped = new Set<string>();
const importAllowed = new Set<string>();
interface PendingPaste {
  owner: number;
  connId: string;
  remoteDir: string;
  files: string[];
  expiresAt: number;
}
const pendingPastes = new Map<string, PendingPaste>();
const TITLEBAR_HEIGHT = 40;

/** Starts a transfer whose progress is pushed to the window that asked for it. */
function startTransfer(e: IpcMainInvokeEvent, direction: 'upload' | 'download' | 'copy', title: string): Transfer {
  return new Transfer(direction, title, (p) => {
    if (!e.sender.isDestroyed()) e.sender.send('transfer:progress', p);
  });
}

/** Runs a transfer and tells the window how it ended. */
async function runTransfer<T>(t: Transfer, fn: () => Promise<T>): Promise<T> {
  try {
    const r = await fn();
    t.finish();
    return r;
  } catch (err) {
    t.finish((err as Error).message);
    throw err;
  }
}

let hub: MonitorHub;
let editing: EditManager;
let updater: Updater;
let sessions: SessionStore;
let settings: SettingsStore;
let knownHosts: KnownHosts;

function trusted(e: IpcMainInvokeEvent | Electron.IpcMainEvent): void {
  const url = e.senderFrame?.url ?? '';
  if (url.split('#')[0] !== INDEX_URL) throw new Error('untrusted sender');
}

function str(v: unknown, field: string): string {
  if (typeof v !== 'string' || v.length === 0 || v.length > 4096 || v.includes('\0')) {
    throw new Error(`invalid ${field}`);
  }
  return v;
}

function getLive(connId: unknown, owner: number): Live {
  const l = live.get(str(connId, 'connection'));
  if (!l || l.owner !== owner) throw new Error('connection not found');
  return l;
}

async function getSftp(connId: unknown, owner: number) {
  const l = getLive(connId, owner);
  if (!l.conn.sftp) throw new Error('SFTP is only available for SSH sessions');
  return l.conn.sftp();
}

async function verifyHostKey(host: string, port: number, fingerprint: string): Promise<boolean> {
  const known = knownHosts.get(host, port);
  if (known === fingerprint) return true;
  if (known) {
    await dialog.showMessageBox({
      type: 'error',
      title: 'Host key changed',
      message: `The host key for ${host}:${port} has CHANGED.`,
      detail:
        `Stored:  ${known}\nOffered: ${fingerprint}\n\nThis could mean someone is intercepting the connection. ` +
        'The connection was refused. If the change is expected, remove the entry from known_hosts.json in the app data folder.',
    });
    throw new Error('Host key verification failed (key changed)');
  }
  const r = await dialog.showMessageBox({
    type: 'question',
    buttons: ['Trust and connect', 'Cancel'],
    defaultId: 1,
    cancelId: 1,
    title: 'Unknown host',
    message: `The authenticity of ${host}:${port} cannot be established.`,
    detail: `Key fingerprint: ${fingerprint}\n\nOnly continue if you recognise this fingerprint.`,
  });
  if (r.response !== 0) throw new Error('Host key rejected by user');
  knownHosts.set(host, port, fingerprint);
  return true;
}

function resolveRequest(req: OpenRequest): { session: ResolvedSession; title: string } {
  let session: ResolvedSession;
  if (req.sessionId) {
    session = sessions.resolve(str(req.sessionId, 'session'));
  } else if (req.quick) {
    session = { ...parseSessionInput(req.quick), id: 'quick', password: undefined };
    if (typeof req.quick.password === 'string') session.password = req.quick.password;
  } else {
    throw new Error('no session given');
  }
  if (typeof req.password === 'string') session.password = req.password;
  const title =
    session.name || (session.kind === 'ssh' || session.kind === 'sftp' ? `${session.username ?? ''}@${session.host}` : (session.host ?? session.kind));
  return { session, title };
}

async function openConnection(e: IpcMainInvokeEvent, req: OpenRequest): Promise<OpenResult> {
  const size = checkSize(req.cols, req.rows);
  const { session, title } = resolveRequest(req);
  const connId = randomUUID();
  const owner = e.sender.id;
  const sender = e.sender;

  const handlers = {
    onData: (d: Uint8Array) => {
      if (!sender.isDestroyed()) sender.send('conn:data', connId, d);
    },
    onClose: (reason?: string) => {
      const l = live.get(connId);
      if (!l || l.closed) return;
      l.closed = true;
      hub?.stop(connId);
      live.delete(connId);
      if (!sender.isDestroyed()) sender.send('conn:closed', connId, reason);
    },
  };

  let conn: Conn;
  switch (session.kind) {
    case 'ssh':
      conn = await openSsh(session, size, handlers, verifyHostKey);
      break;
    case 'sftp':
      conn = await openSsh(session, size, handlers, verifyHostKey, 'sftp');
      break;
    case 'telnet':
      conn = await openTelnet(session, size, handlers);
      break;
    case 'local':
      conn = await openLocal(session, size, handlers);
      break;
    case 'serial':
      conn = await openSerial(session, handlers);
      break;
  }
  live.set(connId, { conn, owner, closed: false });
  return { connId, title, sftp: session.kind === 'ssh' || session.kind === 'sftp' };
}

/** Uploads local files and folders to `remoteDir`. `allow` decides which of the paths may be used. Links are skipped. */
async function uploadLocalPaths(
  e: IpcMainInvokeEvent,
  s: Awaited<ReturnType<typeof getSftp>>,
  remoteDir: string,
  paths: string[],
  allow: (local: string) => boolean,
  /** Give a file a new name instead of replacing a file of the same name on the server. */
  keepExisting = false,
  /** Merge/overwrite into an existing folder of the same name instead of creating a numbered copy. */
  replaceFolders = false,
): Promise<TreeTransferResult> {
  const out: TreeTransferResult = { files: 0, folders: 0, skipped: 0 };
  const accepted: { local: string; kind: 'file' | 'dir' }[] = [];
  for (const local of paths) {
    if (!allow(local)) {
      out.skipped++;
      continue;
    }
    try {
      const st = fs.lstatSync(local);
      if (st.isSymbolicLink()) out.skipped++;
      else if (st.isFile()) accepted.push({ local, kind: 'file' });
      else if (st.isDirectory()) accepted.push({ local, kind: 'dir' });
      else out.skipped++;
    } catch {
      out.skipped++; // vanished
    }
  }
  for (const a of accepted) if (a.kind === 'file') assertBaseName(path.basename(a.local));
  if (accepted.length === 0) return out;

  const t = startTransfer(e, 'upload', accepted.length === 1 ? path.basename(accepted[0].local) : `${accepted.length} items`);
  return runTransfer(t, async () => {
    const plan = planLocalUpload(accepted.map((a) => a.local));
    t.setTotals(plan.bytes, plan.files);
    const taken = keepExisting ? new Set((await sftpOps.list(s, remoteDir)).map((x) => x.name)) : null;
    for (const a of accepted) {
      if (a.kind === 'file') {
        const base = path.basename(a.local);
        const name = taken ? uniqueName(base, (c) => taken.has(c)) : base;
        taken?.add(name);
        await sftpOps.put(s, a.local, joinRemote(remoteDir, name), t);
        out.files++;
      } else {
        const r = await uploadTree(s, a.local, remoteDir, t, replaceFolders);
        out.files += r.files;
        out.folders += r.folders;
        out.skipped += r.skipped;
        out.firstError ??= r.firstError;
      }
    }
    return out;
  });
}

function registerIpc(): void {
  const handle = (ch: string, fn: (e: IpcMainInvokeEvent, ...a: unknown[]) => unknown) =>
    ipcMain.handle(ch, async (e, ...a) => {
      trusted(e);
      return fn(e, ...a);
    });

  handle('app:version', () => app.getVersion());
  handle('update:status', () => updater.current);
  handle('update:check', () => updater.check());
  handle('update:install', () => updater.install());
  // The page may not use navigator.clipboard (it needs a permission that is always denied here), so copy and paste go through here.
  handle('clipboard:write', (_e, text) => {
    if (typeof text !== 'string' || text.length > 20_000_000) throw new Error('invalid clipboard text');
    clipboard.writeText(text);
  });
  handle('clipboard:read', () => clipboard.readText());
  handle('sessions:list', () => sessions.list());
  handle('sessions:save', (_e, input) => sessions.save(parseSessionInput(input)));
  handle('sessions:delete', (_e, id) => sessions.delete(str(id, 'id')));
  handle('sessions:duplicate', (_e, id) => sessions.duplicate(str(id, 'id')));
  handle('settings:get', () => settings.get());
  handle('settings:set', (_e, patch) => settings.patch(parseSettingsPatch(patch)));
  handle('serial:list', async () =>
    (await SerialPort.list()).map((p) => ({ path: p.path, manufacturer: p.manufacturer })),
  );
  handle('dialog:key', async (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const r = await dialog.showOpenDialog(win, { title: 'Select private key', properties: ['openFile'] });
    return r.canceled ? null : r.filePaths[0];
  });

  // ---- importing connections from other tools
  const importSource = (v: unknown): ImportSourceId => {
    if (v !== 'mobaxterm' && v !== 'putty' && v !== 'openssh') throw new Error('unknown import source');
    return v;
  };
  const allowImport = (p: string) => importAllowed.add(path.resolve(p));

  handle('import:detect', () => detectSources(allowImport));
  handle('import:pick', async (e, source) => {
    const id = importSource(source);
    if (id === 'putty') throw new Error('PuTTY sessions are read from the system');
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const filters =
      id === 'mobaxterm'
        ? [{ name: 'MobaXterm sessions', extensions: ['ini', 'mxtsessions'] }, { name: 'All files', extensions: ['*'] }]
        : [{ name: 'All files', extensions: ['*'] }];
    const r = await dialog.showOpenDialog(win, { title: id === 'mobaxterm' ? 'Select MobaXterm.ini or an exported .mxtsessions file' : 'Select an SSH config file', properties: ['openFile'], filters });
    if (r.canceled || !r.filePaths[0]) return null;
    allowImport(r.filePaths[0]);
    return r.filePaths[0];
  });
  handle('import:preview', async (_e, source, p) => {
    const id = importSource(source);
    const location = str(p, 'path');
    // Only locations the app itself found or the user chose in the file dialog may be read.
    if (id === 'putty' ? location !== REGISTRY : !importAllowed.has(path.resolve(location))) throw new Error('That location was not selected');
    const result = await loadSource(id, id === 'putty' ? REGISTRY : path.resolve(location));
    const existing = new Set(sessions.list().map((s) => sessionKey(s)));
    return buildPreview(id, location, result, existing);
  });
  handle('import:commit', (_e, items, skip) => {
    if (!Array.isArray(items) || items.length === 0 || items.length > 2000) throw new Error('invalid session list');
    const valid = items.map((i) => parseSessionInput({ ...(i as object), id: undefined, password: undefined }));
    return sessions.importMany(valid, skip !== false);
  });

  handle('conn:open', (e, req) => openConnection(e, req as OpenRequest));

  // Fire-and-forget channels.
  ipcMain.on('conn:write', (e, connId, data) => {
    try {
      trusted(e);
      if (typeof data !== 'string' || data.length > 1_000_000) return;
      getLive(connId, e.sender.id).conn.write(data);
    } catch {
      /* connection gone */
    }
  });
  ipcMain.on('conn:resize', (e, connId, cols, rows) => {
    try {
      trusted(e);
      const s = checkSize(cols, rows);
      getLive(connId, e.sender.id).conn.resize(s.cols, s.rows);
    } catch {
      /* ignore */
    }
  });
  ipcMain.on('conn:close', (e, connId) => {
    try {
      trusted(e);
      hub?.stop(String(connId));
      getLive(connId, e.sender.id).conn.close();
    } catch {
      /* ignore */
    }
  });

  // ---- live server statistics (SSH shell sessions only)
  handle('monitor:start', (e, id) => {
    const l = getLive(id, e.sender.id);
    if (!l.conn.exec) return;
    hub.start(String(id), l.conn);
  });
  handle('monitor:stop', (e, id) => {
    getLive(id, e.sender.id);
    hub.stop(String(id));
  });
  handle('monitor:detail', (e, id, on) => {
    getLive(id, e.sender.id);
    hub.setDetail(String(id), on === true);
  });
  handle('monitor:refresh', (e, id) => {
    hub.refresh(String(id), getLive(id, e.sender.id).conn);
  });

  ipcMain.on('drop:register', (e, p) => {
    try {
      trusted(e);
      if (typeof p === 'string' && path.isAbsolute(p) && !p.includes('\0')) {
        if (dropped.size > 5000) dropped.clear();
        dropped.add(p);
      }
    } catch {
      /* ignore */
    }
  });
  ipcMain.on('ui:titlebar', (e, bg, fg) => {
    try {
      trusted(e);
      const color = /^#[0-9a-f]{6}$/i;
      if (process.platform !== 'win32' || typeof bg !== 'string' || typeof fg !== 'string') return;
      if (!color.test(bg) || !color.test(fg)) return;
      BrowserWindow.fromWebContents(e.sender)?.setTitleBarOverlay({ color: bg, symbolColor: fg, height: TITLEBAR_HEIGHT });
    } catch {
      /* ignore */
    }
  });

  handle('sftp:uploadPaths', async (e, id, dir, paths) => {
    const s = await getSftp(id, e.sender.id);
    if (!Array.isArray(paths) || paths.length > 1000) throw new Error('invalid file list');
    // Only files and folders the user dropped onto the window are accepted, and each registration is single-use.
    return uploadLocalPaths(e, s, str(dir, 'path'), paths.map((p) => str(p, 'path')), (local) => dropped.delete(local));
  });

  // Paste files that were copied in the system's file manager (Explorer, Files...). The list is read here from the
  // operating system's clipboard, never taken from the page. Prepared pastes are single-use and bound to this window.
  const parseConflict = (v: unknown): PasteConflictMode => {
    if (v === undefined || v === 'keep-both') return 'keep-both';
    if (v === 'replace') return 'replace';
    throw new Error('invalid conflict resolution');
  };
  const prunePendingPastes = () => {
    const now = Date.now();
    for (const [k, v] of pendingPastes) if (v.expiresAt <= now) pendingPastes.delete(k);
  };
  handle('sftp:preparePasteFiles', async (e, id, dir): Promise<PasteFilesPrepared | null> => {
    prunePendingPastes();
    const connId = str(id, 'connection');
    const s = await getSftp(connId, e.sender.id);
    const remoteDir = str(dir, 'path');
    const files = await readClipboardFiles();
    if (files.length === 0) return null;
    const existing = new Map((await sftpOps.list(s, remoteDir)).map((x) => [x.name, x]));
    const conflicts: PasteConflictItem[] = [];
    const seen = new Set<string>();
    for (const local of files) {
      const name = path.basename(local);
      if (!seen.has(name) && existing.has(name)) {
        seen.add(name);
        conflicts.push({ name, isDir: existing.get(name)!.isDir });
      }
    }
    const token = randomUUID();
    pendingPastes.set(token, { owner: e.sender.id, connId, remoteDir, files, expiresAt: Date.now() + 5 * 60_000 });
    return { token, conflicts, total: files.length };
  });
  handle('sftp:commitPasteFiles', async (e, token, conflict) => {
    prunePendingPastes();
    const key = str(token, 'paste token');
    const pending = pendingPastes.get(key);
    if (!pending || pending.owner !== e.sender.id) throw new Error('paste operation expired');
    pendingPastes.delete(key);
    const mode = parseConflict(conflict);
    const s = await getSftp(pending.connId, e.sender.id);
    return uploadLocalPaths(e, s, pending.remoteDir, pending.files, () => true, mode === 'keep-both', mode === 'replace');
  });
  handle('sftp:cancelPasteFiles', (e, token) => {
    const key = str(token, 'paste token');
    const pending = pendingPastes.get(key);
    if (pending && pending.owner === e.sender.id) pendingPastes.delete(key);
  });

  // ---- open remote files in a local program (Edit / Open with); saved changes are uploaded again
  handle('sftp:edit', async (e, id, p, mode) => {
    if (mode !== 'edit' && mode !== 'default' && mode !== 'choose') throw new Error('invalid mode');
    return editing.start(e.sender.id, id, str(p, 'path'), mode);
  });
  handle('edit:resolve', (e, id, overwrite) => {
    if (typeof id !== 'number') throw new Error('invalid edit');
    editing.resolve(e.sender.id, id, overwrite === true);
  });
  // The editor program can only be chosen through this native dialog, so a compromised page cannot pick one.
  handle('editor:choose', async (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const r = await dialog.showOpenDialog(win, {
      title: 'Choose the program used to edit files',
      properties: ['openFile'],
      filters: process.platform === 'win32' ? [{ name: 'Programs', extensions: ['exe', 'com'] }] : undefined,
    });
    if (r.canceled || !r.filePaths[0]) return null;
    const err = validateProgram(r.filePaths[0]);
    if (err) throw new Error(err);
    settings.patch({ editorPath: r.filePaths[0] });
    return r.filePaths[0];
  });
  handle('editor:clear', () => {
    settings.patch({ editorPath: '' });
  });

  // ---- copy / cut / paste of remote files, on one server or between two
  handle('sftp:copy', async (e, fromId, paths, toId, dir, move, conflict) => {
    if (!Array.isArray(paths) || paths.length === 0 || paths.length > 1000) throw new Error('invalid file list');
    const from = await getSftp(fromId, e.sender.id);
    const to = fromId === toId ? from : await getSftp(toId, e.sender.id);
    const items = paths.map((x) => str(x, 'path'));
    const isMove = move === true;
    const conflictMode = parseConflict(conflict);
    let t: Transfer | undefined;
    try {
      const r = await copyItems(from, items, to, str(dir, 'path'), { move: isMove, sameConn: fromId === toId, conflict: conflictMode }, (bytes, files) => {
        t = startTransfer(e, 'copy', items.length === 1 ? path.posix.basename(items[0].replace(/\/+$/, '')) : `${items.length} items`);
        t.setTotals(bytes, files);
        return t;
      });
      t?.finish();
      return r;
    } catch (err) {
      t?.finish((err as Error).message);
      throw err;
    }
  });

  handle('sftp:mkfile', async (e, id, p) => mkfileRemote(await getSftp(id, e.sender.id), str(p, 'path')));
  handle('sftp:stat', async (e, id, p) => statRemote(await getSftp(id, e.sender.id), str(p, 'path')));
  handle('sftp:chmod', async (e, id, p, mode) => {
    if (typeof mode !== 'number' || !Number.isInteger(mode) || mode < 0 || mode > 0o7777) throw new Error('invalid permissions');
    return chmodRemote(await getSftp(id, e.sender.id), str(p, 'path'), mode);
  });
  handle('sftp:treeSize', async (e, id, p) => treeSizeRemote(await getSftp(id, e.sender.id), str(p, 'path')));
  handle('sftp:removeTree', async (e, id, p) => removeTree(await getSftp(id, e.sender.id), str(p, 'path')));
  handle('sftp:downloadTree', async (e, id, p) => {
    const s = await getSftp(id, e.sender.id);
    const remote = str(p, 'path');
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const r = await dialog.showOpenDialog(win, { title: 'Choose where to save the folder', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { files: 0, folders: 0, skipped: 0, dir: null } satisfies TreeTransferResult;
    const t = startTransfer(e, 'download', path.posix.basename(remote.replace(/\/+$/, '')));
    return runTransfer(t, async () => {
      const plan = await planRemoteDownload(s, [remote]);
      t.setTotals(plan.bytes, plan.files);
      return downloadTree(s, remote, r.filePaths[0], t, plan.walks.get(remote));
    });
  });
  handle('sftp:uploadFolder', async (e, id, dir) => {
    const s = await getSftp(id, e.sender.id);
    const remoteDir = str(dir, 'path');
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const r = await dialog.showOpenDialog(win, { title: 'Choose a folder to upload', properties: ['openDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { files: 0, folders: 0, skipped: 0 } satisfies TreeTransferResult;
    const t = startTransfer(e, 'upload', path.basename(r.filePaths[0]));
    return runTransfer(t, async () => {
      const plan = planLocalUpload([r.filePaths[0]]);
      t.setTotals(plan.bytes, plan.files);
      return uploadTree(s, r.filePaths[0], remoteDir, t);
    });
  });
  handle('sftp:realpath', async (e, id, p) => sftpOps.realpath(await getSftp(id, e.sender.id), str(p, 'path')));
  handle('sftp:list', async (e, id, p) => sftpOps.list(await getSftp(id, e.sender.id), str(p, 'path')));
  handle('sftp:mkdir', async (e, id, p) => sftpOps.mkdir(await getSftp(id, e.sender.id), str(p, 'path')));
  handle('sftp:rename', async (e, id, a, b) =>
    sftpOps.rename(await getSftp(id, e.sender.id), str(a, 'path'), str(b, 'path')),
  );
  handle('sftp:remove', async (e, id, p, isDir) => {
    const s = await getSftp(id, e.sender.id);
    return isDir === true ? sftpOps.rmdir(s, str(p, 'path')) : sftpOps.unlink(s, str(p, 'path'));
  });
  handle('sftp:download', async (e, id, remote) => {
    const s = await getSftp(id, e.sender.id);
    const remotePath = str(remote, 'path');
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const r = await dialog.showSaveDialog(win, { defaultPath: path.posix.basename(remotePath) });
    if (r.canceled || !r.filePath) return null;
    const t = startTransfer(e, 'download', path.posix.basename(remotePath));
    await runTransfer(t, async () => {
      t.setTotals((await sftpOps.sizeOf(s, remotePath)).size, 1);
      await sftpOps.get(s, remotePath, r.filePath!, t);
    });
    return r.filePath;
  });
  handle('sftp:downloadMany', async (e, id, remotes) => {
    const s = await getSftp(id, e.sender.id);
    if (!Array.isArray(remotes) || remotes.length === 0 || remotes.length > 1000) throw new Error('invalid file list');
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const r = await dialog.showOpenDialog(win, { title: 'Choose download folder', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { saved: 0, skipped: 0, dir: null };
    const dir = r.filePaths[0];
    const items = remotes.map((x) => str(x, 'path'));
    for (const remotePath of items) assertBaseName(path.posix.basename(remotePath));
    const t = startTransfer(e, 'download', items.length === 1 ? path.posix.basename(items[0]) : `${items.length} items`);
    return runTransfer(t, async () => {
      const plan = await planRemoteDownload(s, items);
      t.setTotals(plan.bytes, plan.files);
      let saved = 0;
      let skipped = 0;
      for (const remotePath of items) {
        const walk = plan.walks.get(remotePath);
        if (walk) {
          const r = await downloadTree(s, remotePath, dir, t, walk);
          saved += r.files;
          skipped += r.skipped;
          continue;
        }
        const name = path.posix.basename(remotePath);
        const target = path.join(dir, uniqueName(name, (c) => fs.existsSync(path.join(dir, c))));
        await sftpOps.get(s, remotePath, target, t);
        saved++;
      }
      return { saved, skipped, dir };
    });
  });
  handle('sftp:upload', async (e, id, dir) => {
    const s = await getSftp(id, e.sender.id);
    const remoteDir = str(dir, 'path');
    const win = BrowserWindow.fromWebContents(e.sender)!;
    const r = await dialog.showOpenDialog(win, { properties: ['openFile', 'multiSelections'] });
    if (r.canceled || r.filePaths.length === 0) return 0;
    for (const f of r.filePaths) assertBaseName(path.basename(f));
    const t = startTransfer(e, 'upload', r.filePaths.length === 1 ? path.basename(r.filePaths[0]) : `${r.filePaths.length} files`);
    return runTransfer(t, async () => {
      const plan = planLocalUpload(r.filePaths);
      t.setTotals(plan.bytes, plan.files);
      for (const f of r.filePaths) await sftpOps.put(s, f, joinRemote(remoteDir, path.basename(f)), t);
      return r.filePaths.length;
    });
  });
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 720,
    minHeight: 480,
    title: 'NexTerm',
    backgroundColor: '#17181b',
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.png'),
    ...(process.platform === 'win32'
      ? {
          // Tabs live in the title bar; Windows draws the caption buttons over it.
          titleBarStyle: 'hidden' as const,
          titleBarOverlay: { color: '#17181b', symbolColor: '#e6e7ea', height: TITLEBAR_HEIGHT },
        }
      : {}),
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (ev, url) => {
    if (url.split('#')[0] !== INDEX_URL) ev.preventDefault();
  });
  win.webContents.session.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  void win.loadFile(INDEX);
}

/** Early builds were named "termdeck"; carry their saved data over once. */
function migrateLegacyData(): void {
  try {
    // Everything here is best effort and must never stop the app from starting.
    const target = app.getPath('userData');
    const legacy = path.join(app.getPath('appData'), 'termdeck');
    if (legacy === target || !fs.existsSync(legacy) || fs.existsSync(path.join(target, 'sessions.json'))) return;
    fs.mkdirSync(target, { recursive: true });
    for (const f of ['sessions.json', 'settings.json', 'known_hosts.json']) {
      const src = path.join(legacy, f);
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(target, f));
    }
  } catch {
    /* best effort: the app simply starts fresh if this fails */
  }
}

app.whenReady().then(() => {
  migrateLegacyData();
  sessions = new SessionStore();
  settings = new SettingsStore();
  knownHosts = new KnownHosts();
  hub = new MonitorHub(
    () => settings.get().monitorInterval * 1000,
    (connId, stats) => {
      const l = live.get(connId);
      const wc = l ? webContents.fromId(l.owner) : undefined;
      if (wc && !wc.isDestroyed()) wc.send('monitor:stats', connId, stats);
    },
  );
  editing = new EditManager({
    sftp: (connId, owner) => getSftp(connId, owner),
    send: (owner, status) => {
      const wc = webContents.fromId(owner);
      if (wc && !wc.isDestroyed()) wc.send('edit:status', status);
    },
    getEditorPath: () => settings.get().editorPath,
    setEditorPath: (p) => void settings.patch({ editorPath: p }),
    chooseProgram: async (owner, title) => {
      const wc = webContents.fromId(owner);
      const win = wc ? BrowserWindow.fromWebContents(wc) : null;
      const opts = { title, properties: ['openFile' as const], filters: process.platform === 'win32' ? [{ name: 'Programs', extensions: ['exe', 'com'] }] : undefined };
      const r = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts);
      return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
    },
    openDefault: (file) => shell.openPath(file),
    startTransfer: (owner, direction, title) =>
      new Transfer(direction, title, (p) => {
        const wc = webContents.fromId(owner);
        if (wc && !wc.isDestroyed()) wc.send('transfer:progress', p);
      }),
    tmpRoot: path.join(app.getPath('userData'), 'edit-tmp'),
  });
  updater = new Updater(
    (s) => {
      for (const wc of webContents.getAllWebContents()) if (!wc.isDestroyed()) wc.send('update:status', s);
    },
    () => settings.get().autoUpdate,
  );
  Menu.setApplicationMenu(null);
  registerIpc();
  createWindow();
  updater.start();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  hub?.stopAll();
  editing?.cleanup();
  for (const l of live.values()) {
    try {
      l.conn.close();
    } catch {
      /* ignore */
    }
  }
});

app.on('window-all-closed', () => app.quit());
