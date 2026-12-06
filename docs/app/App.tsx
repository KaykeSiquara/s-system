import { useEffect, useRef, useState, type RefObject } from "react";
import { ToastProvider } from "../../src";
import { pages, findPage, type Group } from "../pages/registry";
import { ComponentPage } from "./blocks";
import { LangProvider, ui, useLang, type Lang, type L } from "./i18n";
import { ThemeSwitch } from "./ThemeSwitch";
import kit from "./kit.module.css";
import { Landing } from "./Landing";
import { LanguageChoice } from "./LanguageChoice";
import { href, useSlug } from "./router";
import { useTheme } from "./theme";

const GROUPS: { id: Group; title: L }[] = [
  { id: "foundations", title: ui.groupFoundations },
  { id: "ai", title: ui.groupAi },
  { id: "components", title: ui.groupComponents },
];

interface Section {
  readonly id: string;
  readonly text: string;
}

/** The page's section headings, for the "On this page" list. Re-read when the page or language changes. */
function useSections(mainRef: RefObject<HTMLElement | null>, key: string): readonly Section[] {
  const [sections, setSections] = useState<readonly Section[]>([]);
  useEffect(() => {
    const headings = mainRef.current ? [...mainRef.current.querySelectorAll<HTMLHeadingElement>(".docs-section > h2")] : [];
    setSections(
      headings.map((h) => ({ id: h.id, text: h.textContent ?? "" })),
    );
  }, [mainRef, key]);
  return sections;
}

/** Desktop only: a short list of the page's sections beside the text, marking the one being read. */
function OnThisPage({ sections }: { sections: readonly Section[] }) {
  const { t } = useLang();
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setCurrent(visible[0].target.id);
      },
      { rootMargin: "-60px 0px -70% 0px" },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  if (sections.length < 2) return <div className="docs-toc" />;
  return (
    <aside className="docs-toc" aria-labelledby="docs-toc-title">
      <p id="docs-toc-title" className="docs-toc__title">
        {t(ui.onThisPage)}
      </p>
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              aria-current={s.id === current ? "location" : undefined}
              onClick={() => {
                const el = document.getElementById(s.id);
                el?.scrollIntoView?.({ block: "start" });
                el?.focus({ preventScroll: true });
              }}
            >
              {s.text}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg className="docs-tool__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}

function Shell() {
  const { t, lang, setLang } = useLang();
  const slug = useSlug();
  const page = findPage(slug);
  const [dark, setDark] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const sections = useSections(mainRef, `${slug}:${lang}`);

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
    <div className={`docs landing-kit ${kit.shell}`}>
      <div className={kit.backdrop} aria-hidden="true">
        <div className={kit.mesh}>
          <span />
          <span />
          <span />
        </div>
        <div className={kit.dots} />
      </div>
      <a className="docs-skip" href="#content" onClick={(e) => { e.preventDefault(); headingRef.current?.focus(); }}>
        {t(ui.skip)}
      </a>
      <header className="docs-header">
        <a className="docs-brand" href={href("")}>
          S-System
        </a>
        <p className="docs-header__tagline">{t(ui.tagline)}</p>
        <div className="docs-header__tools">
          <button type="button" className="docs-tool" lang={other === "pt" ? "pt-BR" : "en"} onClick={() => setLang(other)}>
            {t(ui.otherLang)}
          </button>
          <ThemeSwitch dark={dark} onChange={setDark} />
          <button
            ref={menuButtonRef}
            type="button"
            className="docs-tool docs-menu-button"
            aria-expanded={menuOpen}
            aria-controls="docs-nav-list"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <MenuIcon open={menuOpen} />
            {t(ui.menu)}
          </button>
        </div>
      </header>

      <div className="docs-body">
        <nav className="docs-nav" aria-label={t(ui.navLabel)}>
          <div
            id="docs-nav-list"
            className="docs-nav__list"
            data-open={menuOpen || undefined}
            onKeyDown={(e) => {
              if (e.key === "Escape" && menuOpen) {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }
            }}
          >
            {GROUPS.map((group) => (
              <div key={group.id} className="docs-nav__group">
                <p className="docs-nav__title">{t(group.title)}</p>
                <ul>
                  {pages
                    .filter((p) => p.group === group.id)
                    .map((p) => (
                      <li key={p.slug}>
                        <a href={href(p.slug)} aria-current={p.slug === slug ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                          {t(p.title)}
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <main id="content" className="docs-main" ref={mainRef}>
          {page && (
            <p className={`${kit.label} docs-label`}>
              <b>[{String(GROUPS.findIndex((g) => g.id === page.group) + 1).padStart(2, "0")}]</b> {t(GROUPS.find((g) => g.id === page.group)?.title ?? { en: "", pt: "" })}
            </p>
          )}
          <h1 ref={headingRef} tabIndex={-1}>
            {title}
          </h1>
          {!page ? (
            <p>
              <a href={href("introduction")}>{t(ui.backHome)}</a>
            </p>
          ) : page.group === "foundations" ? (
            <page.Component />
          ) : (
            <ComponentPage doc={page.doc} />
          )}
        </main>

        <OnThisPage sections={sections} />
      </div>
      <footer className={`${kit.footer} landing-kit`}>
        <div className={`${kit.wrap} ${kit.footRow}`}>
          <span className={kit.footBrand}>S-System</span>
          <span>{t({ en: "Open source, MIT licence.", pt: "Código aberto, licença MIT." })}</span>
          <a href="https://github.com/KaykeSiquara/s-system">{t({ en: "Code on GitHub", pt: "Código no GitHub" })}</a>
        </div>
        <p className={kit.wordmark} data-word="S-System" aria-hidden="true" />
      </footer>
    </div>
  );
}

/** The empty route is the landing; every other one is a docs page. */
function Root() {
  const slug = useSlug();
  const { chosen } = useLang();
  if (!chosen) return <LanguageChoice />;
  return slug === "" ? <Landing /> : <LocalizedToasts />;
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
      <Root />
    </LangProvider>
  );
}
