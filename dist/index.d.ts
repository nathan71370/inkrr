export * from './date.ts';
export * from './select.ts';
export type Theme = 'light' | 'dark';
export type Lang = 'fr' | 'en';
export declare function resolveTheme(stored: string | null, systemDark: boolean): Theme;
export declare function resolveLang(stored: string | null, device: string | undefined): Lang;
/** Radius of the circle that, starting from (x, y), covers the whole window. */
export declare const revealRadius: (x: number, y: number, w: number, h: number) => number;
export interface ThemeStore {
    get(): Theme;
    /** Switches theme. Given the centre of the button, the new colour grows from it as a circle. */
    set(theme: Theme, from?: {
        x: number;
        y: number;
    }): void;
    subscribe(listener: () => void): () => void;
}
/** The theme of one app. `app` prefixes the storage key (`<app>-theme`) and must match `bootScript`. */
export declare function createTheme(app: string): ThemeStore;
export interface LangStore {
    get(): Lang;
    set(lang: Lang): void;
    subscribe(listener: () => void): () => void;
}
/** The language of one app. `app` prefixes the storage key (`<app>-lang`) and must match `bootScript`. */
export declare function createLang(app: string): LangStore;
/**
 * The script to inline in <head>, after the theme-color metas: sets the theme (and the language unless
 * `lang` is false) before first paint. The Vite plugin (`inkrr/vite`) injects it for you.
 */
export declare function bootScript(app: string, options?: {
    lang?: boolean;
}): string;
/** The sun/moon drawing of the theme button, for pages written without React. */
export declare const THEME_ICON: string;
/**
 * Without React: turns a plain `<button class="theme-toggle">` into the theme button (drawing, state, click).
 * Pass `labels` for a page in another language than French or English. Returns a function that unbinds it.
 */
export declare function bindThemeToggle(store: ThemeStore, button: HTMLElement, options?: {
    lang?: Lang;
    labels?: Record<Theme, string>;
}): () => void;
/** The house of the home link, for pages without React. */
export declare const HOME_ICON: string;
/** Without React: turns a plain `<a class="home-link" href="…">` into the home link (icon and label). `lang` can be a store: the label then follows it. */
export declare function bindHomeLink(link: HTMLElement, options?: {
    lang?: Lang | LangStore;
    label?: string;
}): () => void;
/** Without React: turns a plain `<button class="lang-toggle">` into the language button. Returns a function that unbinds it. */
export declare function bindLangToggle(store: LangStore, button: HTMLElement): () => void;
