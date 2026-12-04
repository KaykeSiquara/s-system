import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AiState } from "../state";
import { StreamingResponse } from "./StreamingResponse";
import type { Politeness } from "./useStreamAnnouncer";

const ANSWER =
  "Supplier A is the cheapest at R$ 12,40 per unit. Delivery takes nine days. " +
  "Supplier B costs 8% more but delivers in two days. " +
  "Supplier C did not quote item 3, so its total is not comparable. " +
  "I recommend Supplier B if the deadline is this week.";

/** Splits text into token-sized chunks, roughly how a model streams. */
const tokens = (text: string) => text.match(/\S+\s*/g) ?? [];

type Log = { message: string; politeness: Politeness }[];

function setup(minAnnounceInterval = 1200) {
  const log: Log = [];
  const onAnnounce = (message: string, politeness: Politeness) => log.push({ message, politeness });
  const view = (text: string, state: AiState) => (
    <StreamingResponse text={text} state={state} minAnnounceInterval={minAnnounceInterval} onAnnounce={onAnnounce} />
  );
  const utils = render(view("", "idle"));
  const rerender = (text: string, state: AiState) => utils.rerender(view(text, state));
  return { log, rerender };
}

/** Streams ANSWER one token every `every` ms, then finishes with `end`. */
function stream(rerender: (t: string, s: AiState) => void, every: number, end: AiState = "done") {
  let text = "";
  act(() => rerender(text, "streaming"));
  for (const token of tokens(ANSWER)) {
    text += token;
    act(() => {
      rerender(text, "streaming");
      vi.advanceTimersByTime(every);
    });
  }
  act(() => rerender(text, end));
  return text;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("StreamingResponse announcements", () => {
  it("announces by sentence, far fewer times than tokens arrive", () => {
    const { log, rerender } = setup();
    stream(rerender, 40);

    const tokenCount = tokens(ANSWER).length;
    expect(tokenCount).toBeGreaterThan(40);
    // start + a few batches + the final one. Never one per token.
    expect(log.length).toBeLessThanOrEqual(6);
    expect(log[0]).toEqual({ message: "Generating response.", politeness: "polite" });
    expect(log.at(-1)?.message.endsWith("Response complete.")).toBe(true);
  });

  it("loses no sentence: the announcements together read the whole answer", () => {
    const { log, rerender } = setup();
    stream(rerender, 40);
    const spoken = log
      .slice(1)
      .map((entry) => entry.message)
      .join(" ")
      .replace(/ Response complete\.$/, "");
    expect(spoken).toBe(ANSWER);
  });

  it("keeps at least the minimum interval between polite announcements while streaming", () => {
    const { log, rerender } = setup(1000);
    const times: number[] = [];
    const original = log.push.bind(log);
    log.push = (...items) => {
      times.push(Date.now());
      return original(...items);
    };
    stream(rerender, 25);
    const duringStream = times.slice(0, -1); // the final flush is immediate by design
    for (let i = 1; i < duringStream.length; i++) {
      expect(duringStream[i]! - duringStream[i - 1]!).toBeGreaterThanOrEqual(1000);
    }
  });

  it("does not make the visible text a live region", () => {
    const { rerender } = setup();
    act(() => rerender("Partial answer", "streaming"));
    const text = screen.getByText("Partial answer");
    expect(text.closest("[aria-live]")).toBeNull();
    expect(text).toHaveAttribute("aria-busy", "true");
  });

  it("holds announcements while paused and reads them on resume", () => {
    const { log, rerender } = setup(500);
    act(() => rerender("", "streaming"));
    act(() => screen.getByRole("button", { name: "Pause reading aloud" }).click());
    act(() => {
      rerender("First sentence. Second sentence. ", "streaming");
      vi.advanceTimersByTime(5000);
    });
    expect(log).toHaveLength(1); // only the start

    const button = screen.getByRole("button", { name: "Resume reading aloud" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    act(() => button.click());
    expect(log.at(-1)?.message).toBe("First sentence. Second sentence.");
  });

  it("drops the queue and says so when the person stops the response", () => {
    const { log, rerender } = setup(10_000);
    act(() => rerender("", "streaming"));
    act(() => rerender("Queued but never read. ", "streaming"));
    act(() => rerender("Queued but never read. ", "cancelled"));
    act(() => vi.advanceTimersByTime(20_000));
    expect(log.map((e) => e.message)).toEqual(["Generating response.", "Response stopped."]);
  });

  it("announces a failure assertively", () => {
    const { log, rerender } = setup();
    act(() => rerender("", "streaming"));
    act(() => rerender("Half an ans", "error"));
    expect(log.at(-1)).toEqual({ message: "The response failed.", politeness: "assertive" });
    expect(screen.getByRole("alert")).toHaveTextContent("The response failed.");
  });

  it("reads a refusal in full without calling it complete", () => {
    const { log, rerender } = setup();
    act(() => rerender("", "streaming"));
    act(() => rerender("I can't send this without your approval", "refused"));
    expect(log.at(-1)?.message).toBe("I can't send this without your approval");
  });

  it("accepts translated labels", () => {
    const { rerender } = render(
      <StreamingResponse
        text=""
        state="idle"
        labels={{ start: "Gerando resposta.", pause: "Pausar leitura", resume: "Retomar leitura" }}
      />,
    );
    rerender(
      <StreamingResponse
        text=""
        state="streaming"
        labels={{ start: "Gerando resposta.", pause: "Pausar leitura", resume: "Retomar leitura" }}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Gerando resposta.");
    expect(screen.getByRole("button", { name: "Pausar leitura" })).toBeInTheDocument();
  });
});
