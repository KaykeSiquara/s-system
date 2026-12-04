import { useEffect, useRef, useState } from "react";
import { ToastProvider } from "../../src";
import { pages, findPage, type Group } from "../pages/registry";
import { ComponentPage } from "./blocks";
import { LangProvider, ui, useLang, type Lang, type L } from "./i18n";
import { href, useSlug } from "./router";

const GROUPS: { id: Group; title: L }[] = [
  { id: "foundations", title: ui.groupFoundations },
  { id: "ai", title: ui.groupAi },
  { id: "components", title: ui.groupComponents },
];

const THEME_KEY = "ss-docs-theme";

function useTheme() {
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved) return saved === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  useEffect(() => {
    // On <html>, so dialogs and toasts rendered into <body> get the theme too.
    document.documentElement.dataset.ssTheme = dark ? "dark" : "light";
    window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);
  return [dark, setDark] as const;
}

function Shell() {
  const { t, lang, setLang } = useLang();
  const slug = useSlug();
  const page = findPage(slug);
  const [dark, setDark] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const title = page ? t(page.title) : t(ui.notFound);

  // After navigating, move focus to the new page's heading, so a keyboard or
  // screen reader user starts reading the new content instead of the old nav link.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setMenuOpen(false);
    headingRef.current?.focus();
    window.scrollTo?.(0, 0);
  }, [slug]);

  useEffect(() => {
    document.title = `${title} · S-System`;
  }, [title]);

  const other: Lang = lang === "en" ? "pt" : "en";

  return (
    <div className="docs">
      <a className="docs-skip" href="#content" onClick={(e) => { e.preventDefault(); headingRef.current?.focus(); }}>
        {t(ui.skip)}
      </a>
      <header className="docs-header">
        <a className="docs-brand" href={href("")}>
          <span className="docs-brand__mark" aria-hidden="true">S</span>
          S-System
        </a>
        <p className="docs-header__tagline">{t(ui.tagline)}</p>
        <div className="docs-header__tools">
          <button type="button" className="docs-tool" lang={other === "pt" ? "pt-BR" : "en"} onClick={() => setLang(other)}>
            {t(ui.otherLang)}
          </button>
          <button type="button" className="docs-tool" aria-pressed={dark} onClick={() => setDark(!dark)}>
            {t(ui.darkTheme)}
          </button>
        </div>
      </header>

      <div className="docs-body">
        <nav className="docs-nav" aria-label={t(ui.navLabel)}>
          <button
            type="button"
            className="docs-nav__toggle"
            aria-expanded={menuOpen}
            aria-controls="docs-nav-list"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {t(ui.menu)}
          </button>
          <div id="docs-nav-list" className="docs-nav__list" data-open={menuOpen || undefined}>
            {GROUPS.map((group) => (
              <div key={group.id} className="docs-nav__group">
                <p className="docs-nav__title">{t(group.title)}</p>
                <ul>
                  {pages
                    .filter((p) => p.group === group.id)
                    .map((p) => (
                      <li key={p.slug}>
                        <a href={href(p.slug)} aria-current={p.slug === slug ? "page" : undefined}>
                          {t(p.title)}
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <main id="content" className="docs-main">
          <h1 ref={headingRef} tabIndex={-1}>
            {title}
          </h1>
          {!page ? (
            <p>
              <a href={href("")}>{t(ui.backHome)}</a>
            </p>
          ) : page.group === "foundations" ? (
            <page.Component />
          ) : (
            <ComponentPage doc={page.doc} />
          )}
        </main>
      </div>
    </div>
  );
}

function LocalizedToasts() {
  const { t } = useLang();
  return (
    <ToastProvider label={t({ en: "Notifications", pt: "Notificações" })} dismissLabel={t({ en: "Dismiss", pt: "Fechar" })}>
      <Shell />
    </ToastProvider>
  );
}

export function App({ initialLang }: { initialLang?: Lang }) {
  return (
    <LangProvider {...(initialLang ? { initial: initialLang } : {})}>
      <LocalizedToasts />
    </LangProvider>
  );
}
