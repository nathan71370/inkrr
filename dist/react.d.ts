import type { Lang, LangStore, SelectOption, Theme, ThemeStore } from './index.ts';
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
/** Home link: a round house that leaves the app for the page all the apps are reached from. Sits first in `.top-tools`. */
export declare function HomeLink({ href, lang, label }: {
    href: string;
    lang?: Lang;
    label?: string;
}): import("react").JSX.Element;
export interface DateFieldProps {
    /** ISO date (`2026-12-13`) or ''. Leave it out (and use `defaultValue`) for a field the form reads by `name`. */
    value?: string;
    defaultValue?: string;
    /** Called with the ISO date, or '' when the field is emptied. */
    onChange?: (iso: string) => void;
    lang?: Lang;
    /** ISO bounds, both included. */
    min?: string;
    max?: string;
    /** Posts the ISO value under that name (a hidden input). */
    name?: string;
    id?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
    'aria-label'?: string;
}
/**
 * Date field in place of `<input type="date">`: the day comes first (dd/mm/yyyy) whatever the browser's locale,
 * and the calendar is in the theme. Same value as the native field, an ISO date or ''.
 */
export declare function DateField({ value, defaultValue, onChange, lang, min, max, name, id, required, disabled, className, 'aria-label': label }: DateFieldProps): import("react").JSX.Element;
export interface SelectProps {
    options: readonly SelectOption[];
    /** The value of one of the options. Leave it out (and use `defaultValue`) for a field the form reads by `name`. */
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** Shown while the value is none of the options. */
    placeholder?: string;
    /** Posts the value under that name (a hidden input). */
    name?: string;
    id?: string;
    disabled?: boolean;
    className?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
}
/**
 * Drop-down list in place of `<select>`: the closed field looks the same, the open list is drawn in the theme
 * instead of by the browser. Same value as the native field, the string of the chosen option.
 */
export declare function Select({ options, value, defaultValue, onChange, placeholder, name, id, disabled, className, 'aria-label': label, 'aria-labelledby': labelledBy }: SelectProps): import("react").JSX.Element;
