export type SessionKind = 'ssh' | 'sftp' | 'telnet' | 'local' | 'serial';
export type AuthMethod = 'password' | 'key' | 'agent';

/** What the renderer sends when creating/editing a session. */
export interface SessionInput {
  id?: string;
  name: string;
  kind: SessionKind;
  folder?: string;
  host?: string;
  port?: number;
  username?: string;
  authMethod?: AuthMethod;
  /** undefined = keep stored value, null = clear, string = set (also used as key passphrase). */
  password?: string | null;
  keyPath?: string;
  shell?: string;
  serialPath?: string;
  baudRate?: number;
}

/** What the renderer receives: never contains secrets. */
export interface SessionSummary {
  id: string;
  name: string;
  kind: SessionKind;
  folder?: string;
  host?: string;
  port?: number;
  username?: string;
  authMethod?: AuthMethod;
  keyPath?: string;
  shell?: string;
  serialPath?: string;
  baudRate?: number;
  hasPassword: boolean;
}

export interface Settings {
  fontSize: number;
  /** First font family name; the renderer appends fallbacks. */
  fontFamily: string;
  /** "system" (follow the operating system) or the id of a theme from shared/themes.ts. */
  theme: string;
  /** "theme" keeps the accent colour of the chosen theme; otherwise the id of an accent from shared/themes.ts. */
  accent: string;
  /** Colourful icons that depend on the name of a file or folder, or the plain icons of older versions. */
  fileIcons: 'detailed' | 'simple';
  scrollback: number;
  cursorBlink: boolean;
  cursorStyle: 'block' | 'bar' | 'underline';
  /** Font family of the interface (not the terminal). */
  uiFontFamily: string;
  /** Base size of the interface text in pixels. */
  uiFontSize: number;
  /** Size of the file browser text relative to the interface size, in pixels (changed by zooming over it). */
  filesFontOffset: number;
  /** Show live server statistics under SSH terminals. */
  monitor: boolean;
  /** Seconds between server statistics samples. */
  monitorInterval: number;
  /**
   * Program used by "Edit" in the file browser (full path). Empty means the system's plain text editor.
   * It can only be set through the native file chooser in the main process, never from the page.
   */
  editorPath: string;
  /** Look for a new version of NexTerm now and then, and download it in the background. */
  autoUpdate: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  fontSize: 13,
  fontFamily: 'JetBrains Mono',
  theme: 'system',
  accent: 'theme',
  fileIcons: 'detailed',
  scrollback: 10000,
  cursorBlink: true,
  cursorStyle: 'bar',
  uiFontFamily: 'Inter',
  uiFontSize: 13,
  filesFontOffset: 0,
  monitor: true,
  monitorInterval: 3,
  editorPath: '',
  autoUpdate: true,
};

export interface OpenRequest {
  sessionId?: string;
  /** Unsaved "quick connect" session. */
  quick?: SessionInput;
  /** One-off secret supplied at connect time (never persisted). */
  password?: string;
  cols: number;
  rows: number;
}

export interface OpenResult {
  connId: string;
  title: string;
  sftp: boolean;
}

export interface SftpEntry {
  name: string;
  isDir: boolean;
  isLink: boolean;
  size: number;
  mtimeMs: number;
  mode: number;
}

export interface SerialPortInfo {
  path: string;
  manufacturer?: string;
}

/* ------------------------------------------------------------------ importing existing connections */

export type ImportSourceId = 'mobaxterm' | 'putty' | 'openssh';

/** A connection read from another tool. Never carries a secret. */
export interface ImportedSession {
  name: string;
  kind: SessionKind;
  folder?: string;
  host?: string;
  port?: number;
  username?: string;
  authMethod?: AuthMethod;
  keyPath?: string;
  serialPath?: string;
  baudRate?: number;
}

export interface ImportLocation {
  /** Absolute file path, or the literal "registry" for the Windows registry. */
  path: string;
  label: string;
  count: number;
}

export interface ImportSourceInfo {
  id: ImportSourceId;
  label: string;
  description: string;
  found: ImportLocation[];
  /** Whether the user can pick a file by hand. */
  canBrowse: boolean;
}

export interface ImportPreviewItem extends ImportedSession {
  /** Already saved in NexTerm (same type, host, port and user). */
  duplicate: boolean;
  /** The referenced private key file does not exist on this computer. */
  keyMissing: boolean;
}

export interface ImportPreview {
  source: ImportSourceId;
  path: string;
  sessions: ImportPreviewItem[];
  /** Entries that cannot be imported, grouped by reason. */
  unsupported: { label: string; count: number }[];
  /** Imported entries that may need attention. */
  notes: { label: string; count: number }[];
}

export interface ImportResult {
  added: number;
  skipped: number;
}
/* ------------------------------------------------------------------ live server statistics */

export interface DiskStat {
  mount: string;
  device: string;
  totalKb: number;
  usedKb: number;
  percent: number;
}

export interface NetInterfaceStat {
  name: string;
  /** Bytes per second since the previous sample (null on the first sample). */
  rxBps: number | null;
  txBps: number | null;
  rxTotal: number;
  txTotal: number;
}

export interface ProcessStat {
  pid: number;
  user: string;
  cpu: number;
  mem: number;
  command: string;
}

/** One sample of a server's health, read over a separate SSH channel (never through the user's shell). */
export interface ServerStats {
  at: number;
  host: string;
  os?: string;
  kernel?: string;
  arch?: string;
  cpuModel?: string;
  cores?: number;
  /** Overall CPU use, 0 to 100 (null until two samples exist). */
  cpuPercent: number | null;
  load: [number, number, number] | null;
  mem: { totalKb: number; usedKb: number; availKb: number; cachedKb: number; swapTotalKb: number; swapUsedKb: number } | null;
  /** Totals over all real network interfaces, bytes per second (null on the first sample). */
  netRxBps: number | null;
  netTxBps: number | null;
  interfaces: NetInterfaceStat[];
  uptimeSec: number | null;
  users: { name: string; count: number }[];
  disks: DiskStat[];
  /** Only present while the details panel is open. */
  processes?: ProcessStat[];
}
/* ------------------------------------------------------------------ file browser extras */

/** Full details of one remote file or folder (a symbolic link is described, not followed). */
export interface SftpStat {
  path: string;
  name: string;
  isDir: boolean;
  isLink: boolean;
  linkTarget?: string;
  /** For links: whether the target is a folder. */
  targetIsDir?: boolean;
  size: number;
  mode: number;
  uid: number;
  gid: number;
  atimeMs: number;
  mtimeMs: number;
}

export interface SftpTreeSize {
  bytes: number;
  files: number;
  dirs: number;
  /** The walk stopped at a safety limit, so the numbers are a lower bound. */
  truncated: boolean;
}

export type PasteConflictMode = 'keep-both' | 'replace';

export interface PasteConflictItem {
  name: string;
  isDir: boolean;
}

export interface PasteFilesPrepared {
  token: string;
  conflicts: PasteConflictItem[];
  total: number;
}

export interface TreeTransferResult {
  files: number;
  folders: number;
  /** Entries that could not be transferred (symbolic links, unreadable files, invalid names). */
  skipped: number;
  firstError?: string;
  dir?: string | null;
}
/** Live state of one file transfer, pushed from the main process while it runs. */
export interface TransferProgress {
  id: number;
  direction: 'upload' | 'download' | 'copy';
  /** Short description, for example "report.csv" or "3 items". */
  title: string;
  state: 'preparing' | 'running' | 'done' | 'error';
  totalBytes: number;
  doneBytes: number;
  /** Bytes per second over the last few seconds. */
  speed: number;
  /** Seconds left at the current speed, or null while it is not known. */
  etaSec: number | null;
  filesDone: number;
  filesTotal: number;
  /** Name of the file being transferred right now. */
  current: string;
  error?: string;
}

/** What happened to a remote file that is open in a local program. */
export interface EditStatus {
  id: number;
  name: string;
  remotePath: string;
  state: 'uploading' | 'saved' | 'conflict' | 'error';
  message?: string;
}

/** A remote file that was opened in a local program; saved changes are uploaded automatically. */
export interface EditOpened {
  id: number;
  name: string;
  /** Short name of the program it was opened in. */
  program: string;
}

/** State of the automatic update. */
export interface UpdateStatus {
  state: 'unsupported' | 'idle' | 'checking' | 'downloading' | 'ready' | 'current' | 'error';
  /** The version that is running. */
  current: string;
  /** The newer version, while it downloads and once it is ready. */
  version?: string;
  /** Download progress, 0 to 100. */
  percent?: number;
  /** Why updates are unavailable, or what went wrong. */
  message?: string;
  /** When the last check finished (ms since 1970). */
  checkedAt?: number;
}
