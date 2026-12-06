import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "./app/App";
import { LANGS, type L } from "./app/i18n";
import { href } from "./app/router";
import { componentMeta } from "../src/meta";
import { pages } from "./pages/registry";
import pairs from "../tokens/pairs.json";

function go(slug: string) {
  act(() => {
    window.location.hash = href(slug);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = href("introduction");
});
afterEach(() => {
  document.documentElement.removeAttribute("data-ss-theme");
});

describe.each(LANGS)("every page in %s", (lang) => {
  it.each(pages.map((p) => [p.slug || "introduction", p] as const))("%s has its title as h1 and no axe violations", async (_name, page) => {
    window.location.hash = href(page.slug);
    const { container } = render(<App initialLang={lang} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(page.title[lang]);
    expect(document.documentElement.lang).toBe(lang === "pt" ? "pt-BR" : "en");
    const result = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes[0]?.target})`)).toEqual([]);
  });
});

describe("translation", () => {
  /** Walks a value and collects every { en, pt } pair inside it. */
  function collect(value: unknown, found: L[] = []): L[] {
    if (!value || typeof value !== "object") return found;
    const record = value as Record<string, unknown>;
    if (typeof record.en === "string" && typeof record.pt === "string") {
      found.push(record as unknown as L);
      return found;
    }
    for (const child of Object.values(record)) if (typeof child === "object") collect(child, found);
    return found;
  }

  it("has no empty or untranslated prose in the component docs", () => {
    const strings = collect(componentMeta).filter((s) => s.en.includes(" "));
    expect(strings.length).toBeGreaterThan(100);
    const problems = strings.filter((s) => !s.en.trim() || !s.pt.trim() || s.en === s.pt);
    expect(problems.map((s) => s.en)).toEqual([]);
  });

  it("switches language and remembers it", async () => {
    render(<App initialLang="en" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Introduction");
    await userEvent.click(screen.getByRole("button", { name: "Português" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Introdução");
    expect(window.localStorage.getItem("ss-docs-lang")).toBe("pt");
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("lang", "en");
  });
});

describe("navigation", () => {
  it("marks the current page and moves focus to the new heading", () => {
    render(<App initialLang="en" />);
    go("dialog");
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("Dialog");
    expect(heading).toHaveFocus();
    expect(screen.getByRole("link", { name: "Dialog" })).toHaveAttribute("aria-current", "page");
    expect(document.title).toBe("Dialog · S-System");
  });

  it("does not steal focus on the first load", () => {
    window.location.hash = href("table");
    render(<App initialLang="en" />);
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveFocus();
  });

  it("shows a way back from an unknown page", () => {
    window.location.hash = href("nope");
    render(<App initialLang="en" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
    expect(screen.getByRole("link", { name: "Go to the introduction" })).toBeInTheDocument();
  });

  it("sets the theme on <html> so portalled dialogs follow it", async () => {
    render(<App initialLang="en" />);
    await userEvent.click(screen.getByRole("button", { name: "Dark theme" }));
    expect(document.documentElement.dataset.ssTheme).toBe("dark");
  });

  it("closes the phone menu with Escape and puts focus back on its button", async () => {
    render(<App initialLang="en" />);
    const menu = screen.getByRole("button", { name: "Menu" });
    await userEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    screen.getByRole("link", { name: "Dialog" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveFocus();
  });

  it("lists the page's sections and moves the reading position to one", async () => {
    window.location.hash = href("color");
    render(<App initialLang="en" />);
    const list = screen.getByRole("complementary", { name: "On this page" });
    const contrast = within(list).getByRole("button", { name: "Contrast" });
    await userEvent.click(contrast);
    expect(screen.getByRole("heading", { level: 2, name: "Contrast" })).toHaveFocus();
  });
});

describe("color page", () => {
  it("lists every documented pair as passing in both themes", () => {
    window.location.hash = href("color");
    render(<App initialLang="en" />);
    expect(screen.queryAllByText("Fail")).toHaveLength(0);
    expect(screen.getAllByText("Pass")).toHaveLength(pairs.length * 2);
  });
});

describe("agents page", () => {
  it("lints the sample and re-runs on edited code", async () => {
    window.location.hash = href("agents");
    render(<App initialLang="en" />);
    const status = screen.getByText(/errors, .* warnings\./);
    expect(status).toHaveAttribute("role", "status");
    expect(status.textContent).not.toMatch(/^0 errors/);
    const box = screen.getByRole("textbox", { name: "Code to check" });
    await userEvent.clear(box);
    await userEvent.type(box, "<p>ok</p>");
    await userEvent.click(screen.getByRole("button", { name: "Run lint" }));
    expect(screen.getByText("No findings.")).toHaveAttribute("role", "status");
    expect(screen.queryAllByRole("listitem").filter((li) => li.closest(".docs-findings"))).toHaveLength(0);
  });
});

describe("landing", () => {
  beforeEach(() => {
    window.location.hash = "";
  });

  it.each(LANGS)("explains in three steps, ends with the demo, and has no axe violations in %s", async (lang) => {
    const { container } = render(<App initialLang={lang} />);
    const t = (en: string, pt: string) => (lang === "en" ? en : pt);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(t("A design system for AI interfaces", "Design system para interfaces com IA"));
    const how = screen.getByRole("region", { name: t("How it works, in three steps", "Como funciona, em três passos") });
    expect(within(how).getAllByRole("heading", { level: 3 })).toHaveLength(3);
    const close = screen.getByRole("region", { name: t("See every component working", "Veja cada componente funcionando") });
    expect(within(close).getByRole("link", { name: t("Try the demo", "Testar a demo") })).toHaveAttribute("href", href("streaming-response"));
    expect(screen.getByRole("link", { name: t("Docs", "Documentação") })).toHaveAttribute("href", href("introduction"));
    const result = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes[0]?.target})`)).toEqual([]);
  });

  it("goes from the landing to the docs and back", () => {
    render(<App initialLang="en" />);
    go("introduction");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Introduction");
    go("");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A design system for AI interfaces");
  });
});

describe("the language choice", () => {
  it("comes first on a first visit, then opens the page asked for in that language and remembers it", async () => {
    window.location.hash = href("introduction");
    const { container, unmount } = render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Choose your language");
    const result = await axe.run(container, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: /Português \(Brasil\)/ }));
    expect(window.localStorage.getItem("ss-docs-lang")).toBe("pt");
    expect(document.documentElement.lang).toBe("pt-BR");
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveTextContent("Choose your language");
    unmount();
    render(<App />);
    expect(screen.queryByText("Choose your language")).toBeNull();
  });
});
