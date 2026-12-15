// Colour themes and accent colours. Pure data and small helpers, shared by the settings validation (main process)
// and the interface (renderer), and covered by unit tests.

export type ThemeKind = 'dark' | 'light';

/** The 16 ANSI colours and the basics of a terminal palette (same field names as xterm's ITheme). */
export interface TermColors {
  background: string;
  foreground: string;
  cursor: string;
  cursorAccent: string;
  selectionBackground: string;
  black: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  white: string;
  brightBlack: string;
  brightRed: string;
  brightGreen: string;
  brightYellow: string;
  brightBlue: string;
  brightMagenta: string;
  brightCyan: string;
  brightWhite: string;
}

export interface ThemeDef {
  id: string;
  label: string;
  kind: ThemeKind;
  /** Interface colours. Empty for the two built-in themes: their colours live in styles.css. */
  ui?: {
    titlebar: string;
    sidebar: string;
    raised: string;
    text: string;
    accent: string;
    /** Extra CSS variables that replace the derived ones (for example a stronger border). */
    extra?: Record<string, string>;
  };
  term: TermColors;
}

/** Builds a terminal palette from the 8 base colours, the 8 bright ones and the basics. */
function palette(
  background: string,
  foreground: string,
  selectionBackground: string,
  normal: [string, string, string, string, string, string, string, string],
  bright: [string, string, string, string, string, string, string, string],
  cursor = foreground,
): TermColors {
  const [black, red, green, yellow, blue, magenta, cyan, white] = normal;
  const [brightBlack, brightRed, brightGreen, brightYellow, brightBlue, brightMagenta, brightCyan, brightWhite] = bright;
  return {
    background, foreground, cursor, cursorAccent: background, selectionBackground,
    black, red, green, yellow, blue, magenta, cyan, white,
    brightBlack, brightRed, brightGreen, brightYellow, brightBlue, brightMagenta, brightCyan, brightWhite,
  };
}

export const THEMES: readonly ThemeDef[] = [
  // ---- Dark ----
  {
    id: 'dark', label: 'Dark', kind: 'dark',
    term: palette('#14151a', '#d7dae0', '#3a4a6e',
      ['#1d1f27', '#e06c75', '#7fc57a', '#e5c07b', '#61afef', '#c678dd', '#56b6c2', '#abb2bf'],
      ['#5c6370', '#ef7b85', '#98d68f', '#f0d08a', '#7bbcf5', '#d68ae8', '#6ac6d1', '#e6e9ef']),
  },
  {
    id: 'midnight', label: 'Midnight', kind: 'dark',
    ui: { titlebar: '#080b10', sidebar: '#0e1219', raised: '#151a23', text: '#dbe3ee', accent: '#38bdf8' },
    term: palette('#0b0e14', '#cbd5e1', '#1e3a5f',
      ['#1e2430', '#f87171', '#4ade80', '#facc15', '#60a5fa', '#c084fc', '#22d3ee', '#cbd5e1'],
      ['#475569', '#fca5a5', '#86efac', '#fde047', '#93c5fd', '#d8b4fe', '#67e8f9', '#f1f5f9']),
  },
  {
    id: 'dracula', label: 'Dracula', kind: 'dark',
    ui: { titlebar: '#191a21', sidebar: '#21222c', raised: '#343746', text: '#f8f8f2', accent: '#bd93f9' },
    term: palette('#282a36', '#f8f8f2', '#44475a',
      ['#21222c', '#ff5555', '#50fa7b', '#f1fa8c', '#bd93f9', '#ff79c6', '#8be9fd', '#f8f8f2'],
      ['#6272a4', '#ff6e6e', '#69ff94', '#ffffa5', '#d6acff', '#ff92df', '#a4ffff', '#ffffff']),
  },
  {
    id: 'nord', label: 'Nord', kind: 'dark',
    ui: { titlebar: '#272c36', sidebar: '#2b303b', raised: '#3b4252', text: '#e5e9f0', accent: '#88c0d0' },
    term: palette('#2e3440', '#d8dee9', '#434c5e',
      ['#3b4252', '#bf616a', '#a3be8c', '#ebcb8b', '#81a1c1', '#b48ead', '#88c0d0', '#e5e9f0'],
      ['#4c566a', '#bf616a', '#a3be8c', '#ebcb8b', '#81a1c1', '#b48ead', '#8fbcbb', '#eceff4']),
  },
  {
    id: 'tokyo-night', label: 'Tokyo Night', kind: 'dark',
    ui: { titlebar: '#13141c', sidebar: '#16161e', raised: '#1f2335', text: '#c0caf5', accent: '#7aa2f7' },
    term: palette('#1a1b26', '#c0caf5', '#283457',
      ['#15161e', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#a9b1d6'],
      ['#414868', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#c0caf5']),
  },
  {
    id: 'one-dark', label: 'One Dark', kind: 'dark',
    ui: { titlebar: '#1b1d23', sidebar: '#21252b', raised: '#2c313a', text: '#abb2bf', accent: '#61afef' },
    term: palette('#282c34', '#abb2bf', '#3e4451',
      ['#1e2127', '#e06c75', '#98c379', '#e5c07b', '#61afef', '#c678dd', '#56b6c2', '#abb2bf'],
      ['#5c6370', '#e06c75', '#98c379', '#e5c07b', '#61afef', '#c678dd', '#56b6c2', '#ffffff']),
  },
  {
    id: 'monokai', label: 'Monokai', kind: 'dark',
    ui: { titlebar: '#191a16', sidebar: '#1e1f1c', raised: '#2f302a', text: '#f8f8f2', accent: '#f92672' },
    term: palette('#272822', '#f8f8f2', '#49483e',
      ['#272822', '#f92672', '#a6e22e', '#f4bf75', '#66d9ef', '#ae81ff', '#a1efe4', '#f8f8f2'],
      ['#75715e', '#f92672', '#a6e22e', '#f4bf75', '#66d9ef', '#ae81ff', '#a1efe4', '#f9f8f5']),
  },
  {
    id: 'gruvbox-dark', label: 'Gruvbox Dark', kind: 'dark',
    ui: { titlebar: '#1d2021', sidebar: '#242424', raised: '#3c3836', text: '#ebdbb2', accent: '#d79921' },
    term: palette('#282828', '#ebdbb2', '#504945',
      ['#282828', '#cc241d', '#98971a', '#d79921', '#458588', '#b16286', '#689d6a', '#a89984'],
      ['#928374', '#fb4934', '#b8bb26', '#fabd2f', '#83a598', '#d3869b', '#8ec07c', '#ebdbb2']),
  },
  {
    id: 'solarized-dark', label: 'Solarized Dark', kind: 'dark',
    ui: { titlebar: '#00212b', sidebar: '#00252f', raised: '#073642', text: '#93a1a1', accent: '#268bd2' },
    term: palette('#002b36', '#839496', '#0a4a5a',
      ['#073642', '#dc322f', '#859900', '#b58900', '#268bd2', '#d33682', '#2aa198', '#eee8d5'],
      ['#586e75', '#cb4b16', '#93a100', '#c99a00', '#4a9fe0', '#6c71c4', '#93a1a1', '#fdf6e3']),
  },
  {
    id: 'catppuccin-mocha', label: 'Catppuccin Mocha', kind: 'dark',
    ui: { titlebar: '#11111b', sidebar: '#181825', raised: '#313244', text: '#cdd6f4', accent: '#cba6f7' },
    term: palette('#1e1e2e', '#cdd6f4', '#45475a',
      ['#45475a', '#f38ba8', '#a6e3a1', '#f9e2af', '#89b4fa', '#f5c2e7', '#94e2d5', '#bac2de'],
      ['#585b70', '#f38ba8', '#a6e3a1', '#f9e2af', '#89b4fa', '#f5c2e7', '#94e2d5', '#a6adc8'], '#f5e0dc'),
  },
  {
    id: 'github-dark', label: 'GitHub Dark', kind: 'dark',
    ui: { titlebar: '#010409', sidebar: '#0d1117', raised: '#161b22', text: '#c9d1d9', accent: '#388bfd' },
    term: palette('#0d1117', '#c9d1d9', '#264f78',
      ['#484f58', '#ff7b72', '#3fb950', '#d29922', '#58a6ff', '#bc8cff', '#39c5cf', '#b1bac4'],
      ['#6e7681', '#ffa198', '#56d364', '#e3b341', '#79c0ff', '#d2a8ff', '#56d4dd', '#f0f6fc']),
  },
  {
    id: 'rose-pine', label: 'Rosé Pine', kind: 'dark',
    ui: { titlebar: '#13111d', sidebar: '#16141f', raised: '#26233a', text: '#e0def4', accent: '#c4a7e7' },
    term: palette('#191724', '#e0def4', '#403d52',
      ['#26233a', '#eb6f92', '#31748f', '#f6c177', '#9ccfd8', '#c4a7e7', '#ebbcba', '#e0def4'],
      ['#6e6a86', '#eb6f92', '#3e9fb8', '#f6c177', '#9ccfd8', '#c4a7e7', '#ebbcba', '#e0def4']),
  },
  {
    id: 'terminal-green', label: 'Terminal Green', kind: 'dark',
    ui: { titlebar: '#010603', sidebar: '#040f07', raised: '#0a1a0f', text: '#a6f3b8', accent: '#22c55e' },
    term: palette('#020a04', '#8df5a6', '#0f3d1d',
      ['#0a1a0f', '#ff6b6b', '#3ddc6b', '#e6e66a', '#4aa8ff', '#d68cff', '#4de0d0', '#c8f5d2'],
      ['#2f5a3b', '#ff8e8e', '#6cf59a', '#f4f48c', '#7cc0ff', '#e4aaff', '#82f0e4', '#eafff0']),
  },
  {
    id: 'high-contrast', label: 'High Contrast', kind: 'dark',
    ui: {
      titlebar: '#000000', sidebar: '#050505', raised: '#141414', text: '#ffffff', accent: '#ffd60a',
      extra: { '--border': '#6b6b6b', '--border-strong': '#a8a8a8', '--text-2': '#e0e0e0', '--text-3': '#b4b4b4' },
    },
    term: palette('#000000', '#ffffff', '#264f99',
      ['#2b2b2b', '#ff6b6b', '#5fff87', '#ffff5f', '#5fafff', '#ff87ff', '#5fffff', '#e5e5e5'],
      ['#808080', '#ff9a9a', '#8affa8', '#ffff9a', '#9acdff', '#ffb0ff', '#9affff', '#ffffff']),
  },

  // ---- Light ----
  {
    id: 'light', label: 'Light', kind: 'light',
    term: palette('#fbfbfc', '#24292f', '#b6d0ff',
      ['#24292f', '#cf222e', '#1a7f37', '#9a6700', '#0969da', '#8250df', '#1b7c83', '#6e7781'],
      ['#57606a', '#a40e26', '#2da44e', '#bf8700', '#218bff', '#a475f9', '#3192aa', '#8c959f']),
  },
  {
    id: 'solarized-light', label: 'Solarized Light', kind: 'light',
    ui: { titlebar: '#eee8d5', sidebar: '#f5eed9', raised: '#fffaf0', text: '#586e75', accent: '#268bd2' },
    term: palette('#fdf6e3', '#586e75', '#d5e8f0',
      ['#586e75', '#dc322f', '#6f8000', '#9a7500', '#268bd2', '#d33682', '#1f8a82', '#93a1a1'],
      ['#657b83', '#cb4b16', '#586e75', '#7a6000', '#1a6ea8', '#6c71c4', '#2a9d8f', '#b4bcb8']),
  },
  {
    id: 'gruvbox-light', label: 'Gruvbox Light', kind: 'light',
    ui: { titlebar: '#ebdbb2', sidebar: '#f2e5bc', raised: '#f9f5d7', text: '#3c3836', accent: '#076678' },
    term: palette('#fbf1c7', '#3c3836', '#d5c4a1',
      ['#3c3836', '#cc241d', '#98971a', '#b57614', '#458588', '#b16286', '#689d6a', '#7c6f64'],
      ['#928374', '#9d0006', '#79740e', '#af6a05', '#076678', '#8f3f71', '#427b58', '#504945']),
  },
  {
    id: 'catppuccin-latte', label: 'Catppuccin Latte', kind: 'light',
    ui: { titlebar: '#dce0e8', sidebar: '#e6e9ef', raised: '#f5f6f9', text: '#4c4f69', accent: '#8839ef' },
    term: palette('#eff1f5', '#4c4f69', '#ccd0da',
      ['#5c5f77', '#d20f39', '#40a02b', '#df8e1d', '#1e66f5', '#ea76cb', '#179299', '#acb0be'],
      ['#6c6f85', '#d20f39', '#40a02b', '#df8e1d', '#1e66f5', '#ea76cb', '#179299', '#bcc0cc'], '#dc8a78'),
  },
  {
    id: 'one-light', label: 'One Light', kind: 'light',
    ui: { titlebar: '#e5e5e6', sidebar: '#f0f0f1', raised: '#ffffff', text: '#383a42', accent: '#4078f2' },
    term: palette('#fafafa', '#383a42', '#d6e4fb',
      ['#383a42', '#e45649', '#50a14f', '#a67400', '#4078f2', '#a626a4', '#0184bc', '#a0a1a7'],
      ['#696c77', '#e45649', '#50a14f', '#a67400', '#4078f2', '#a626a4', '#0184bc', '#c0c1c7']),
  },
  {
    id: 'rose-pine-dawn', label: 'Rosé Pine Dawn', kind: 'light',
    ui: { titlebar: '#f2e9e1', sidebar: '#f6eee7', raised: '#fffaf3', text: '#575279', accent: '#907aa9' },
    term: palette('#faf4ed', '#575279', '#dfdad9',
      ['#575279', '#b4637a', '#286983', '#c07b1d', '#56949f', '#907aa9', '#d7827e', '#797593'],
      ['#9893a5', '#b4637a', '#286983', '#c07b1d', '#56949f', '#907aa9', '#d7827e', '#575279']),
  },
];

export const DEFAULT_DARK = 'dark';
export const DEFAULT_LIGHT = 'light';

/** A stored or requested theme: "system" (follow the operating system) or the id of one of THEMES. */
export type ThemeChoice = string;

const BY_ID = new Map(THEMES.map((t) => [t.id, t]));

export const isThemeChoice = (v: unknown): v is ThemeChoice => v === 'system' || (typeof v === 'string' && BY_ID.has(v));

/** The theme for a choice. "system" follows the operating system's light or dark setting; unknown ids fall back to Dark. */
export function themeFor(choice: ThemeChoice, systemIsLight: boolean): ThemeDef {
  const id = choice === 'system' ? (systemIsLight ? DEFAULT_LIGHT : DEFAULT_DARK) : choice;
  return BY_ID.get(id) ?? BY_ID.get(DEFAULT_DARK)!;
}

// ---------------------------------------------------------------------------------------------------- accents

export interface AccentDef {
  id: string;
  label: string;
  /** Colour on dark and on light themes (chosen so that it stays readable on both). */
  dark: string;
  light: string;
}

export const ACCENTS: readonly AccentDef[] = [
  { id: 'blue', label: 'Blue', dark: '#4d8bff', light: '#2f6df6' },
  { id: 'violet', label: 'Violet', dark: '#9b7bf0', light: '#7a4fe0' },
  { id: 'pink', label: 'Pink', dark: '#ec6ca8', light: '#d6368a' },
  { id: 'red', label: 'Red', dark: '#f0645c', light: '#d63a32' },
  { id: 'orange', label: 'Orange', dark: '#f0913a', light: '#c8620a' },
  { id: 'green', label: 'Green', dark: '#3fb27f', light: '#1f8f5f' },
  { id: 'teal', label: 'Teal', dark: '#2cc0b4', light: '#0e8f86' },
];

/** "theme" keeps the accent colour of the chosen theme. */
export const isAccentChoice = (v: unknown): v is string => v === 'theme' || (typeof v === 'string' && ACCENTS.some((a) => a.id === v));

export function accentColor(choice: string, kind: ThemeKind): string | undefined {
  const a = ACCENTS.find((x) => x.id === choice);
  return a ? a[kind] : undefined;
}

// ---------------------------------------------------------------------------------------------------- colour helpers

const HEX = /^#([0-9a-f]{6})$/i;

/** Relative luminance (WCAG) of a #rrggbb colour, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const m = HEX.exec(hex);
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

/** Contrast ratio (1 to 21) between two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** White or near-black, whichever reads better on top of the given colour (text on an accent-coloured button). */
export function readableOn(hex: string): string {
  return contrast(hex, '#ffffff') >= contrast(hex, '#14151a') ? '#ffffff' : '#14151a';
}

/**
 * CSS variables for the accent colour. The hover colour moves toward white on dark themes and toward black on light ones.
 */
export function accentVars(accent: string, kind: ThemeKind): Record<string, string> {
  return {
    '--accent': accent,
    '--accent-hover': `color-mix(in srgb, ${accent} 82%, ${kind === 'dark' ? 'white' : 'black'})`,
    '--accent-fg': readableOn(accent),
    '--accent-soft': `color-mix(in srgb, ${accent} ${kind === 'dark' ? 16 : 11}%, transparent)`,
  };
}

/**
 * Interface variables for a theme, derived from five colours so that every theme stays consistent: surfaces from the
 * title bar, side bar and raised colours; hover, border and secondary text from mixes of the text colour.
 * The built-in Dark and Light themes return nothing: styles.css already defines them.
 */
export function themeVars(t: ThemeDef): Record<string, string> {
  if (!t.ui) return {};
  const { titlebar, sidebar, raised, text, accent, extra } = t.ui;
  const dark = t.kind === 'dark';
  const mix = (pct: number, base: string) => `color-mix(in srgb, var(--text) ${pct}%, ${base})`;
  return {
    '--bg-titlebar': titlebar,
    '--bg-sidebar': sidebar,
    '--bg-panel': sidebar,
    '--bg-term': t.term.background,
    '--bg-raised': raised,
    '--bg-input': dark ? t.term.background : raised,
    '--bg-hover': mix(dark ? 8 : 7, 'var(--bg-sidebar)'),
    '--bg-active': mix(dark ? 13 : 12, 'var(--bg-sidebar)'),
    '--border': mix(dark ? 12 : 13, 'var(--bg-sidebar)'),
    '--border-strong': mix(dark ? 22 : 24, 'var(--bg-sidebar)'),
    '--text': text,
    '--text-2': mix(68, 'var(--bg-sidebar)'),
    '--text-3': mix(46, 'var(--bg-sidebar)'),
    ...accentVars(accent, t.kind),
    '--success': t.term.green,
    '--danger': t.term.red,
    '--warn': t.term.yellow,
    '--shadow': dark
      ? '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.04)'
      : '0 10px 30px rgba(20, 25, 40, 0.18), 0 0 0 1px rgba(20, 25, 40, 0.06)',
    '--scrim': dark ? 'rgba(8, 9, 11, 0.55)' : 'rgba(20, 24, 33, 0.32)',
    ...extra,
  };
}

/** Every CSS variable a theme or accent can set, so a change of theme can clear the previous one first. */
export const THEME_VAR_NAMES: readonly string[] = [
  '--bg-titlebar', '--bg-sidebar', '--bg-panel', '--bg-term', '--bg-raised', '--bg-input', '--bg-hover', '--bg-active',
  '--border', '--border-strong', '--text', '--text-2', '--text-3', '--accent', '--accent-hover', '--accent-fg', '--accent-soft',
  '--success', '--danger', '--warn', '--shadow', '--scrim',
];

/** Title bar background and text colour, for the native window caption buttons. */
export function titleBarColors(t: ThemeDef): [string, string] {
  if (t.ui) return [t.ui.titlebar, t.ui.text];
  return t.kind === 'dark' ? ['#17181b', '#e3e5e9'] : ['#eceef2', '#1c1e23'];
}
