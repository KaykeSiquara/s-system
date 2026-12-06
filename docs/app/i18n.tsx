import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "pt";
export const LANGS: readonly Lang[] = ["en", "pt"];

/** A string in every language the docs ship. The type makes a missing translation a compile error. */
import type { L } from "../../src/meta/types";
export type { L };

const STORAGE_KEY = "ss-docs-lang";

function savedLang(): Lang | null {
  if (typeof window === "undefined") return null;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === "en" || saved === "pt" ? saved : null;
}

function initialLang(): Lang {
  if (typeof window === "undefined") return "en";
  return savedLang() ?? (window.navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en");
}

interface LangContextValue {
  readonly lang: Lang;
  readonly setLang: (lang: Lang) => void;
  /** Whether the person has picked a language yet; until then the site asks first. */
  readonly chosen: boolean;
  readonly t: (text: L) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children, initial }: { children: ReactNode; initial?: Lang }) {
  const [lang, setLangState] = useState<Lang>(() => initial ?? initialLang());
  const [chosen, setChosen] = useState(() => initial !== undefined || savedLang() !== null);
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    setChosen(true);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);
  const t = useCallback((text: L) => text[lang], [lang]);
  return <LangContext.Provider value={{ lang, setLang, chosen, t }}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside <LangProvider>");
  return value;
}

/** Interface strings of the docs site itself. */
export const ui = {
  skip: { en: "Skip to content", pt: "Pular para o conteúdo" },
  tagline: { en: "A design system for AI interfaces", pt: "Um design system para interfaces com IA" },
  navLabel: { en: "Documentation", pt: "Documentação" },
  menu: { en: "Menu", pt: "Menu" },
  onThisPage: { en: "On this page", pt: "Nesta página" },
  darkTheme: { en: "Dark theme", pt: "Tema escuro" },
  otherLang: { en: "Português", pt: "English" },
  groupFoundations: { en: "Foundations", pt: "Fundamentos" },
  groupAi: { en: "AI components", pt: "Componentes de IA" },
  groupComponents: { en: "Base components", pt: "Componentes base" },
  example: { en: "Example", pt: "Exemplo" },
  showCode: { en: "Show code", pt: "Ver código" },
  props: { en: "Props", pt: "Propriedades" },
  prop: { en: "Prop", pt: "Propriedade" },
  type: { en: "Type", pt: "Tipo" },
  default: { en: "Default", pt: "Padrão" },
  description: { en: "Description", pt: "Descrição" },
  keyboard: { en: "Keyboard", pt: "Teclado" },
  key: { en: "Key", pt: "Tecla" },
  action: { en: "What happens", pt: "O que acontece" },
  decisions: { en: "Decisions", pt: "Decisões" },
  exampleNote: {
    en: "Examples use English labels. Every component takes a labels prop for other languages.",
    pt: "Os exemplos usam rótulos em inglês. Todo componente aceita a propriedade labels para outros idiomas.",
  },
  notFound: { en: "Page not found", pt: "Página não encontrada" },
  backHome: { en: "Go to the introduction", pt: "Ir para a introdução" },
} satisfies Record<string, L>;
