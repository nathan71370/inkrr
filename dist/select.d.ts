export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
    /** Heading shown above the first of the consecutive options that share it, like <optgroup>. */
    group?: string;
}
/** Index of the next option that can be picked from `from` in that direction, or `from` when there is none. */
export declare function stepOption(options: readonly SelectOption[], from: number, direction: 1 | -1): number;
/** First (direction 1) or last (direction -1) option that can be picked; -1 when none can. */
export declare function edgeOption(options: readonly SelectOption[], direction: 1 | -1): number;
/**
 * The option reached by typing `typed`, looking after `from` first and wrapping round; -1 when nothing starts with it.
 * One letter typed again and again walks through the options that start with it. Accents and case do not count.
 */
export declare function typeAhead(options: readonly SelectOption[], typed: string, from: number): number;
/** The chevron of the closed field, for pages written without React. */
export declare const SELECT_ICON = "<svg class=\"select-chevron\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 9l6 6 6-6\"/></svg>";
export interface SelectOptions {
    options?: readonly SelectOption[];
    value?: string;
    /** Shown while the value is none of the options. */
    placeholder?: string;
    disabled?: boolean;
    /** Adds a hidden input of that name holding the value, for a plain form post. */
    name?: string;
    onChange?: (value: string) => void;
}
export interface SelectHandle {
    update(options: SelectOptions): void;
    /** Removes the listeners and the list; the field's own markup stays. */
    destroy(): void;
}
/**
 * Turns `<span class="select-field"></span>` into the drop-down list (button, list).
 * A `button.select-open` already inside the host is reused (that is how the React component renders on the server).
 */
export declare function bindSelect(host: HTMLElement, options?: SelectOptions): SelectHandle;
