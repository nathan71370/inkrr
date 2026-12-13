// A date field without any framework: the day comes first (dd/mm/yyyy) whatever the browser's own locale says,
// and a calendar in the theme opens under the field (from the bottom of the screen on a phone).
// The value is an ISO date (`2026-12-13`) or '', like <input type="date">, so it replaces one without touching the data.
// Focus never leaves the text field: the calendar is driven from it, which keeps it working inside a focus trap.
import type { Lang } from './index.ts';

const pad = (n: number, size = 2): string => String(n).padStart(size, '0');
const daysIn = (y: number, m: number): number => new Date(Date.UTC(y, m, 0)).getUTCDate();

export const toIso = (y: number, m: number, d: number): string => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;

/** Reads an ISO date; null unless it is a real day of the calendar. */
export function parseIso(iso: string | null | undefined): { y: number; m: number; d: number } | null {
  const hit = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!hit) return null;
  const y = Number(hit[1]), m = Number(hit[2]), d = Number(hit[3]);
  return y >= 1 && m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m) ? { y, m, d } : null;
}

/** `2026-12-13` → `13/12/2026`; '' for anything that is not a date. */
export function formatDisplay(iso: string | null | undefined): string {
  const p = parseIso(iso);
  return p ? `${pad(p.d)}/${pad(p.m)}/${pad(p.y, 4)}` : '';
}

/** `13/12/2026` → `2026-12-13`; null while incomplete or impossible. With `loose`, `1/2/26` is read as 01/02/2026. */
export function parseDisplay(text: string, loose = false): string | null {
  const hit = (loose ? /^(\d{1,2})\D(\d{1,2})\D(\d{2}|\d{4})$/ : /^(\d{2})\/(\d{2})\/(\d{4})$/).exec(text.trim());
  if (!hit) return null;
  const year = hit[3]!.length === 2 ? 2000 + Number(hit[3]) : Number(hit[3]);
  const iso = toIso(year, Number(hit[2]), Number(hit[1]));
  return parseIso(iso) ? iso : null;
}

/** What the field shows for what was typed: digits only, slashes set by themselves. `deleting` leaves the last slash out. */
export function maskDate(raw: string, deleting = false): string {
  const parts = raw.split(/\D+/);
  // A separator typed after a single digit closes that part: "1/" means "01/".
  const digits = parts.map((part, i) => (i < parts.length - 1 && i < 2 && part.length === 1 ? `0${part}` : part)).join('').slice(0, 8);
  const d = digits.slice(0, 2), m = digits.slice(2, 4), y = digits.slice(4);
  let out = d;
  if (digits.length > 2 || (digits.length === 2 && !deleting)) out += '/';
  out += m;
  if (digits.length > 4 || (digits.length === 4 && !deleting)) out += '/';
  return out + y;
}

export function addDays(iso: string, n: number): string {
  const p = parseIso(iso)!;
  const t = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
  return toIso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

/** Same day n months away, or the last day of that month when it is shorter. */
export function addMonths(iso: string, n: number): string {
  const p = parseIso(iso)!;
  const index = p.y * 12 + (p.m - 1) + n;
  const y = Math.floor(index / 12), m = (index % 12 + 12) % 12 + 1;
  return toIso(y, m, Math.min(p.d, daysIn(y, m)));
}

/** The 42 days shown for a month: six weeks starting on a Monday. */
export function monthGrid(y: number, m: number): { iso: string; day: number; outside: boolean }[] {
  const first = toIso(y, m, 1);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const iso = addDays(first, i - lead);
    const p = parseIso(iso)!;
    return { iso, day: p.d, outside: p.m !== m };
  });
}

export const todayIso = (now = new Date()): string => toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());

const inRange = (iso: string, min?: string, max?: string): boolean => (!min || iso >= min) && (!max || iso <= max);

interface DateWords {
  placeholder: string; open: string; dialog: string; previous: string; next: string; today: string; clear: string;
  months: string[]; monthsShort: string[]; week: string[];
}
export const DATE_WORDS: Record<Lang, DateWords> = {
  fr: {
    placeholder: 'jj/mm/aaaa', open: 'Ouvrir le calendrier', dialog: 'Choisir une date', previous: 'Précédent', next: 'Suivant',
    today: 'Aujourd’hui', clear: 'Effacer',
    months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
    monthsShort: ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'],
    week: ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'],
  },
  en: {
    placeholder: 'dd/mm/yyyy', open: 'Open the calendar', dialog: 'Pick a date', previous: 'Previous', next: 'Next',
    today: 'Today', clear: 'Clear',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    week: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  },
};

/** The calendar drawing of the field's button, for pages written without React. */
export const DATE_ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
const CHEVRON = (d: string): string =>
  `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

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

let serial = 0;

/**
 * Turns `<span class="date-field"></span>` into the date field (text field, calendar button, calendar).
 * An `input.field` and a `button.date-open` already inside the host are reused (that is how the React component renders on the server).
 */
export function bindDateField(host: HTMLElement, options: DateFieldOptions = {}): DateFieldHandle {
  const uid = `inkrr-date-${++serial}`;
  const opts: DateFieldOptions = { ...options };
  let value = parseIso(opts.value) ? opts.value! : '';
  let open = false;
  let view: 'days' | 'months' | 'years' = 'days';
  let viewY = 0, viewM = 0;
  /** The day the arrow keys are on; null while the text is being typed. */
  let cursor: string | null = null;
  let wrap: HTMLDivElement | null = null;

  host.classList.add('date-field');
  let input = host.querySelector<HTMLInputElement>('input.field');
  if (!input) {
    input = document.createElement('input');
    input.type = 'text';
    input.className = 'field';
    host.append(input);
  }
  let button = host.querySelector<HTMLButtonElement>('button.date-open');
  if (!button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'date-open';
    button.tabIndex = -1;
    button.innerHTML = DATE_ICON;
    host.append(button);
  }
  const field = input, opener = button;
  let hidden: HTMLInputElement | null = null;
  field.autocomplete = 'off';
  field.maxLength = 10;
  // On a touch screen the calendar is the keyboard.
  field.inputMode = window.matchMedia('(pointer: coarse)').matches ? 'none' : 'numeric';
  field.setAttribute('role', 'combobox');
  field.setAttribute('aria-haspopup', 'dialog');
  field.setAttribute('aria-expanded', 'false');
  field.value = formatDisplay(value);

  const words = (): DateWords => DATE_WORDS[opts.lang ?? 'en'];
  const allowed = (iso: string): boolean => inRange(iso, opts.min, opts.max);
  const narrow = (): boolean => window.matchMedia('(max-width: 760px)').matches;

  const dress = (): void => {
    const w = words();
    field.placeholder = w.placeholder;
    field.disabled = opener.disabled = !!opts.disabled;
    field.required = !!opts.required;
    opener.setAttribute('aria-label', w.open);
    opener.title = w.open;
    if (opts.name) {
      if (!hidden) {
        hidden = document.createElement('input');
        hidden.type = 'hidden';
        host.append(hidden);
      }
      hidden.name = opts.name;
      hidden.value = value;
    }
  };

  const lookAt = (iso: string): void => {
    const p = parseIso(iso)!;
    viewY = p.y; viewM = p.m;
  };

  const commit = (iso: string): void => {
    field.removeAttribute('aria-invalid');
    if (iso === value) return;
    value = iso;
    if (hidden) hidden.value = iso;
    opts.onChange?.(iso);
  };

  const place = (): void => {
    const pop = wrap?.firstElementChild?.nextElementSibling as HTMLElement | null | undefined;
    if (!pop) return;
    if (narrow()) { pop.style.left = pop.style.top = ''; return; }
    const box = field.getBoundingClientRect();
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const below = box.bottom + 6 + h <= window.innerHeight - 8;
    const top = below || box.top - 6 - h < 8 ? Math.min(box.bottom + 6, Math.max(8, window.innerHeight - 8 - h)) : box.top - 6 - h;
    pop.style.left = `${Math.max(8, Math.min(box.left, window.innerWidth - 8 - w))}px`;
    pop.style.top = `${top}px`;
  };

  const paint = (): void => {
    if (!wrap) return;
    const w = words();
    const pop = wrap.lastElementChild as HTMLElement;
    pop.setAttribute('aria-label', w.dialog);
    const today = todayIso();
    const nav = (act: string, label: string, path: string): string =>
      `<button type="button" class="date-nav" tabindex="-1" data-act="${act}" aria-label="${label}">${CHEVRON(path)}</button>`;
    let title: string, body: string;
    if (view === 'days') {
      title = `${w.months[viewM - 1]} ${viewY}`;
      const cells = monthGrid(viewY, viewM).map(({ iso, day, outside }) => {
        const p = parseIso(iso)!;
        return `<button type="button" class="date-day" tabindex="-1" id="${uid}-${iso}" data-day="${iso}" aria-label="${p.d} ${w.months[p.m - 1]} ${p.y}"` +
          ` aria-pressed="${iso === value}"${outside ? ' data-outside' : ''}${iso === today ? ' data-today' : ''}${iso === cursor ? ' data-cursor' : ''}` +
          `${allowed(iso) ? '' : ' disabled'}>${day}</button>`;
      }).join('');
      body = `<div class="date-week" aria-hidden="true">${w.week.map((d) => `<span>${d}</span>`).join('')}</div><div class="date-days">${cells}</div>`;
    } else if (view === 'months') {
      title = String(viewY);
      const chosen = parseIso(value);
      body = `<div class="date-cells">${w.monthsShort.map((name, i) =>
        `<button type="button" class="date-cell" tabindex="-1" data-month="${i + 1}" aria-label="${w.months[i]} ${viewY}" aria-pressed="${chosen?.y === viewY && chosen.m === i + 1}">${name}</button>`).join('')}</div>`;
    } else {
      const from = Math.floor(viewY / 12) * 12;
      title = `${from} – ${from + 11}`;
      const chosen = parseIso(value);
      body = `<div class="date-cells">${Array.from({ length: 12 }, (_, i) => from + i).map((year) =>
        `<button type="button" class="date-cell" tabindex="-1" data-year="${year}" aria-pressed="${chosen?.y === year}">${year}</button>`).join('')}</div>`;
    }
    pop.innerHTML =
      `<div class="date-head"><button type="button" class="date-title" tabindex="-1" data-act="up"${view === 'years' ? ' disabled' : ''}>${title}</button>` +
      `${nav('prev', w.previous, 'M15 5l-7 7 7 7')}${nav('next', w.next, 'M9 5l7 7-7 7')}</div>${body}` +
      `<div class="date-foot"><button type="button" class="link" tabindex="-1" data-act="today"${allowed(today) ? '' : ' disabled'}>${w.today}</button>` +
      `${opts.required ? '' : `<button type="button" class="link" tabindex="-1" data-act="clear">${w.clear}</button>`}</div>`;
    if (cursor && view === 'days') field.setAttribute('aria-activedescendant', `${uid}-${cursor}`);
    else field.removeAttribute('aria-activedescendant');
    place();
  };

  const close = (): void => {
    if (!open) return;
    open = false;
    cursor = null;
    wrap?.remove();
    wrap = null;
    field.setAttribute('aria-expanded', 'false');
    field.removeAttribute('aria-controls');
    field.removeAttribute('aria-activedescendant');
    window.removeEventListener('scroll', place, true);
    window.removeEventListener('resize', place);
  };

  const pick = (iso: string): void => {
    field.value = formatDisplay(iso);
    commit(iso);
    close();
  };

  const step = (direction: 1 | -1): void => {
    if (view === 'days') {
      const moved = addMonths(toIso(viewY, viewM, 1), direction);
      lookAt(moved);
    } else viewY = Math.max(1, viewY + direction * (view === 'months' ? 1 : 12));
    cursor = null;
    paint();
  };

  const onPopClick = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('button, .date-scrim');
    if (!target || (target as HTMLButtonElement).disabled) return;
    if (target.classList.contains('date-scrim')) { close(); return; }
    const { act, day, month, year } = target.dataset;
    if (day) pick(day);
    else if (month) { viewM = Number(month); view = 'days'; paint(); }
    else if (year) { viewY = Number(year); view = 'months'; paint(); }
    else if (act === 'up') { view = view === 'days' ? 'months' : 'years'; paint(); }
    else if (act === 'prev') step(-1);
    else if (act === 'next') step(1);
    else if (act === 'today') pick(todayIso());
    else if (act === 'clear') pick('');
  };

  const show = (): void => {
    if (open || opts.disabled) return;
    open = true;
    view = 'days';
    lookAt(value || (allowed(todayIso()) ? todayIso() : opts.max && todayIso() > opts.max ? opts.max : opts.min ?? todayIso()));
    wrap = document.createElement('div');
    wrap.className = 'date-pop-wrap';
    wrap.innerHTML = `<div class="date-scrim"></div><div class="date-pop" role="dialog" id="${uid}"></div>`;
    // The field keeps the focus: nothing in the calendar takes it.
    wrap.addEventListener('mousedown', (event) => event.preventDefault());
    wrap.addEventListener('click', onPopClick);
    document.body.append(wrap);
    field.setAttribute('aria-expanded', 'true');
    field.setAttribute('aria-controls', uid);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    paint();
  };

  const moveCursor = (to: string): void => {
    if (!allowed(to)) return;
    cursor = to;
    view = 'days';
    lookAt(to);
    paint();
  };

  const onInput = (event: Event): void => {
    const deleting = (event as InputEvent).inputType?.startsWith('delete') ?? false;
    const atEnd = field.selectionStart === field.value.length;
    const masked = maskDate(field.value, deleting);
    if (masked !== field.value) {
      const caret = field.selectionStart;
      field.value = masked;
      if (!atEnd && caret !== null) field.setSelectionRange(caret, caret);
    }
    cursor = null;
    if (masked === '') commit('');
    else if (masked.length === 10) {
      const iso = parseDisplay(masked);
      if (iso && allowed(iso)) {
        commit(iso);
        lookAt(iso);
        view = 'days';
      } else field.setAttribute('aria-invalid', 'true');
    } else field.removeAttribute('aria-invalid');
    paint();
  };

  const onKey = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const from = cursor ?? (value || todayIso());
    const days: Record<string, number> = { ArrowDown: 7, ArrowUp: -7, ...(cursor ? { ArrowRight: 1, ArrowLeft: -1 } : {}) };
    if (event.key in days) {
      event.preventDefault();
      if (!open) { show(); moveCursor(from); } else moveCursor(cursor ? addDays(from, days[event.key]!) : from);
    } else if (open && (event.key === 'PageDown' || event.key === 'PageUp')) {
      event.preventDefault();
      moveCursor(addMonths(from, event.key === 'PageDown' ? 1 : -1));
    } else if (open && event.key === 'Enter') {
      event.preventDefault();
      if (cursor) pick(cursor); else close();
    } else if (open && event.key === 'Escape') {
      // Only the calendar closes, not the sheet or dialog around the field.
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  const onBlur = (): void => {
    close();
    // "1/2/26" is finished on the way out; anything else that is not a date goes back to the last one.
    const loose = parseDisplay(field.value, true);
    if (loose && allowed(loose)) commit(loose);
    field.value = formatDisplay(value);
    field.removeAttribute('aria-invalid');
  };

  const onFieldClick = (): void => show();
  const onOpenerDown = (event: MouseEvent): void => event.preventDefault();
  const onOpenerClick = (): void => {
    if (open) { close(); return; }
    field.focus();
    show();
  };

  dress();
  field.addEventListener('input', onInput);
  field.addEventListener('keydown', onKey);
  field.addEventListener('blur', onBlur);
  field.addEventListener('click', onFieldClick);
  opener.addEventListener('mousedown', onOpenerDown);
  opener.addEventListener('click', onOpenerClick);

  return {
    update(next) {
      Object.assign(opts, next);
      if (next.value !== undefined) {
        const incoming = parseIso(next.value) ? next.value : '';
        if (incoming !== value) {
          value = incoming;
          field.value = formatDisplay(value);
          field.removeAttribute('aria-invalid');
        }
      }
      dress();
      if (opts.disabled) close();
      paint();
    },
    destroy() {
      close();
      field.removeEventListener('input', onInput);
      field.removeEventListener('keydown', onKey);
      field.removeEventListener('blur', onBlur);
      field.removeEventListener('click', onFieldClick);
      opener.removeEventListener('mousedown', onOpenerDown);
      opener.removeEventListener('click', onOpenerClick);
    },
  };
}
