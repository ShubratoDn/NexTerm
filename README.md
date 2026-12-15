<div align="center">

<img src="docs/assets/banner.png" alt="NexTerm: one tabbed workspace for every remote and local shell" width="100%">

<br>

[![Release](https://img.shields.io/github/v/release/ShubratoDn/NexTerm?color=2f6df6&label=release)](https://github.com/ShubratoDn/NexTerm/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f6df6.svg)](LICENSE)
![Electron](https://img.shields.io/badge/Electron-45-2f6df6)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-2f6df6)
![Platform](https://img.shields.io/badge/tested%20on-Windows-2f6df6)

**A fast, secure terminal workspace.** SSH with a built-in SFTP file browser, Telnet, serial and local shells, all in one tabbed window.

[Features](#features) · [Screenshots](#screenshots) · [Getting started](#getting-started) · [Shortcuts](#keyboard-shortcuts) · [Security](#security) · [Roadmap](#roadmap) · [Contributing](CONTRIBUTING.md)

</div>

---

## Why NexTerm

Working across servers, network gear and your own machine usually means a terminal, a separate SFTP client, a serial tool and a pile of saved connections. NexTerm puts them in one window:

- **One place for every connection.** Save sessions in folders, search them instantly, and open any of them from the sidebar or the command palette.
- **Files next to the shell.** Every SSH tab can show a file browser beside the terminal, with drag-and-drop upload.
- **Built to stay out of your way.** Keyboard-first, with shortcuts that do not collide with shell and editor keys, and clear states when a connection is slow, fails, or drops.

## Features

**Start without starting over**
- **Import your connections** from [MobaXterm](#importing-your-connections), PuTTY or an OpenSSH config. NexTerm finds them automatically, shows a preview with duplicates flagged, and imports the ones you choose
- The first-run screen leads with import, so a new install is never an empty list

**Sessions**
- SSH, **SFTP-only** (for servers that do not allow a shell), Telnet, serial (COM / tty) and local shell sessions in tabs
- Saved sessions with folders, instant search, duplicate, and quick connect (`user@host:port`, `[::1]:2222`)
- Reconnect a dropped session in one click; a failed connection keeps its tab with *Retry* and *Edit session*

**SSH & SFTP**
- Password, private key (with passphrase prompt) and SSH agent authentication
- File browser beside the terminal: breadcrumb navigation, sortable columns, multi-select, keyboard control
- Upload and download of files and whole folders (including drag and drop), rename, move, create file or folder, delete (with a preview when a folder is not empty)
- Live transfer progress: size done and total, percent, speed and time left, with a file counter for folders
- **Copy, cut and paste** files and folders (`Ctrl+C`, `Ctrl+X`, `Ctrl+V`), within a server or from one server to another. Nothing is overwritten: a clash becomes `name (1).ext`
- **Automatic updates** (Windows setup program): NexTerm downloads new versions in the background and offers a restart; no need to download and install again
- **Paste files from your computer**: copy files or folders in Windows Explorer (or your Linux file manager), click the file browser and press `Ctrl+V` to upload them
- **Edit** a remote file in a local editor (double-click, or `F4`) or **Open with…** any program. Saving there uploads the file back automatically, and NexTerm warns before overwriting a file that changed on the server in the meantime. Choose the editor in Settings → Files
- Right-click menus for files, folders and empty space, and a **Properties** dialog with size, dates, owner and editable permissions
- "Open terminal here" runs `cd` to a folder in the shell beside it
- Adjustable interface font and size (Settings → Appearance)
- Host key verification: confirm unknown hosts, hard refusal when a known host's key changes

**Server status bar**
- Live **CPU** (with a history graph), **memory**, **upload / download speed**, **uptime**, **logged-in users** and **disk usage** per mount, right under every SSH terminal, with colour warnings at 75% and 90%
- Click it for a details panel: load average, CPU model and cores, swap, per-interface traffic, a disk table and the **busiest processes**
- Read-only and agentless: a short script reads `/proc` over a separate SSH channel; nothing is installed on the server and your shell session is never touched

**Terminal**
- [xterm.js](https://xtermjs.org/) terminal with 256-colour and truecolour support, scrollback and in-terminal search
- **MultiExec**: type once, send to every connected tab (clearly flagged on the tab and in the status bar)
- Copy / paste, right-click menu, zoom, configurable font, cursor and scrollback

**Interface**
- Command palette (`Ctrl+Shift+P`) for sessions, tabs and actions
- **20 colour themes** (Dracula, Nord, Tokyo Night, Gruvbox, Solarized, Catppuccin, One Dark, GitHub, Rosé Pine, High Contrast and more, light and dark) that restyle the whole window and the terminal, plus seven **accent colours** and a "System" mode that follows Windows; switch from Settings or the command palette
- **Colourful file and folder icons** in the file browser: special folders (`.git`, `src`, `logs`, `.ssh`, `node_modules`, `docs`, `backups`...) and file types (code, config, scripts, archives, images, keys, Dockerfile...) each get their own icon and colour; bundled Inter and JetBrains Mono fonts so it looks the same everywhere
- Resizable sidebar and file browser, remembered between launches

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/hero-dark.png" alt="SSH session with the SFTP browser, dark theme"></td>
    <td width="50%"><img src="docs/assets/screenshots/hero-light.png" alt="SSH session with the SFTP browser, light theme"></td>
  </tr>
  <tr>
    <td align="center"><sub>SSH terminal with the file browser, dark theme</sub></td>
    <td align="center"><sub>Light theme</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/command-palette.png" alt="Command palette"></td>
    <td width="50%"><img src="docs/assets/screenshots/session-editor.png" alt="Session editor"></td>
  </tr>
  <tr>
    <td align="center"><sub>Command palette</sub></td>
    <td align="center"><sub>Session editor with inline validation</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/server-status.png" alt="Server status bar and details panel, dark theme"></td>
    <td width="50%"><img src="docs/assets/screenshots/server-status-light.png" alt="Server status details panel, light theme"></td>
  </tr>
  <tr>
    <td align="center"><sub>Live server status bar with the details panel</sub></td>
    <td align="center"><sub>The same in the light theme</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/onboarding.png" alt="First-run screen offering to import connections"></td>
    <td width="50%"><img src="docs/assets/screenshots/import.png" alt="Import dialog with a grouped preview"></td>
  </tr>
  <tr>
    <td align="center"><sub>First run: bring your connections with you</sub></td>
    <td align="center"><sub>Import preview: folders, duplicates and warnings</sub></td>
  </tr>
</table>

<sub>Screenshots use a local demo server and sample session names.</sub>

## Getting started

### Download (Windows)

Pick one from the [Releases page](https://github.com/ShubratoDn/NexTerm/releases):

| File | For |
|---|---|
| `NexTerm-v1.0.0-win-x64-setup.exe` | Most people. A normal setup program: installs for your account (no administrator rights), lets you choose the folder, adds Start Menu and Desktop shortcuts and an entry in *Apps & features* for uninstalling. |
| `NexTerm-v1.0.0-win-x64.msi` | IT administrators. Installs for all users, for Group Policy, Intune or SCCM deployment. |
| `NexTerm-v1.0.0-win-x64.zip` | Portable. Extract anywhere and run `NexTerm.exe`; nothing is installed. |

The **setup program updates itself**: when a new version is published, NexTerm downloads it in the background and shows *Update ready* in the status bar (Settings → About has the controls). The portable zip and the MSI do not update themselves; download the new file instead. Your sessions and settings live in `%APPDATA%\NexTerm` and are kept when you update or uninstall. The builds are not code-signed, so Windows SmartScreen may show *Windows protected your PC*; choose **More info, then Run anyway**. You can verify a download against `SHA256SUMS.txt` on the release page.

### Download (Linux, 64-bit)

**Debian, Ubuntu, Linux Mint and similar:** install the `.deb`. It adds NexTerm to the application menu and sets up the sandbox helper correctly.

```bash
sudo apt install ./NexTerm-v1.0.0-linux-x64.deb
nexterm
```

**Any other distribution:** use the portable archive.

```bash
tar -xzf NexTerm-v1.0.0-linux-x64.tar.gz
cd NexTerm-v1.0.0-linux-x64
./nexterm
```

On Ubuntu 24.04 and newer (which restrict unprivileged user namespaces) Electron's sandbox may refuse to start; run `./nexterm --no-sandbox` or follow the two-line fix in the included `README.txt`. Serial ports need membership of the `dialout` group.

**`.rpm` (Fedora, openSUSE) and AppImage are not published yet.** They can only be built on Linux (`npm run package:linux` on a Linux machine, VM or WSL), and the configuration for them is ready. The `.deb` and the archive were built on Windows and checked structurally (file modes, ownership, checksums), but **have not yet been installed or run on a real Linux machine**; please report what you find.

### Requirements (building from source)

- [Node.js](https://nodejs.org/) 22 or newer
- Windows 10/11 (the tested platform). Linux has a portable build that is not yet tested on a real machine; macOS is untested. See [Platform support](#platform-support).

### Run from source

```bash
git clone https://github.com/ShubratoDn/NexTerm.git
cd NexTerm
npm install
npm start
```

If your npm blocks install scripts, Electron's binary may not have been downloaded. Run it once:

```bash
node node_modules/electron/install.js
```

### Build a release

```bash
npm run package        # portable app folder: release/NexTerm-<platform>-<arch>/
npm run release        # the folder above, zipped, plus SHA256SUMS.txt
```

### Develop

```bash
npm run typecheck      # strict TypeScript for main, preload and renderer
npm test               # unit and integration tests
npm run build          # bundle everything into dist/
npm run brand          # regenerate logos, icons, banner and social preview from assets/icon.svg
```

## Using NexTerm

| I want to… | Do this |
|---|---|
| Bring my servers from MobaXterm, PuTTY or `~/.ssh/config` | **Import connections** (sidebar, welcome screen or `Ctrl+Shift+P`) |
| Save a connection | **New session** (`Ctrl+Shift+N`) |
| Connect once without saving | **Quick connect** (`Ctrl+Shift+K`), then type `admin@192.168.1.10:22` |
| Open a local shell | `Ctrl+Shift+T` |
| Find anything fast | `Ctrl+Shift+P` |
| Upload files over SFTP | Drag them onto the file browser, or use the upload button |
| Run one command on many servers | Turn on **MultiExec** in the status bar, then type in any tab |

## Importing your connections

Open **Import connections** from the welcome screen, the sidebar (download icon) or the command palette. NexTerm looks for your existing connections, lets you review them, and imports the ones you tick. Sessions that already exist in NexTerm (same type, host, port and user) are marked *Already added* and left unticked.

| Source | Where NexTerm looks | What is imported |
|---|---|---|
| **MobaXterm** | `%APPDATA%\MobaXterm\MobaXterm.ini` and the Program Files folders; or choose any `MobaXterm.ini` (for example in a portable install) or an exported `.mxtsessions` file | SSH, SFTP, Telnet and serial sessions with their folders |
| **PuTTY** | The Windows registry (`~/.putty/sessions` on Linux and macOS) | SSH, Telnet and serial sessions |
| **OpenSSH config** | `~/.ssh/config`, or a file you choose | Every concrete `Host` (wildcards are skipped; `Host *` values become defaults) |

For each session NexTerm reads the name, host, port, user name, the *path* of the private key file, and the folder. Nested MobaXterm folders become `Parent / Child`.

**Passwords are never imported.** MobaXterm keeps them in its own encrypted store and NexTerm does not touch it. The first time you connect you are asked for the password and can choose to save it (encrypted with your OS account).

**Not imported:** RDP, VNC, FTP, X11/XDMCP, Mosh, WSL and similar session types that NexTerm does not support, plus incomplete entries. The preview lists exactly what was skipped.

**Good to know**
- Importing never modifies the source. NexTerm only reads the connection fields, from locations it found itself or that you picked.
- **PuTTY keys:** NexTerm can use PuTTY `.ppk` files in format 2 with RSA keys. Newer `.ppk` files (format 3, or ed25519 keys) must first be converted: in PuTTYgen choose *Conversions → Export OpenSSH key*, then point the session at the exported file. NexTerm tells you this when it meets such a key.
- Sessions that use a jump host in an SSH config are imported without the jump host; the preview warns you.
- The SSH, SFTP, key-file and folder handling was checked against a real `MobaXterm.ini` and the PuTTY registry. The Telnet and serial mappings follow the file format but were only tested with sample data.

## Server status bar

After you connect to a server over SSH, a bar under the terminal shows how it is doing:

`host · CPU % + graph · memory used / total · ↑ upload · ↓ download · uptime · logged-in users · disk usage per mount · Details`

- **How it works.** Every few seconds NexTerm sends a short, read-only shell script to `sh -s` on a separate SSH channel. It reads `/proc` and runs `hostname`, `uname`, `who`, `df` (and `ps` while the details panel is open). CPU and network speed are calculated from the difference between two samples. Nothing is installed on the server and nothing is written to it.
- **Light on the server.** Only the tab you are looking at is sampled, every 3 seconds by default (change it in Settings, or turn the bar off there or from the command palette).
- **Linux servers** get the full bar. Other Unix-like systems may show a partial bar. If a server refuses the command (restricted accounts, SFTP-only chroots) the bar says so and offers *Try again*.
- **Not available for Windows servers** (see below), Telnet, serial and local sessions.

## Connecting to Windows servers

- **SSH and SFTP: yes, if the server runs OpenSSH.** Windows 10, 11 and Windows Server 2019 and newer include an OpenSSH server (Settings → Optional features → *OpenSSH Server*, then start the `sshd` service). NexTerm connects to it like any SSH host and opens the account's default shell (`cmd.exe` unless the administrator set PowerShell as the default). The file browser uses the server's SFTP subsystem. This has not been tested against a real Windows server yet.
- **Server status bar: not for Windows.** It reads Linux `/proc`, so a Windows server shows "not available". A Windows version (using PowerShell) is a possible future addition.
- **Remote Desktop (RDP): not supported.** NexTerm is a terminal and file-transfer client. RDP sessions found when importing from MobaXterm are skipped and listed as not imported.

## Where your data lives

Your data lives in the app's data folder (`%APPDATA%\NexTerm` on Windows): `sessions.json`, `settings.json` and `known_hosts.json`.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+Shift+N` | New session |
| `Ctrl+Shift+K` | Quick connect |
| `Ctrl+Shift+T` | New local terminal |
| `Ctrl+Shift+W` | Close tab |
| `Ctrl+Tab` / `Ctrl+Shift+Tab` | Next / previous tab |
| `Ctrl+Shift+B` | Show or hide the sidebar |
| `Ctrl+Shift+E` | Show or hide the file browser |
| `Ctrl+Shift+F` | Find in terminal |
| `Ctrl+Shift+C` / `Ctrl+Shift+V` | Copy / paste (`Ctrl+C` copies when text is selected) |
| `Ctrl` + mouse wheel, or `Ctrl+=` / `Ctrl+-` | Zoom in / out. Over (or with the keyboard focus in) the terminal or file browser, only those two zoom. Anywhere else the interface text size changes, and the terminal follows by the same amount |
| `Ctrl+0` | Reset all text sizes |

In the file browser: `Enter` open, `F4` edit, `Backspace` parent folder, `F2` rename, `Alt+Enter` properties, `Del` delete, `F5` refresh, `Ctrl+A` select all, `Ctrl+C` / `Ctrl+X` / `Ctrl+V` copy, cut and paste, `Ctrl+L` edit the path.

Application shortcuts use `Ctrl+Shift` so they never steal keys that shells and editors rely on (`Ctrl+W`, `Ctrl+K`, `Ctrl+B`, …).

## Security

NexTerm handles credentials and remote access, so the defaults are conservative. Details are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#security-model).

- **Host keys are verified.** An unknown host asks for confirmation (trust on first use) and the fingerprint is stored. A changed key is refused outright.
- **Saved passwords are encrypted** with the operating system's credential store through Electron `safeStorage`. If that store is unavailable, passwords are simply not saved.
- **The interface is isolated.** Context isolation and the sandbox are on, Node integration is off, a strict Content Security Policy blocks remote content, and the renderer only reaches the system through a small typed bridge.
- **Input is validated** in the main process; IPC messages must come from the app's own window.
- **No telemetry.** NexTerm makes no network connections except the ones you ask for.

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Platform support

| Platform | Status |
|---|---|
| Windows 10 / 11 | Tested |
| Linux (x64) | Portable `.tar.gz` available; built and inspected, not yet run on a real Linux machine |
| macOS | Not tested yet. Contributions and bug reports welcome |

## Roadmap

- [x] SFTP-only sessions (no shell), for servers that disallow one
- [x] Import from MobaXterm, PuTTY and OpenSSH config
- [x] Live server status bar for Linux servers
- [ ] Server status for Windows servers (PowerShell based)
- [ ] SSH port forwarding and tunnels
- [ ] Split panes
- [ ] Recursive folder upload and download
- [ ] Session import / export
- [ ] Publish AppImage, `.deb` and `.rpm` (configured; needs a Linux build machine)
- [ ] Windows installer, code signing and auto-update
- [ ] Macros and snippets
- [ ] Remote desktop and X11 forwarding (exploratory)

Have an idea? [Open a feature request](https://github.com/ShubratoDn/NexTerm/issues/new?template=feature_request.yml).

## Project layout

```
src/main       Main process: connections (SSH, Telnet, PTY, serial), SFTP, storage, validation
src/preload    The narrow, typed bridge exposed to the UI
src/renderer   The interface: terminals, sidebar, file browser, dialogs
src/shared     Types and helpers shared by both sides
src/test       Unit and integration tests (in-process SSH, SFTP and Telnet servers)
assets         The logo source and generated icons
docs           Architecture notes and README images
```

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first.

## Acknowledgements

NexTerm stands on excellent open-source work: [Electron](https://www.electronjs.org/), [xterm.js](https://xtermjs.org/), [ssh2](https://github.com/mscdex/ssh2), [node-pty](https://github.com/microsoft/node-pty) (via the [@lydell](https://github.com/lydell/node-pty) fork), [serialport](https://serialport.io/), [Lucide](https://lucide.dev/) icons, and the [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/) typefaces. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[MIT](LICENSE) © Shubrato Debnath
