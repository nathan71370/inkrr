import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { bootScript, createLang, resolveLang, resolveTheme, revealRadius } from './index.ts';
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
