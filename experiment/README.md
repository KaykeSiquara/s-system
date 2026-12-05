# Before and after: a coding agent with and without the MCP server

Does S-System's MCP server change the code an agent writes? Four agents got the
same two tasks. Two of them had no way to learn about the design system; the
other two could call the MCP server.

## Setup

- **Model:** Claude Sonnet 5.5, one run per task and condition, 5 December 2026.
- **Tasks:** a chat screen (the user's question, an answer that streams in, two
  cited sources, how confident the model is, a Stop button) and an agent run
  screen (a plan with steps, the tool call the agent made, a drafted email the
  user approves or rejects). Both told the agent that `@kaykesiquara/s-system`
  was installed and its stylesheet loaded.
- **Without MCP:** no documentation, no files, no commands, no web. Only what
  the model already knew.
- **With MCP:** the same, plus the server's six tools through
  [`mcp-call.mjs`](mcp-call.mjs), which starts the built server over stdio the
  way an MCP client does. The agents made 8 and 10 calls. Both also read their
  own file back with `node -e` to pass it to `lint_code`, which bent the rule
  against other commands; neither read the design system's source.

The prompts are in [`prompts.md`](prompts.md) and the screens are in [`without-mcp/`](without-mcp) and [`with-mcp/`](with-mcp),
unedited.

## Results

| | Chat, without | Chat, with | Agent run, without | Agent run, with |
| --- | --- | --- | --- | --- |
| Imports that don't exist | 4 (`Card`, `Progress`, `Stack`, `Text`) | 0 | 1 (`Card`) | 0 |
| Type errors | 4 | 0 | 1 | 0 |
| Renders | No | Yes | No | Yes |
| S-System AI components used | 0 | 4 | 0 | 3 |
| Lint findings | 1 warning (`aria-live` on streamed text) | 0 | 1 error (hex colour) | 0 |
| axe violations | 1 serious\* | 0 | 0\* | 0 |
| Live-region updates while the answer streams | 152\* | 6 | – | – |

\* Measured after swapping each missing component for a plain element, as a
person fixing the imports would ([`render-stubbed.check.tsx`](render-stubbed.check.tsx)).

What the numbers mean:

- Without the server, the agent guessed an API. Neither screen compiles, and
  neither renders until someone replaces the missing components.
- The chat written without the server puts the streaming text inside
  `aria-live="polite"`. A screen reader is handed 152 changes for one answer,
  and in practice reads fragments or nothing. The one written with the server
  uses `StreamingResponse`, which announces the start, each whole sentence and
  the end: 6 updates.
- With the server, both agents used the AI components (`StreamingResponse`,
  `Citation`, `SourceList`, `ConfidenceIndicator`, `AgentPlan`, `ToolCallCard`,
  `ApprovalCard`) instead of rebuilding them from boxes and badges.

## What it found in S-System

The lint missed the chat's `aria-live` at first: it only read lowercase tags,
and the agent had put the attribute on `<Card>`. The lint now reads components
too, with a test built from this case. The table shows the result after the fix.

## Limits

One run per cell, one model, two tasks. It shows the kind of difference the
server makes, not its size across many runs. Colour contrast was left to the
build's contrast gate, because jsdom has no layout to measure it.

## Run it again

```sh
npm run build:mcp
npx tsx experiment/score.mts                    # imports, AI components, lint
npx tsc -p experiment/tsconfig.json             # type errors
npx vitest run -c experiment/vitest.config.ts   # render, axe, live-region updates
```
