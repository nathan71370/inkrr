// The two round header buttons, side by side: language first, then light/dark.
//   <div className="top-tools"><LangToggle lang={lang} /><ThemeToggle theme={theme} lang={useLang(lang)} /></div>
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { bindDateField, DATE_WORDS, formatDisplay } from './index.ts';
import type { DateFieldHandle, Lang, LangStore, Theme, ThemeStore } from './index.ts';

export const useTheme = (store: ThemeStore): Theme => useSyncExternalStore(store.subscribe, store.get, () => 'light' as const);
// On the server the store answers too (a cookie-backed store knows the language there), so the label is right in the HTML.
export const useLang = (store: LangStore): Lang => useSyncExternalStore(store.subscribe, store.get, store.get);

const OTHER: Record<Lang, { lang: Lang; label: string }> = {
  fr: { lang: 'en', label: 'Switch to English' },
  en: { lang: 'fr', label: 'Passer en français' },
};

/** Language button: shows the current language, one click switches to the other. Its label is in the other language. */
export function LangToggle({ lang }: { lang: LangStore }) {
  const current = useLang(lang);
  const other = OTHER[current];
  return (
    <button type="button" className="lang-toggle" lang={other.lang} aria-label={other.label} title={other.label} onClick={() => lang.set(other.lang)}>
      <span aria-hidden="true">{current.toUpperCase()}</span>
    </button>
  );
}

const THEME_LABELS: Record<Lang, Record<Theme, string>> = {
  fr: { dark: 'Passer en sombre', light: 'Passer en clair' },
  en: { dark: 'Switch to dark', light: 'Switch to light' },
};

/** Sun/moon button: the sun loses its rays and gets bitten into a moon. `lang` picks the language of its label. */
export function ThemeToggle({ theme, lang = 'en' }: { theme: ThemeStore; lang?: Lang }) {
  const now = useTheme(theme);
  const next: Theme = now === 'dark' ? 'light' : 'dark';
  const mask = useId();
  return (
    <button
      type="button" className="theme-toggle" data-theme-now={now}
      aria-label={THEME_LABELS[lang][next]} title={THEME_LABELS[lang][next]}
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        theme.set(next, { x: b.left + b.width / 2, y: b.top + b.height / 2 });
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id={mask}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="theme-bite" cx="24" cy="4" r="7" fill="#000" />
        </mask>
        <circle className="theme-disc" cx="12" cy="12" r="5" fill="currentColor" mask={`url(#${mask})`} />
        <g className="theme-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}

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
export function DateField({ value, defaultValue, onChange, lang = 'en', min, max, name, id, required, disabled, className, 'aria-label': label }: DateFieldProps) {
  const host = useRef<HTMLSpanElement>(null);
  const handle = useRef<DateFieldHandle | null>(null);
  const [own, setOwn] = useState(defaultValue ?? '');
  const current = value ?? own;
  const changed = useRef(onChange);
  useEffect(() => { changed.current = onChange; });
  useEffect(() => {
    const bound = bindDateField(host.current!, { onChange: (iso) => { setOwn(iso); changed.current?.(iso); } });
    handle.current = bound;
    return () => { bound.destroy(); handle.current = null; };
  }, []);
  useEffect(() => { handle.current?.update({ value: current, lang, min, max, required, disabled }); }, [current, lang, min, max, required, disabled]);
  const words = DATE_WORDS[lang];
  return (
    <span className={className ? `date-field ${className}` : 'date-field'} ref={host}>
      <input className="field" type="text" id={id} defaultValue={formatDisplay(current)} placeholder={words.placeholder} autoComplete="off" maxLength={10} required={required} disabled={disabled} aria-label={label} />
      <button type="button" className="date-open" tabIndex={-1} aria-label={words.open} title={words.open} disabled={disabled}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </button>
      {name ? <input type="hidden" name={name} value={current} /> : null}
    </span>
  );
}
