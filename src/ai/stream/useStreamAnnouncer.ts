import { useCallback, useEffect, useRef, useState } from "react";
import type { AiState } from "../state";
import { remainder, takeCompleteSentences } from "./sentences";

export interface StreamAnnouncerLabels {
  /** Announced once when a response starts streaming. */
  readonly start: string;
  /** Appended to the last announcement when the response finishes. */
  readonly done: string;
  /** Announced when the person stops the response. */
  readonly cancelled: string;
  /** Announced assertively when the request fails. */
  readonly error: string;
}

export const defaultAnnouncerLabels: StreamAnnouncerLabels = {
  start: "Generating response.",
  done: "Response complete.",
  cancelled: "Response stopped.",
  error: "The response failed.",
};

export type Politeness = "polite" | "assertive";

export interface UseStreamAnnouncerOptions {
  readonly text: string;
  readonly state: AiState;
  readonly labels?: Partial<StreamAnnouncerLabels>;
  /**
   * Shortest gap between two polite announcements, in milliseconds.
   * Sentences that complete inside the gap are read together. Screen
   * readers drop a live region update that replaces one still being read,
   * so announcing every sentence the moment it completes loses some of them.
   */
  readonly minInterval?: number;
  /** Called for every announcement. Useful for tests and analytics. */
  readonly onAnnounce?: (message: string, politeness: Politeness) => void;
}

export interface Announcement {
  readonly message: string;
  /** Changes on every announcement, so the same text can be read twice. */
  readonly id: number;
}

export interface UseStreamAnnouncerResult {
  readonly polite: Announcement;
  readonly assertive: Announcement;
  readonly paused: boolean;
  readonly setPaused: (paused: boolean) => void;
}

const EMPTY: Announcement = { message: "", id: 0 };

/**
 * Turns a streamed text into screen reader announcements by sentence, not
 * by token. The visible text is never a live region itself: a live region
 * on text that changes forty times a second is either read in fragments or
 * not read at all, depending on the screen reader.
 */
export function useStreamAnnouncer({
  text,
  state,
  labels: labelOverrides,
  minInterval = 1200,
  onAnnounce,
}: UseStreamAnnouncerOptions): UseStreamAnnouncerResult {
  const labels = { ...defaultAnnouncerLabels, ...labelOverrides };
  const [polite, setPolite] = useState<Announcement>(EMPTY);
  const [assertive, setAssertive] = useState<Announcement>(EMPTY);
  const [paused, setPausedState] = useState(false);

  const consumed = useRef(0);
  const queue = useRef<string[]>([]);
  const lastFlush = useRef(Number.NEGATIVE_INFINITY);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousState = useRef<AiState>("idle");
  const pausedRef = useRef(false);
  const onAnnounceRef = useRef(onAnnounce);
  onAnnounceRef.current = onAnnounce;

  const announce = useCallback((message: string, politeness: Politeness) => {
    if (!message) return;
    const set = politeness === "polite" ? setPolite : setAssertive;
    set((prev) => ({ message, id: prev.id + 1 }));
    onAnnounceRef.current?.(message, politeness);
  }, []);

  const clearTimer = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };

  const flush = useCallback(() => {
    clearTimer();
    if (pausedRef.current || queue.current.length === 0) return;
    const message = queue.current.join(" ");
    queue.current = [];
    lastFlush.current = Date.now();
    announce(message, "polite");
  }, [announce]);

  const schedule = useCallback(() => {
    if (timer.current !== null || pausedRef.current) return;
    const wait = Math.max(0, minInterval - (Date.now() - lastFlush.current));
    timer.current = setTimeout(flush, wait);
  }, [flush, minInterval]);

  useEffect(() => {
    const before = previousState.current;
    previousState.current = state;

    // A new response: the text restarted or the state left a final state.
    if (state === "streaming" && before !== "streaming" && before !== "tool-running") {
      consumed.current = 0;
      queue.current = [];
      clearTimer();
      announce(labels.start, "polite");
      lastFlush.current = Date.now();
    }
    if (text.length < consumed.current) consumed.current = 0;

    if (state === "streaming" || state === "tool-running") {
      const cut = takeCompleteSentences(text, consumed.current);
      consumed.current = cut.next;
      if (cut.sentences.length) {
        queue.current.push(...cut.sentences);
        schedule();
      }
      return;
    }

    if (state === before) return;

    if (state === "done" || state === "refused") {
      const cut = takeCompleteSentences(text, consumed.current);
      const tail = remainder(text, cut.next);
      consumed.current = text.length;
      queue.current.push(...cut.sentences, ...(tail ? [tail] : []));
      if (state === "done") queue.current.push(labels.done);
      if (pausedRef.current) return; // read on resume
      clearTimer();
      const message = queue.current.join(" ");
      queue.current = [];
      lastFlush.current = Date.now();
      announce(message, "polite");
      return;
    }

    if (state === "cancelled") {
      clearTimer();
      queue.current = [];
      announce(labels.cancelled, "polite");
      return;
    }

    if (state === "error") {
      clearTimer();
      queue.current = [];
      announce(labels.error, "assertive");
    }
    // `labels` is rebuilt every render; its strings are what matter.
  }, [text, state, announce, schedule, labels.start, labels.done, labels.cancelled, labels.error]);

  useEffect(() => clearTimer, []);

  const setPaused = useCallback(
    (next: boolean) => {
      pausedRef.current = next;
      setPausedState(next);
      if (next) clearTimer();
      else flush();
    },
    [flush],
  );

  return { polite, assertive, paused, setPaused };
}
