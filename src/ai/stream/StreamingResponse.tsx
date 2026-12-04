import type { HTMLAttributes, ReactNode } from "react";
import { VisuallyHidden } from "../../components/VisuallyHidden";
import type { AiState } from "../state";
import {
  useStreamAnnouncer,
  type Politeness,
  type StreamAnnouncerLabels,
} from "./useStreamAnnouncer";

export interface StreamingResponseLabels extends StreamAnnouncerLabels {
  readonly pause: string;
  readonly resume: string;
}

export const defaultStreamingLabels: StreamingResponseLabels = {
  start: "Generating response.",
  done: "Response complete.",
  cancelled: "Response stopped.",
  error: "The response failed.",
  pause: "Pause reading aloud",
  resume: "Resume reading aloud",
};

export interface StreamingResponseProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly text: string;
  readonly state: AiState;
  readonly labels?: Partial<StreamingResponseLabels>;
  /** See `useStreamAnnouncer`. */
  readonly minAnnounceInterval?: number;
  readonly onAnnounce?: (message: string, politeness: Politeness) => void;
  /** Rendered after the text, e.g. citations or actions. */
  readonly footer?: ReactNode;
}

export function StreamingResponse({
  text,
  state,
  labels: overrides,
  minAnnounceInterval,
  onAnnounce,
  footer,
  className,
  ...rest
}: StreamingResponseProps) {
  const labels = { ...defaultStreamingLabels, ...overrides };
  const { polite, assertive, paused, setPaused } = useStreamAnnouncer({
    text,
    state,
    labels,
    ...(minAnnounceInterval !== undefined ? { minInterval: minAnnounceInterval } : {}),
    ...(onAnnounce ? { onAnnounce } : {}),
  });
  const streaming = state === "streaming" || state === "tool-running";

  return (
    <div className={["ss-stream", className].filter(Boolean).join(" ")} data-state={state} {...rest}>
      <div className="ss-stream__text" aria-busy={streaming || undefined}>
        {text}
        {state === "streaming" ? <span className="ss-stream__caret" aria-hidden="true" /> : null}
      </div>

      {streaming ? (
        <button
          type="button"
          className="ss-stream__pause"
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          {paused ? labels.resume : labels.pause}
        </button>
      ) : null}

      {footer}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true" data-testid="ss-stream-polite">
        {polite.message ? <span key={polite.id}>{polite.message}</span> : null}
      </VisuallyHidden>
      <VisuallyHidden role="alert" aria-atomic="true" data-testid="ss-stream-assertive">
        {assertive.message ? <span key={assertive.id}>{assertive.message}</span> : null}
      </VisuallyHidden>
    </div>
  );
}
