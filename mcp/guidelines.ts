// Rules a coding agent needs before it writes UI with S-System. Written for a
// model to read: short, imperative, each rule with the reason behind it.

export const GUIDELINE_TOPICS = ["setup", "tokens", "ai-states", "streaming", "agents", "accessibility"] as const;
export type GuidelineTopic = (typeof GUIDELINE_TOPICS)[number];

export const GUIDELINES: Record<GuidelineTopic, string> = {
  setup: `# Setup

- Install: npm install github:KaykeSiquara/s-system
- Import the stylesheet once, at the app root: import "@kaykesiquara/s-system/styles.css";
- Components come from "@kaykesiquara/s-system". React 18.3 or 19.
- Wrap the app in <ToastProvider> if it shows toasts.
- Theme: set data-ss-theme="light" or "dark" on <html>. Without it the system follows prefers-color-scheme. Put it on <html>, not on a wrapper, so portalled dialogs and toasts get it too.
- Styles live in cascade layers ss.tokens, ss.base and ss.components. Unlayered app CSS always wins over them, so overrides need no !important.`,

  tokens: `# Tokens

- Colour: only semantic tokens, as var(--ss-<name>): bg, surface, surface-sunken, border, border-strong, text, text-muted, accent, accent-hover, on-accent, accent-subtle, focus, ai, ai-subtle, success, success-subtle, warning, warning-subtle, danger, danger-subtle.
  Each has a light and a dark value, and the build checks every text/background pair against WCAG AA in both themes. A literal colour has one value and no check.
- Text on a coloured fill uses its pair: on-accent on accent; text on any *-subtle background.
- Never use colour alone to carry meaning. Status needs a word or a symbol too (Badge and Alert already add one).
- Spacing: var(--ss-space-0) to var(--ss-space-7). Radius: var(--ss-radius-sm|md|lg|full).
- Stacking: var(--ss-layer-menu|sticky|backdrop|modal|toast|tooltip). Do not invent z-index numbers.
- The primitive palette (--ss-color-blue-500 etc.) exists to build the semantic tokens. Do not use it in app code.
- Call get_tokens for values and check_contrast before pairing two tokens that are not documented as a pair.`,

  "ai-states": `# The AI state contract

Every model response is in one of eight states. Design, label and test each one:

| state | meaning | on screen | announced |
|---|---|---|---|
| idle | nothing requested yet | input ready | nothing |
| streaming | text is arriving | text grows, a caret, Stop and Pause | "Generating response.", then whole sentences |
| tool-running | waiting on a tool call | ToolCallCard with status running | the card's name includes its status |
| awaiting-approval | the model proposed an action | ApprovalCard with the exact changes; the plan step says it is waiting | the step's status when focus reaches it; after a decision, focus moves to the record |
| done | finished normally | final text, citations | "Response complete." |
| refused | the model declined | its explanation, in normal text, not as an error | the explanation |
| error | the request failed | Alert tone="danger" with Retry | assertively, once |
| cancelled | the person stopped it | the partial text, marked as stopped | "Response stopped." |

- Type state as AiState and use isActive(state) / isFinal(state) instead of comparing strings.
- A refusal is not an error: the model answered. Do not show it in red or offer Retry as if it failed.
- Cancelled keeps the partial text. Throwing it away loses what the person already read.`,

  streaming: `# Streaming model output

Use <StreamingResponse text={text} state={state} />. Do not build your own.

- Do not put aria-live on the element that shows streaming text. A live region that changes per token is read in fragments, or dropped, depending on the screen reader. StreamingResponse marks the text aria-busy and announces through a separate hidden region.
- Announcements are whole sentences: punctuation followed by whitespace, or a blank line. "R$ 1.5" is never split while the next token is on its way.
- Sentences finishing within 1.2 s of the previous announcement are read together (minAnnounceInterval).
- Pause holds announcements and reads them on resume. Stop drops the queue and says "Response stopped.". Only an error is assertive.
- Pass the full text received so far, not the delta. Keep state in sync with the request: streaming while tokens arrive, then done, refused, error or cancelled.
- Put citations in the footer prop so they render after the text.`,

  agents: `# Agent interfaces

- Show the plan: <AgentPlan title steps /> with each step's status. The current step carries aria-current="step". Per-step controls (Skip, Edit, Retry) go in renderStepActions; put the step's name in each button's accessible name.
- Show every tool call: <ToolCallCard title="Checking the CNPJ" tool="validate_cnpj" status input output />. The title is plain language; the raw call stays behind the disclosure.
- Any action with an effect outside the app (sending, paying, deleting, publishing) waits for a person: <ApprovalCard title changes onApprove onReject />. Show exactly what changes, field by field, with before and after.
- Rejecting requires a reason by default. Send it back to the agent: a bare "no" makes it propose the same thing again.
- Link every number the model extracted to its source with <Citation index source /> and list sources in <SourceList />. A person should be able to check the model, not only trust it.
- Show how far to trust a value with <ConfidenceIndicator level reason />. The reason says what to check ("total read from a blurred photo"), not a percentage.`,

  accessibility: `# Accessibility rules the components already follow, and you must not undo

- Use Button, not a div or span with onClick. Use Field with TextInput, TextArea, Select or Checkbox so label, hint and error are linked.
- Dialog: give it a title. It traps focus and returns it on close. By default it focuses the last enabled button in actions, so put the safe action last ("Keep request" after "Delete").
- Table: caption is required. Mark sortable columns; on narrow containers it becomes cards with a sort picker.
- Tabs: arrow keys move between tabs, Home and End jump. Do not add tabIndex to the tabs yourself.
- Toasts with an action, and danger toasts, stay until dismissed. Do not set a short duration on them.
- Keep the focus ring. Never set outline: none without a replacement as visible as var(--ss-focus).
- Never use tabIndex above 0.
- Every img has alt; decorative images take alt="".
- Respect prefers-reduced-motion. The base layer cuts transitions and animations on ss- elements; do the same for your own.`,
};
