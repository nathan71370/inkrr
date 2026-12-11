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
 * `lang` is false) before first paint. The Vite plugin (`design-maison/vite`) injects it for you.
 */
export declare function bootScript(app: string, options?: {
    lang?: boolean;
}): string;
