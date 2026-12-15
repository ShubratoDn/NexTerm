import test from 'node:test';
import assert from 'node:assert/strict';
import { ACCENTS, THEMES, accentVars, contrast, isAccentChoice, isThemeChoice, readableOn, themeFor, themeVars } from '../shared/themes';
import { groupOfExt, kindOf } from '../shared/file-icons';
import { parseSettingsPatch } from '../main/validate';

const HEX = /^#[0-9a-f]{6}$/i;

test('every theme is complete and has a unique id', () => {
  assert.equal(new Set(THEMES.map((t) => t.id)).size, THEMES.length);
  assert.ok(THEMES.filter((t) => t.kind === 'dark').length >= 10);
  assert.ok(THEMES.filter((t) => t.kind === 'light').length >= 5);
  for (const t of THEMES) {
    for (const [name, v] of Object.entries(t.term)) assert.match(v, HEX, `${t.id}.${name}`);
    if (t.ui) for (const [name, v] of Object.entries(t.ui)) if (name !== 'extra') assert.match(v as string, HEX, `${t.id}.ui.${name}`);
  }
});

test('themes are readable: text on the terminal background, kind matches the background', () => {
  for (const t of THEMES) {
    assert.ok(contrast(t.term.foreground, t.term.background) >= 4.5, `${t.id} terminal text contrast`);
    const lightBg = contrast(t.term.background, '#ffffff') < contrast(t.term.background, '#000000');
    assert.equal(lightBg, t.kind === 'light', `${t.id} kind`);
    if (t.ui) assert.ok(contrast(t.ui.text, t.ui.sidebar) >= 4.5, `${t.id} interface text contrast`);
  }
});

test('theme choices', () => {
  assert.ok(isThemeChoice('system') && isThemeChoice('dracula') && isThemeChoice('dark') && isThemeChoice('light'));
  assert.ok(!isThemeChoice('blue') && !isThemeChoice(5));
  assert.equal(themeFor('system', true).id, 'light');
  assert.equal(themeFor('system', false).id, 'dark');
  assert.equal(themeFor('nope', false).id, 'dark');
  assert.deepEqual(themeVars(themeFor('dark', false)), {});
  assert.equal(themeVars(themeFor('nord', false))['--accent'], '#88c0d0');
});

test('accent colours', () => {
  assert.ok(isAccentChoice('theme') && isAccentChoice('teal') && !isAccentChoice('lime'));
  for (const a of ACCENTS) {
    assert.match(a.dark, HEX);
    assert.match(a.light, HEX);
    assert.ok(contrast(readableOn(a.dark), a.dark) >= 3, a.id);
  }
  assert.equal(accentVars('#ffffff', 'light')['--accent-fg'], '#14151a');
});

test('settings accept the new theme, accent and icon settings', () => {
  assert.deepEqual(parseSettingsPatch({ theme: 'tokyo-night', accent: 'pink', fileIcons: 'simple' }), { theme: 'tokyo-night', accent: 'pink', fileIcons: 'simple' });
  assert.throws(() => parseSettingsPatch({ accent: 'lime' }));
  assert.throws(() => parseSettingsPatch({ fileIcons: 'huge' }));
});

test('file and folder icons', () => {
  assert.equal(kindOf('.git', true, false, true).icon, 'folder-git-2');
  assert.equal(kindOf('node_modules', true, false, true).icon, 'folder-closed');
  assert.equal(kindOf('Logs', true, false, true).icon, 'folder-clock');
  assert.equal(kindOf('photos2', true, false, true).icon, 'folder');
  assert.equal(kindOf('.hidden', true, false, true).icon, 'folder-dot');
  assert.equal(kindOf('src', true, false, false).icon, 'folder');
  assert.equal(kindOf('Dockerfile', false, false, true).icon, 'container');
  assert.equal(kindOf('data.JSON', false, false, true).icon, 'file-json');
  assert.equal(kindOf('.env.production', false, false, true).group, 'secret');
  assert.equal(kindOf('run.sh', false, false, true).icon, 'file-terminal');
  assert.equal(kindOf('x.png', false, false, false).icon, 'file-image');
  assert.equal(kindOf('x.json', false, false, false).icon, 'file-code');
  assert.equal(kindOf('x.unknown', false, false, true).icon, 'file');
  assert.equal(kindOf('l', false, true, true).icon, 'link');
  assert.equal(groupOfExt('mp4'), 'video');
  assert.equal(groupOfExt('zip'), 'archive');
});
