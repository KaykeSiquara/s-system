// The screens written without the MCP server import components S-System does not
// have (Card, Progress, Stack, Text). To measure the rest of what the agent
// wrote, this run swaps each missing one for a plain element, as a person fixing
// the imports by hand would, and measures the same things as render.check.tsx.
import { act, render } from "@testing-library/react";
import axe from "axe-core";
import { writeFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { afterAll, it, vi } from "vitest";

vi.mock("@kaykesiquara/s-system", async (importActual) => {
  const actual = await importActual<Record<string, unknown>>();
  const plain = (tag: string) => ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
    const props = Object.fromEntries(Object.entries(rest).filter(([k]) => k.startsWith("aria-") || k === "role" || k === "id"));
    return createElement(tag, props, children);
  };
  return { ...actual, Card: plain("section"), Stack: plain("div"), Text: plain("p"), Progress: plain("div") };
});

const files = {
  "without-mcp/ChatScreen.tsx": () => import("./without-mcp/ChatScreen"),
  "without-mcp/AgentRunScreen.tsx": () => import("./without-mcp/AgentRunScreen"),
};
const results: Record<string, unknown> = {};

function countAnnouncements(root: HTMLElement) {
  let count = 0;
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      const target = r.target instanceof Element ? r.target : r.target.parentElement;
      if (target?.closest('[aria-live]:not([aria-live="off"]), [role="status"], [role="log"], [role="alert"]')) count++;
    }
  });
  observer.observe(root, { subtree: true, childList: true, characterData: true });
  return () => { observer.disconnect(); return count; };
}

for (const [file, load] of Object.entries(files)) {
  it(file, async () => {
    vi.useFakeTimers();
    try {
      const { default: Screen } = await load();
      const { container } = render(<Screen />);
      const stop = countAnnouncements(container);
      // Step the clock so React renders each chunk, as it would in a browser.
      for (let t = 0; t < 30_000; t += 20) await act(async () => { vi.advanceTimersByTime(20); });
      const announcements = stop();
      vi.useRealTimers();
      const { violations } = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
      results[file] = { renders: true, liveRegionUpdates: announcements, axe: violations.map((v) => `${v.id} (${v.impact})`) };
    } catch (error) {
      results[file] = { renders: false, error: String((error as Error).message).split("\n")[0] };
    } finally {
      vi.useRealTimers();
    }
  });
}

afterAll(() => {
  writeFileSync("experiment/render-stubbed-results.json", JSON.stringify(results, null, 2) + "\n");
});
