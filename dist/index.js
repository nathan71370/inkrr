// Light/dark theme and French/English language, without any framework.
// With no choice made, both follow the device; a choice is kept on the device (localStorage).
// `bootScript` does the same computation before first paint, so the page never flashes the wrong colour.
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
