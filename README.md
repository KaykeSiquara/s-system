# S-System

[Português](README.pt-BR.md)

A React design system for products where a model writes, decides or acts. Next
to the usual controls it has the parts those products keep rebuilding from
scratch: streaming text, citations, confidence, tool calls, agent plans and
approvals. It also ships an MCP server, so a coding agent can look the system up
before it writes UI and lint what it wrote.

Docs with live examples: **[siquara-system.vercel.app](https://siquara-system.vercel.app)**

## What is in it

- **Tokens** in OKLCH, in the W3C Design Tokens format, built into CSS variables,
  TypeScript and a contrast-gate config. Light and dark themes.
- **A state contract for AI.** Every model response is in one of eight states:
  idle, streaming, tool-running, awaiting-approval, done, refused, error,
  cancelled. Each AI component has a design, an announcement and a test for each
  one that applies.
- **Six AI components:** `StreamingResponse`, `ConfidenceIndicator`, `Citation`
  and `SourceList`, `ToolCallCard`, `AgentPlan`, `ApprovalCard`.
- **Eight base components:** `Button`, `Field` with `TextInput`, `TextArea`,
  `Select` and `Checkbox`, `Combobox`, `Dialog`, `Tabs`, `Table`, `Badge` and
  `Alert`, `Toast`.
- **An MCP server and a lint** for coding agents.
- **A Figma plugin** that runs the same contrast gate on Figma Variables.
- **A docs site** in English and Portuguese, built with the system itself, with
  a live example for every component.

## Install

```sh
npm install github:KaykeSiquara/s-system
```

Not on the npm registry yet: this installs from GitHub and builds on install.

```tsx
import "@kaykesiquara/s-system/styles.css";
import { StreamingResponse, ToastProvider } from "@kaykesiquara/s-system";
```

Set `data-ss-theme="light"` or `"dark"` on `<html>`, or leave it out to follow
the operating system. It goes on `<html>` and not on a wrapper so that portalled
dialogs and toasts pick it up too. Styles live in the cascade layers `ss.tokens`,
`ss.base` and `ss.components`, so any unlayered CSS in the app wins without
`!important`.

React 18.3 or 19. Node 22 or newer. The bundle is marked `"use client"`, so in
the Next.js App Router the components can be used from Server Components; the
token values (`tokens`, `themes`) are then client-only.

## Streaming that a screen reader can follow

Putting `aria-live` on text that changes forty times a second does not work.
Depending on the screen reader, it gets read in fragments, restarted on every
token, or dropped. `StreamingResponse` keeps the visible text out of the live
region and marks it `aria-busy` while it grows. A separate, hidden region
announces whole sentences.

- A sentence is complete when its punctuation is followed by whitespace, so
  `R$ 1.5` is never cut in half while the next token is on its way. A blank line
  also counts, for lists and headings.
- Sentences that finish within 1.2 seconds of the last announcement are read
  together, because a screen reader drops an update that replaces one it is
  still reading.
- Pause holds the announcements and reads them on resume. Stop drops the queue,
  because the person asked for less, and says so. A failure is the only
  assertive announcement.

The tests stream an answer token by token with fake timers and count what a
screen reader would be told.

## Agents and approvals

`AgentPlan` shows the steps an agent is following, with `aria-current="step"`
on the one it is on, so a person can step in before a wrong step rather than
after. `ToolCallCard` says what a tool call did in plain words and keeps the
raw input and output behind a native disclosure. Its accessible name includes
the status, so a list of calls can be skimmed with a screen reader.

`ApprovalCard` shows exactly what will change, field by field. Most screen
readers do not announce `<del>` and `<ins>`, so each value carries a hidden
"Removed:" or "Added:". Rejecting asks for a reason by default: the agent reads
it and plans again, while a bare "no" tends to get the same proposal back.

`Citation` is a real link to the source passage. It works without JavaScript,
opens in a new tab with Ctrl or Cmd, and moves focus to the source, since
following a same-page link does not do that in every browser.

## For coding agents

```sh
claude mcp add s-system -- npx -y -p github:KaykeSiquara/s-system s-system-mcp
```

Other MCP clients take the same command in their JSON config. The server runs
locally over stdio and has six read-only tools:

| Tool | Returns |
| --- | --- |
| `list_components` | Every component with a one-line summary. |
| `get_component` | Props, keyboard behaviour, the design decisions and the example code. |
| `get_tokens` | Semantic colours per theme and the scales, with their CSS variables. |
| `check_contrast` | The WCAG ratio for two tokens or colours. Tokens are checked in both themes. |
| `get_guidelines` | Setup, tokens, the AI state contract, streaming, agent UI and accessibility. |
| `lint_code` | Findings on the code the agent wrote, each with a line and a fix. |

The lint catches what agents write from habit: hex colours (it names the
nearest semantic token), Tailwind palette classes, `z-index: 9999`, native
controls where a component exists, `onClick` on a `div`, images without `alt`,
`outline: none`, `aria-live` on streamed text and positive `tabIndex`. It reads
source text rather than a syntax tree, so it works on TSX, JSX, HTML and CSS
with no compiler, at the cost of missing patterns built across variables.

### Does it change what agents write?

Four agents wrote the same two screens, two without the server and two with it
([`experiment/`](experiment)). Without it, both screens imported components
that don't exist and neither rendered. The chat also put the streamed answer
in an `aria-live` region, which hands a screen reader 152 changes for one
answer. With the server, both screens compiled, passed axe and the lint, used
the AI components, and the chat made 6 announcements: the start, each sentence
and the end. One run per screen, so it shows the kind of difference, not its
size. The experiment also caught a lint gap, now fixed: it read only lowercase
tags and missed `aria-live` on a component.

## Figma library

[`figma-library/s-system.fig`](figma-library/s-system.fig) holds the
components as Figma components: Button (four variants, three sizes), Field,
Select, Checkbox, Badge, Alert, Tabs, Table, Dialog and Toast, then the AI
components (StreamingResponse in four states, ConfidenceIndicator, Citation,
ToolCallCard, AgentPlan and ApprovalCard). Every colour is bound to a variable
of the S-System collection, which has Light and Dark modes, so switching a
frame's mode shows the dark theme; a third page shows both side by side. The
file is generated from the tokens by [`figma-library/build.py`](figma-library/build.py),
and FigCraft's accessibility check passes all 291 layers in both modes. The
`.fig` comes from FigCraft's exporter, which FigCraft calls experimental: it
reopens with nothing lost, but it has not yet been opened in Figma itself. The
text is set in IBM Plex Sans, which Figma has built in.

![The AI components in Figma, light and dark](figma-library/preview-light-and-dark.png)

## Figma plugin

`figma-plugin/` runs the same contrast check inside Figma, on Figma Variables.
Pick a variable collection and it checks every pair in every mode, following
aliases across collections. An alias into another collection is read in that
collection's mode of the same name, so an app collection's Dark mode is
checked against the base collection's Dark colours, as a dark theme shows
them; a collection with no mode of that name uses its default. Text with transparency is blended over its
background before it is measured, and a translucent background is skipped
with the reason, because its contrast depends on what sits behind it. The
pairs default to S-System's own list and can be edited as JSON. A second
button creates S-System's colours as a collection with Light and Dark modes,
which is the starting point for a Figma library that matches the code. On a
Figma plan that allows one mode per collection (the free plan), it makes two
collections instead, S-System Light and S-System Dark, and says so.

```sh
npm run build:plugin
```

Then in Figma: Plugins → Development → Import plugin from manifest, and pick
`figma-plugin/manifest.json`. The plugin has no network access.

## How it is checked

- `npm run build` stops if any of the 30 documented colour pairs falls below
  WCAG 2.1 AA in either theme, if a colour is outside the sRGB gamut, or if the
  generated token files are out of date. A colour outside the gamut is clipped
  by the browser, so the colour that ships is not the one that was measured.
- Component tests use roles, accessible names and the keyboard, not class names.
  axe runs on every component and on every page of the docs, in both languages.
- `npm run mcp:smoke` starts the built MCP server as a child process and calls
  each tool over stdio, the way an agent's client does.

## Development

```sh
npm install
npm run dev          # docs site
npm test             # vitest
npm run build        # tokens check, contrast gate, typecheck, docs build
npm run build:lib    # the package: dist/lib and dist/types
npm run mcp:smoke    # build the MCP server and call every tool
npm run build:plugin # typecheck and build the Figma plugin
npm run tokens       # regenerate CSS, TS and the gate config from tokens/tokens.json
```

| Folder | What lives there |
| --- | --- |
| `tokens/` | `tokens.json` (the source) and `pairs.json` (the pairs the gate checks) |
| `src/` | Components, generated tokens and styles |
| `src/meta/` | Component metadata shared by the docs and the MCP server |
| `mcp/` | The MCP server, the lint and the guidelines |
| `docs/` | The docs site and its examples |
| `figma-plugin/` | The Figma plugin |
| `figma-library/` | The Figma library and the script that builds it |
| `experiment/` | The before/after experiment with coding agents |

## Built on

- [contrast-gate](https://github.com/KaykeSiquara/contrast-gate) for contrast
  and gamut checks, in the build, the docs and the MCP server.
- [react-keyboard-primitives](https://github.com/KaykeSiquara/react-keyboard-primitives)
  for the dialog's focus trap and the combobox.

## License

MIT
