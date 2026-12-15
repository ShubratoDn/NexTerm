// Chooses the icon and colour of a file or folder in the file browser. Pure functions, covered by unit tests.
// The renderer maps `icon` to a bundled Lucide icon and `tone` to a colour taken from the current theme.

export type Tone = 'accent' | 'plain' | 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'magenta';

export type KindIcon =
  | 'file' | 'file-text' | 'file-code' | 'file-archive' | 'file-image' | 'file-json' | 'file-spreadsheet' | 'file-audio'
  | 'file-video' | 'file-terminal' | 'file-cog' | 'file-lock' | 'file-key' | 'file-diff' | 'file-type' | 'file-digit'
  | 'file-badge' | 'file-clock'
  | 'link' | 'package' | 'container' | 'book-open' | 'database' | 'disc-3' | 'presentation'
  | 'folder' | 'folder-git-2' | 'folder-code' | 'folder-cog' | 'folder-clock' | 'folder-sync' | 'folder-heart' | 'folder-root'
  | 'folder-key' | 'folder-lock' | 'folder-archive' | 'folder-down' | 'folder-up' | 'folder-pen' | 'folder-check'
  | 'folder-output' | 'folder-tree' | 'folder-dot' | 'folder-kanban' | 'folder-input' | 'folder-closed';

/** What kind of thing a file is; the file browser uses it to decide, for example, that an image is not opened as text. */
export type Group =
  | 'folder' | 'link' | 'image' | 'audio' | 'video' | 'archive' | 'package' | 'disc' | 'code' | 'data' | 'config' | 'shell'
  | 'text' | 'sheet' | 'document' | 'slides' | 'secret' | 'binary' | 'font' | 'database' | 'other';

export interface FileKind {
  icon: KindIcon;
  tone: Tone;
  group: Group;
}

const k = (icon: KindIcon, tone: Tone, group: Group): FileKind => ({ icon, tone, group });

// ------------------------------------------------------------------------------------------------------ folders

const FOLDER_NAMES: Record<string, FileKind> = {};
const folders = (names: string, kind: FileKind) => names.split(' ').forEach((n) => (FOLDER_NAMES[n] = kind));

folders('.git .github .gitlab .svn .hg', k('folder-git-2', 'orange', 'folder'));
folders('src source sources lib libs app apps packages pkg include internal cmd', k('folder-code', 'blue', 'folder'));
folders('bin sbin scripts script tools', k('folder-code', 'green', 'folder'));
folders('etc conf config configs .config cfg settings .vscode .idea', k('folder-cog', 'yellow', 'folder'));
folders('log logs', k('folder-clock', 'orange', 'folder'));
folders('tmp temp cache .cache .npm', k('folder-sync', 'plain', 'folder'));
folders('home', k('folder-heart', 'magenta', 'folder'));
folders('root', k('folder-root', 'red', 'folder'));
folders('.ssh .gnupg ssl certs certificates keys private secrets .secrets', k('folder-key', 'red', 'folder'));
folders('backup backups bak archive archives old', k('folder-archive', 'yellow', 'folder'));
folders('downloads download incoming', k('folder-down', 'green', 'folder'));
folders('uploads upload outgoing', k('folder-up', 'blue', 'folder'));
folders('docs doc documentation man', k('folder-pen', 'cyan', 'folder'));
folders('test tests spec specs __tests__ e2e', k('folder-check', 'green', 'folder'));
folders('dist build out target release releases bundle', k('folder-output', 'orange', 'folder'));
folders('www html htdocs public static web site assets', k('folder-tree', 'cyan', 'folder'));
folders('images img pictures photos media video videos music', k('folder-heart', 'magenta', 'folder'));
folders('data db database databases sql', k('folder-kanban', 'cyan', 'folder'));
folders('usr var srv opt lib64 proc sys dev run boot', k('folder-tree', 'plain', 'folder'));
folders('mnt', k('folder-input', 'cyan', 'folder'));
folders('docker .docker containers', k('folder-cog', 'blue', 'folder'));
folders('node_modules vendor venv .venv __pycache__ site-packages .m2 .gradle', k('folder-closed', 'plain', 'folder'));

const FOLDER_DEFAULT = k('folder', 'accent', 'folder');
const FOLDER_HIDDEN = k('folder-dot', 'plain', 'folder');

// ------------------------------------------------------------------------------------------------------ files

const FILE_NAMES: Record<string, FileKind> = {};
const names = (list: string, kind: FileKind) => list.split(' ').forEach((n) => (FILE_NAMES[n] = kind));

names('dockerfile docker-compose.yml docker-compose.yaml compose.yml compose.yaml .dockerignore', k('container', 'blue', 'config'));
names('makefile cmakelists.txt build.gradle pom.xml rakefile justfile', k('file-cog', 'orange', 'config'));
names('package.json cargo.toml go.mod pyproject.toml composer.json gemfile requirements.txt', k('package', 'green', 'config'));
names('package-lock.json yarn.lock pnpm-lock.yaml cargo.lock poetry.lock composer.lock gemfile.lock', k('file-lock', 'plain', 'data'));
names('.gitignore .gitattributes .gitmodules .gitconfig', k('file-diff', 'orange', 'config'));
names('readme readme.md readme.txt readme.rst changelog changelog.md', k('book-open', 'cyan', 'text'));
names('license license.md license.txt copying notice', k('file-badge', 'yellow', 'text'));
names('.env .env.local .env.production .env.development .env.example', k('file-key', 'yellow', 'secret'));
names('.bashrc .zshrc .profile .bash_profile .bash_logout .bash_aliases .zprofile .vimrc .inputrc', k('file-terminal', 'green', 'shell'));
names('.bash_history .zsh_history .lesshst .viminfo .python_history', k('file-clock', 'plain', 'text'));
names('authorized_keys id_rsa id_ed25519 id_ecdsa id_dsa', k('file-key', 'red', 'secret'));
names('id_rsa.pub id_ed25519.pub id_ecdsa.pub id_dsa.pub known_hosts', k('file-lock', 'yellow', 'secret'));
names('sshd_config ssh_config crontab fstab hosts hostname resolv.conf sudoers nginx.conf httpd.conf', k('file-cog', 'yellow', 'config'));
names('passwd shadow group gshadow', k('file-lock', 'red', 'secret'));

const EXT: Record<string, FileKind> = {};
const exts = (list: string, kind: FileKind) => list.split(' ').forEach((e) => (EXT[e] = kind));

exts('png jpg jpeg gif webp svg bmp ico tif tiff avif heic raw psd', k('file-image', 'magenta', 'image'));
exts('mp4 mkv avi mov webm wmv flv m4v mpg mpeg', k('file-video', 'red', 'video'));
exts('mp3 wav flac ogg m4a aac opus wma mid midi', k('file-audio', 'cyan', 'audio'));
exts('zip tar gz tgz xz bz2 7z rar zst lz4 cab lzma', k('file-archive', 'yellow', 'archive'));
exts('deb rpm apk snap appimage msi dmg pkg whl', k('package', 'orange', 'package'));
exts('iso img vmdk vdi qcow2', k('disc-3', 'plain', 'disc'));
exts('js mjs cjs', k('file-code', 'yellow', 'code'));
exts('ts tsx mts cts', k('file-code', 'blue', 'code'));
exts('jsx vue svelte', k('file-code', 'cyan', 'code'));
exts('py pyw ipynb', k('file-code', 'green', 'code'));
exts('go', k('file-code', 'cyan', 'code'));
exts('rs', k('file-code', 'orange', 'code'));
exts('java kt kts scala groovy', k('file-code', 'red', 'code'));
exts('c cc cpp cxx h hpp hxx cs', k('file-code', 'blue', 'code'));
exts('rb php pl lua r swift dart', k('file-code', 'red', 'code'));
exts('html htm xhtml', k('file-code', 'orange', 'code'));
exts('css scss sass less', k('file-code', 'magenta', 'code'));
exts('xml xsl xsd', k('file-code', 'orange', 'code'));
exts('sql', k('database', 'blue', 'database'));
exts('db sqlite sqlite3 mdb accdb', k('database', 'cyan', 'database'));
exts('json jsonc json5 ndjson', k('file-json', 'yellow', 'data'));
exts('yaml yml toml', k('file-cog', 'yellow', 'config'));
exts('ini conf cfg properties env service timer socket mount rules', k('file-cog', 'yellow', 'config'));
exts('sh bash zsh fish bat cmd ps1 psm1', k('file-terminal', 'green', 'shell'));
exts('md markdown rst adoc', k('file-text', 'cyan', 'text'));
exts('txt text', k('file-text', 'plain', 'text'));
exts('log out err', k('file-clock', 'plain', 'text'));
exts('csv tsv xls xlsx ods', k('file-spreadsheet', 'green', 'sheet'));
exts('pdf', k('file-text', 'red', 'document'));
exts('doc docx odt rtf', k('file-text', 'blue', 'document'));
exts('ppt pptx odp', k('presentation', 'orange', 'slides'));
exts('pem crt cer key pub p12 pfx gpg asc csr', k('file-key', 'yellow', 'secret'));
exts('lock', k('file-lock', 'plain', 'data'));
exts('exe dll so bin o a ko dylib class jar pyc wasm', k('file-digit', 'plain', 'binary'));
exts('ttf otf woff woff2 eot', k('file-type', 'magenta', 'font'));
exts('diff patch', k('file-diff', 'orange', 'code'));

const FILE_DEFAULT = k('file', 'plain', 'other');

// ------------------------------------------------------------------------------------------------------ public

/** The simple look used when "Simple" file icons are chosen in Settings: the same few icons as in older versions. */
const SIMPLE_EXT: Record<string, KindIcon> = {};
const simple = (icn: KindIcon, list: string) => list.split(' ').forEach((e) => (SIMPLE_EXT[e] = icn));
simple('file-image', 'png jpg jpeg gif webp svg bmp ico tif tiff');
simple('file-archive', 'zip tar gz tgz xz bz2 7z rar zst deb rpm');
simple('file-code', 'js mjs ts tsx jsx py sh bash zsh c cc cpp h hpp go rs java kt rb php sql json yaml yml toml xml html css conf cfg ini service');
simple('file-text', 'txt md log csv rst');

function extOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/**
 * The look of one item in the file browser.
 * @param detailed true for the colourful icons that depend on the name (special folders, file types); false for the simple look.
 */
export function kindOf(name: string, isDir: boolean, isLink: boolean, detailed: boolean): FileKind {
  const lower = name.toLowerCase();
  if (!detailed) {
    if (isDir) return k('folder', 'accent', 'folder');
    if (isLink) return k('link', 'plain', 'link');
    return k(SIMPLE_EXT[extOf(name)] ?? 'file', 'plain', groupOfExt(extOf(name)));
  }
  if (isDir) return FOLDER_NAMES[lower] ?? (lower.startsWith('.') ? FOLDER_HIDDEN : FOLDER_DEFAULT);
  if (isLink) return k('link', 'cyan', 'link');
  return FILE_NAMES[lower] ?? (lower.startsWith('.env') ? FILE_NAMES['.env'] : undefined) ?? EXT[extOf(name)] ?? FILE_DEFAULT;
}

/** The group of a file, whichever icon style is shown (used to decide how a double-click treats it). */
export function groupOfExt(ext: string): Group {
  return EXT[ext]?.group ?? 'other';
}
