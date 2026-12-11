// The two round header buttons, side by side: language first, then light/dark.
//   <div className="top-tools"><LangToggle lang={lang} /><ThemeToggle theme={theme} lang={useLang(lang)} /></div>
import { useId, useSyncExternalStore } from 'react';
import type { Lang, LangStore, Theme, ThemeStore } from './index.ts';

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
