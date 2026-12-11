import type { Lang, LangStore, Theme, ThemeStore } from './index.ts';
export declare const useTheme: (store: ThemeStore) => Theme;
export declare const useLang: (store: LangStore) => Lang;
/** Language button: shows the current language, one click switches to the other. Its label is in the other language. */
export declare function LangToggle({ lang }: {
    lang: LangStore;
}): import("react").JSX.Element;
/** Sun/moon button: the sun loses its rays and gets bitten into a moon. `lang` picks the language of its label. */
export declare function ThemeToggle({ theme, lang }: {
    theme: ThemeStore;
    lang?: Lang;
}): import("react").JSX.Element;
