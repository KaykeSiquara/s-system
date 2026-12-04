/**
 * The state contract every AI component in S-System is designed against.
 *
 * Controls have default, hover, focus, active, disabled, loading and error.
 * A model response has its own life cycle, and each of these needs a design,
 * a label for assistive technology and a test:
 *
 * - idle               nothing requested yet
 * - streaming          text is arriving
 * - tool-running       the model is waiting on a tool call
 * - awaiting-approval  the model proposed an action a person must accept
 * - done               the response finished normally
 * - refused            the model declined; its text explains why
 * - error              the request failed (network, rate limit, server)
 * - cancelled          the person stopped it
 */
export const AI_STATES = [
  "idle",
  "streaming",
  "tool-running",
  "awaiting-approval",
  "done",
  "refused",
  "error",
  "cancelled",
] as const;

export type AiState = (typeof AI_STATES)[number];

/** States in which more output may still arrive. */
export const isActive = (state: AiState): boolean =>
  state === "streaming" || state === "tool-running";

/** States after which nothing else will arrive for this response. */
export const isFinal = (state: AiState): boolean =>
  state === "done" || state === "refused" || state === "error" || state === "cancelled";
