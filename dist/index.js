// Light/dark theme and French/English language, without any framework.
// With no choice made, both follow the device; a choice is kept on the device (localStorage).
// `bootScript` does the same computation before first paint, so the page never flashes the wrong colour.
export * from './date.js';
export * from './select.js';
const PAPER = { light: '#ffffff', dark: '#000000' };
export function resolveTheme(stored, systemDark) {
    return stored === 'light' || stored === 'dark' ? stored : systemDark ? 'dark' : 'light';
}
export function resolveLang(stored, device) {
    if (stored === 'fr' || stored === 'en')
        return stored;
    return /^fr\b/i.test(device ?? '') ? 'fr' : 'en';
}
/** Radius of the circle that, starting from (x, y), covers the whole window. */
export const revealRadius = (x, y, w, h) => Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
const hasDom = () => typeof window !== 'undefined' && typeof document !== 'undefined';
const readStored = (key) => { try {
    return localStorage.getItem(key);
}
catch {
    return null;
} };
const writeStored = (key, value) => { try {
    localStorage.setItem(key, value);
}
catch { /* private browsing: the choice lasts until reload */ } };
/** The theme of one app. `app` prefixes the storage key (`<app>-theme`) and must match `bootScript`. */
export function createTheme(app) {
    const key = `${app}-theme`;
    const listeners = new Set();
    const get = () => (hasDom() && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    const apply = (theme) => {
        document.documentElement.dataset.theme = theme;
        // The browser or phone bar takes the background colour.
        document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', PAPER[theme]));
        listeners.forEach((l) => l());
    };
    if (hasDom()) {
        // Follow the device for as long as nothing was chosen.
        const system = window.matchMedia('(prefers-color-scheme: dark)');
        system.addEventListener('change', () => {
            const stored = readStored(key);
            if (stored !== 'light' && stored !== 'dark')
                apply(resolveTheme(null, system.matches));
        });
    }
    return {
        get,
        set(theme, from) {
            writeStored(key, theme);
            const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!document.startViewTransition || calm || !from) {
                apply(theme);
                return;
            }
            const r = revealRadius(from.x, from.y, window.innerWidth, window.innerHeight);
            const root = document.documentElement;
            root.classList.add('theme-switching');
            const transition = document.startViewTransition(() => apply(theme));
            transition.ready.then(() => {
                root.animate({ clipPath: [`circle(0px at ${from.x}px ${from.y}px)`, `circle(${r}px at ${from.x}px ${from.y}px)`] }, { duration: 620, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' });
            }).catch(() => { });
            transition.finished.finally(() => root.classList.remove('theme-switching'));
        },
        subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    };
}
/** The language of one app. `app` prefixes the storage key (`<app>-lang`) and must match `bootScript`. */
export function createLang(app) {
    const key = `${app}-lang`;
    const listeners = new Set();
    let current = hasDom() ? resolveLang(readStored(key), navigator.language) : 'en';
    if (hasDom())
        document.documentElement.lang = current;
    return {
        get: () => current,
        set(lang) {
            current = lang;
            writeStored(key, lang);
            if (hasDom())
                document.documentElement.lang = lang;
            listeners.forEach((l) => l());
        },
        subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    };
}
/**
 * The script to inline in <head>, after the theme-color metas: sets the theme (and the language unless
 * `lang` is false) before first paint. The Vite plugin (`inkrr/vite`) injects it for you.
 */
export function bootScript(app, options = {}) {
    const name = JSON.stringify(app).slice(1, -1).replace(/</g, '\\u003c');
    const theme = `var t=null;try{t=localStorage.getItem('${name}-theme')}catch(e){}` +
        `if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';` +
        `document.documentElement.dataset.theme=t;` +
        `var m=document.querySelectorAll('meta[name="theme-color"]');` +
        `for(var i=0;i<m.length;i++)m[i].setAttribute('content',t==='dark'?'${PAPER.dark}':'${PAPER.light}');`;
    const lang = `var l=null;try{l=localStorage.getItem('${name}-lang')}catch(e){}` +
        `if(l!=='fr'&&l!=='en')l=/^fr\\b/i.test(navigator.language||'')?'fr':'en';` +
        `document.documentElement.lang=l;`;
    return `(function(){${theme}${options.lang === false ? '' : lang}})();`;
}
const THEME_LABELS = {
    fr: { dark: 'Passer en sombre', light: 'Passer en clair' },
    en: { dark: 'Switch to dark', light: 'Switch to light' },
};
/** The sun/moon drawing of the theme button, for pages written without React. */
export const THEME_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><mask id="inkrr-theme-bite"><rect width="24" height="24" fill="#fff"/>' +
    '<circle class="theme-bite" cx="24" cy="4" r="7" fill="#000"/></mask>' +
    '<circle class="theme-disc" cx="12" cy="12" r="5" fill="currentColor" mask="url(#inkrr-theme-bite)"/>' +
    '<g class="theme-rays" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
    '<path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg>';
/**
 * Without React: turns a plain `<button class="theme-toggle">` into the theme button (drawing, state, click).
 * Pass `labels` for a page in another language than French or English. Returns a function that unbinds it.
 */
export function bindThemeToggle(store, button, options = {}) {
    const labels = options.labels ?? THEME_LABELS[options.lang ?? 'en'];
    if (!button.querySelector('svg'))
        button.innerHTML = THEME_ICON;
    const paint = () => {
        const now = store.get();
        const label = labels[now === 'dark' ? 'light' : 'dark'];
        button.dataset.themeNow = now;
        button.setAttribute('aria-label', label);
        button.title = label;
    };
    const click = () => {
        const b = button.getBoundingClientRect();
        store.set(store.get() === 'dark' ? 'light' : 'dark', { x: b.left + b.width / 2, y: b.top + b.height / 2 });
    };
    paint();
    button.addEventListener('click', click);
    const stop = store.subscribe(paint);
    return () => { button.removeEventListener('click', click); stop(); };
}
const HOME_LABELS = { fr: 'Accueil', en: 'Home' };
/** The house of the home link, for pages without React. */
export const HOME_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/></svg>';
/** Without React: turns a plain `<a class="home-link" href="…">` into the home link (icon and label). `lang` can be a store: the label then follows it. */
export function bindHomeLink(link, options = {}) {
    if (!link.querySelector('svg'))
        link.innerHTML = HOME_ICON;
    const lang = options.lang;
    const paint = () => {
        const label = options.label ?? HOME_LABELS[typeof lang === 'object' ? lang.get() : lang ?? 'en'];
        link.setAttribute('aria-label', label);
        link.title = label;
    };
    paint();
    return typeof lang === 'object' ? lang.subscribe(paint) : () => { };
}
/** Without React: turns a plain `<button class="lang-toggle">` into the language button. Returns a function that unbinds it. */
export function bindLangToggle(store, button) {
    const paint = () => {
        const now = store.get();
        const label = now === 'fr' ? 'Switch to English' : 'Passer en français';
        button.textContent = now.toUpperCase();
        button.lang = now === 'fr' ? 'en' : 'fr';
        button.setAttribute('aria-label', label);
        button.title = label;
    };
    const click = () => store.set(store.get() === 'fr' ? 'en' : 'fr');
    paint();
    button.addEventListener('click', click);
    const stop = store.subscribe(paint);
    return () => { button.removeEventListener('click', click); stop(); };
}
