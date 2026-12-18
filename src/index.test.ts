import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { addDays, addMonths, bootScript, createLang, formatDisplay, maskDate, monthGrid, parseDisplay, parseIso, resolveLang, resolveTheme, revealRadius, edgeOption, stepOption, typeAhead } from './index.ts';
import { inkrr } from './vite.ts';

test('theme: a stored choice wins, otherwise the device decides', () => {
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme(null, true), 'dark');
  assert.equal(resolveTheme('blue', false), 'light');
});

test('language: a stored choice wins, then French devices, then English', () => {
  assert.equal(resolveLang('en', 'fr-FR'), 'en');
  assert.equal(resolveLang(null, 'fr-CA'), 'fr');
  assert.equal(resolveLang(null, 'FR'), 'fr');
  assert.equal(resolveLang(null, 'de-DE'), 'en');
  assert.equal(resolveLang('de', undefined), 'en');
});

test('the reveal circle reaches the farthest corner', () => {
  assert.equal(revealRadius(0, 0, 300, 400), 500);
  assert.equal(revealRadius(300, 400, 300, 400), 500);
});

function boot(script: string, stored: Record<string, string>, device: { dark: boolean; language: string }) {
  const metas = [{ content: '', setAttribute(_: string, v: string) { this.content = v; } }];
  const root = { dataset: {} as Record<string, string>, lang: '' };
  vm.runInNewContext(script, {
    localStorage: { getItem: (k: string) => stored[k] ?? null },
    matchMedia: () => ({ matches: device.dark }),
    navigator: { language: device.language },
    document: { documentElement: root, querySelectorAll: () => metas },
  });
  return { theme: root.dataset.theme, lang: root.lang, bar: metas[0]!.content };
}

test('boot script: same result as the stores, before first paint', () => {
  assert.deepEqual(boot(bootScript('demo'), {}, { dark: true, language: 'fr-FR' }), { theme: 'dark', lang: 'fr', bar: '#000000' });
  assert.deepEqual(boot(bootScript('demo'), { 'demo-theme': 'light', 'demo-lang': 'en' }, { dark: true, language: 'fr-FR' }), { theme: 'light', lang: 'en', bar: '#ffffff' });
  assert.deepEqual(boot(bootScript('demo', { lang: false }), {}, { dark: false, language: 'fr-FR' }), { theme: 'light', lang: '', bar: '#ffffff' });
});

test('boot script: a storage that throws falls back to the device', () => {
  const metas: never[] = [];
  const root = { dataset: {} as Record<string, string>, lang: '' };
  vm.runInNewContext(bootScript('demo'), {
    localStorage: { getItem() { throw new Error('denied'); } },
    matchMedia: () => ({ matches: false }),
    navigator: {},
    document: { documentElement: root, querySelectorAll: () => metas },
  });
  assert.deepEqual({ ...root.dataset, lang: root.lang }, { theme: 'light', lang: 'en' });
});

test('vite plugin: one inline script at the end of head', () => {
  const [tag] = inkrr({ app: 'demo' }).transformIndexHtml();
  assert.equal(tag!.tag, 'script');
  assert.equal(tag!.injectTo, 'head');
  assert.match(tag!.children, /demo-theme/);
});

test('language store: works without a browser (tests, server rendering)', () => {
  const lang = createLang('demo');
  assert.equal(lang.get(), 'en');
  let calls = 0;
  const stop = lang.subscribe(() => { calls += 1; });
  lang.set('fr');
  assert.equal(lang.get(), 'fr');
  stop();
  lang.set('en');
  assert.equal(calls, 1);
});

test('date: shown day first, kept as an ISO date', () => {
  assert.equal(formatDisplay('2026-12-13'), '13/12/2026');
  assert.equal(formatDisplay(''), '');
  assert.equal(formatDisplay('2026-02-30'), '');
  assert.equal(parseDisplay('13/12/2026'), '2026-12-13');
  assert.equal(parseDisplay('29/02/2028'), '2028-02-29');
  assert.equal(parseDisplay('29/02/2026'), null);
  assert.equal(parseDisplay('12/13/2026'), null);
  assert.equal(parseDisplay('1/2/26'), null);
  assert.equal(parseDisplay('1/2/26', true), '2026-02-01');
  assert.equal(parseIso('2026-13-01'), null);
});

test('date: the slashes set themselves while typing and get out of the way while deleting', () => {
  assert.equal(maskDate('1'), '1');
  assert.equal(maskDate('13'), '13/');
  assert.equal(maskDate('13/1'), '13/1');
  assert.equal(maskDate('13/12'), '13/12/');
  assert.equal(maskDate('13122026'), '13/12/2026');
  assert.equal(maskDate('131220269'), '13/12/2026');
  assert.equal(maskDate('1/'), '01/');
  assert.equal(maskDate('01/2/'), '01/02/');
  assert.equal(maskDate('13/12', true), '13/12');
  assert.equal(maskDate('13/', true), '13');
  assert.equal(maskDate('13', true), '13');
  assert.equal(maskDate('ab'), '');
});

test('date: moving by days and months', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2026-01-15', -1), '2025-12-15');
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
});

test('date: a month is six weeks starting on a Monday', () => {
  const grid = monthGrid(2026, 12);
  assert.equal(grid.length, 42);
  assert.equal(grid[0]!.iso, '2026-11-30');
  assert.equal(grid[0]!.outside, true);
  assert.equal(grid[1]!.iso, '2026-12-01');
  assert.equal(grid[41]!.iso, '2027-01-10');
  assert.equal(monthGrid(2027, 2)[0]!.iso, '2027-02-01');
});

const SHELVES = [
  { value: 'b', label: 'Backlog' },
  { value: 't', label: 'À faire' },
  { value: 'x', label: 'Archive', disabled: true },
  { value: 'd', label: 'En cours' },
  { value: 'e', label: 'Épices' },
];

test('select: the arrows skip what cannot be picked and stop at the ends', () => {
  assert.equal(stepOption(SHELVES, 1, 1), 3);
  assert.equal(stepOption(SHELVES, 3, -1), 1);
  assert.equal(stepOption(SHELVES, 4, 1), 4);
  assert.equal(stepOption(SHELVES, 0, -1), 0);
  assert.equal(edgeOption(SHELVES, 1), 0);
  assert.equal(edgeOption(SHELVES, -1), 4);
  assert.equal(edgeOption([{ value: 'x', label: 'x', disabled: true }], 1), -1);
});

test('select: typing goes to the option that starts with it, accents and case aside', () => {
  assert.equal(typeAhead(SHELVES, 'a', -1), 1); // "À faire", not the disabled "Archive"
  assert.equal(typeAhead(SHELVES, 'e', 0), 3);
  assert.equal(typeAhead(SHELVES, 'e', 3), 4); // the same letter again moves on
  assert.equal(typeAhead(SHELVES, 'ee', 3), 4);
  assert.equal(typeAhead(SHELVES, 'e', 4), 3); // and wraps round
  assert.equal(typeAhead(SHELVES, 'ep', 3), 4); // a word narrows it down
  assert.equal(typeAhead(SHELVES, 'en c', 3), 3);
  assert.equal(typeAhead(SHELVES, 'z', 0), -1);
});
