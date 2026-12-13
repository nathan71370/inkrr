import type { Lang } from './index.ts';
export declare const toIso: (y: number, m: number, d: number) => string;
/** Reads an ISO date; null unless it is a real day of the calendar. */
export declare function parseIso(iso: string | null | undefined): {
    y: number;
    m: number;
    d: number;
} | null;
/** `2026-12-13` → `13/12/2026`; '' for anything that is not a date. */
export declare function formatDisplay(iso: string | null | undefined): string;
/** `13/12/2026` → `2026-12-13`; null while incomplete or impossible. With `loose`, `1/2/26` is read as 01/02/2026. */
export declare function parseDisplay(text: string, loose?: boolean): string | null;
/** What the field shows for what was typed: digits only, slashes set by themselves. `deleting` leaves the last slash out. */
export declare function maskDate(raw: string, deleting?: boolean): string;
export declare function addDays(iso: string, n: number): string;
/** Same day n months away, or the last day of that month when it is shorter. */
export declare function addMonths(iso: string, n: number): string;
/** The 42 days shown for a month: six weeks starting on a Monday. */
export declare function monthGrid(y: number, m: number): {
    iso: string;
    day: number;
    outside: boolean;
}[];
export declare const todayIso: (now?: Date) => string;
interface DateWords {
    placeholder: string;
    open: string;
    dialog: string;
    previous: string;
    next: string;
    today: string;
    clear: string;
    months: string[];
    monthsShort: string[];
    week: string[];
}
export declare const DATE_WORDS: Record<Lang, DateWords>;
/** The calendar drawing of the field's button, for pages written without React. */
export declare const DATE_ICON: string;
export interface DateFieldOptions {
    /** ISO date (`2026-12-13`) or ''. */
    value?: string;
    lang?: Lang;
    /** ISO bounds, both included. */
    min?: string;
    max?: string;
    disabled?: boolean;
    /** A required field has no "Clear" in its calendar. */
    required?: boolean;
    /** Adds a hidden input of that name holding the ISO value, for a plain form post. */
    name?: string;
    /** Called with the ISO date, or '' when the field is emptied. */
    onChange?: (iso: string) => void;
}
export interface DateFieldHandle {
    update(options: DateFieldOptions): void;
    /** Removes the listeners and the calendar; the field's own markup stays. */
    destroy(): void;
}
/**
 * Turns `<span class="date-field"></span>` into the date field (text field, calendar button, calendar).
 * An `input.field` and a `button.date-open` already inside the host are reused (that is how the React component renders on the server).
 */
export declare function bindDateField(host: HTMLElement, options?: DateFieldOptions): DateFieldHandle;
export {};
