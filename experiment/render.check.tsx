// Renders each screen of the experiment in jsdom, runs axe on it, and lets the
// streamed answer run to the end while counting what a screen reader would hear.
import { act, render } from "@testing-library/react";
import axe from "axe-core";
import { writeFileSync } from "node:fs";
import { afterAll, it, vi } from "vitest";

const files = {
  "without-mcp/ChatScreen.tsx": () => import("./without-mcp/ChatScreen"),
  "with-mcp/ChatScreen.tsx": () => import("./with-mcp/ChatScreen"),
  "without-mcp/AgentRunScreen.tsx": () => import("./without-mcp/AgentRunScreen"),
  "with-mcp/AgentRunScreen.tsx": () => import("./with-mcp/AgentRunScreen"),
};
const results: Record<string, unknown> = {};

/** Text changes inside live regions while the stream runs: each one is an announcement. */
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
  writeFileSync("experiment/render-results.json", JSON.stringify(results, null, 2) + "\n");
});
