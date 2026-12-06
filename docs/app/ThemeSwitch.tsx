import { useLang } from "./i18n";

const SUN = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </svg>
);
const MOON = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);

/** A sun and a moon: the sun turns the light theme on, the moon the dark one. */
export function ThemeSwitch({ dark, onChange }: { dark: boolean; onChange: (dark: boolean) => void }) {
  const { t } = useLang();
  const light = t({ en: "Light theme", pt: "Tema claro" });
  const darkLabel = t({ en: "Dark theme", pt: "Tema escuro" });
  return (
    <div className="docs-theme" role="group" aria-label={t({ en: "Theme", pt: "Tema" })}>
      <button type="button" aria-label={light} title={light} aria-pressed={!dark} onClick={() => onChange(false)}>
        {SUN}
      </button>
      <button type="button" aria-label={darkLabel} title={darkLabel} aria-pressed={dark} onClick={() => onChange(true)}>
        {MOON}
      </button>
    </div>
  );
}
