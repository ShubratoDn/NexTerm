import type { ITheme } from '@xterm/xterm';
import type { Settings } from '../shared/types';
import { filesFontSize } from '../shared/zoom';
import { THEME_VAR_NAMES, accentColor, accentVars, themeFor, themeVars, titleBarColors } from '../shared/themes';
import type { ThemeDef, ThemeKind } from '../shared/themes';

export type Resolved = ThemeKind;

/** The theme in effect for a setting ("system" follows the operating system). */
export function currentTheme(pref: Settings['theme']): ThemeDef {
  return themeFor(pref, window.matchMedia('(prefers-color-scheme: light)').matches);
}

export function resolveTheme(pref: Settings['theme']): Resolved {
  return currentTheme(pref).kind;
}

export const termTheme = (pref: Settings['theme']): ITheme => ({ ...currentTheme(pref).term });

export function fontStack(name: string): string {
  const clean = name.replace(/["\\]/g, '');
  return `"${clean}", "JetBrains Mono", "Cascadia Mono", Consolas, Menlo, monospace`;
}

/** CSS font stack for the interface font chosen in Settings. */
export function uiFontStack(name: string): string {
  const clean = name.replace(/["\\]/g, '');
  if (clean === 'system-ui') return `system-ui, 'Segoe UI Variable Text', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`;
  return `"${clean}", "Inter", system-ui, 'Segoe UI', sans-serif`;
}

/** Applies the interface font family and size (the terminal has its own font setting). */
export function applyUiFont(s: Pick<Settings, 'uiFontFamily' | 'uiFontSize' | 'filesFontOffset'>): void {
  const root = document.documentElement.style;
  root.setProperty('--font-ui', uiFontStack(s.uiFontFamily));
  root.setProperty('--fs', `${s.uiFontSize}px`);
  root.setProperty('--files-fs', `${filesFontSize(s.uiFontSize, s.filesFontOffset ?? 0)}px`);
}

/** Applies the colour theme and accent colour to the interface. The terminal colours are applied by the workspace. */
export function applyTheme(pref: Settings['theme'], accent: Settings['accent'] = 'theme'): Resolved {
  const t = currentTheme(pref);
  const root = document.documentElement;
  root.dataset.theme = t.kind; // styles.css holds the built-in dark and light colours under this attribute
  root.dataset.themeId = t.id;
  root.dataset.platform = window.termApi.platform;
  for (const n of THEME_VAR_NAMES) root.style.removeProperty(n);
  const vars = themeVars(t);
  const own = accentColor(accent, t.kind);
  if (own) Object.assign(vars, accentVars(own, t.kind));
  for (const [n, v] of Object.entries(vars)) root.style.setProperty(n, v);
  // Colours of the file icons come from the theme's terminal palette, so every theme looks coherent.
  const p = t.term;
  const set = (n: string, v: string) => root.style.setProperty(`--ic-${n}`, v);
  set('red', p.red);
  set('yellow', p.yellow);
  set('green', p.green);
  set('cyan', p.cyan);
  set('blue', p.blue);
  set('magenta', p.magenta);
  set('orange', `color-mix(in srgb, ${p.red} 45%, ${p.yellow})`);
  const [bg, fg] = titleBarColors(t);
  window.termApi.setTitleBar(bg, fg);
  return t.kind;
}
