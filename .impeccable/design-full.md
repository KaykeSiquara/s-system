---
name: S-System
description: A React design system for products where a model writes, decides or acts.
colors:
  action-blue: "oklch(0.490 0.165 262)"
  action-blue-deep: "oklch(0.270 0.080 262)"
  action-blue-wash: "oklch(0.935 0.028 255)"
  focus-blue: "oklch(0.560 0.170 260)"
  model-violet: "oklch(0.500 0.160 300)"
  model-violet-wash: "oklch(0.940 0.030 300)"
  success-green: "oklch(0.480 0.110 155)"
  warning-amber: "oklch(0.500 0.105 65)"
  danger-red: "oklch(0.520 0.175 27)"
  cool-white: "oklch(0.995 0.002 250)"
  cool-paper: "oklch(0.975 0.004 250)"
  cool-sunken: "oklch(0.945 0.006 250)"
  hairline: "oklch(0.895 0.008 250)"
  slate-strong: "oklch(0.540 0.016 250)"
  slate-muted: "oklch(0.440 0.018 250)"
  graphite: "oklch(0.180 0.014 250)"
  night: "oklch(0.145 0.012 250)"
typography:
  headline:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "1.375rem"
    fontWeight: 700
  body:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  sm: "0.25rem"
  md: "0.5rem"
  lg: "0.75rem"
  full: "999px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
  "7": "3rem"
components:
  button-primary:
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.cool-white}"
    rounded: "{rounded.md}"
    height: "2.5rem"
  button-primary-hover:
    backgroundColor: "{colors.action-blue-deep}"
  button-secondary:
    backgroundColor: "{colors.cool-white}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.md}"
    height: "2.5rem"
  ai-badge:
    backgroundColor: "{colors.model-violet-wash}"
    textColor: "{colors.model-violet}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.cool-white}"
    rounded: "{rounded.lg}"
  nav-item-active:
    backgroundColor: "{colors.action-blue-wash}"
    textColor: "{colors.action-blue}"
    rounded: "{rounded.sm}"
---

# Design System: S-System

The source of truth is `tokens/tokens.json` (W3C DTCG, OKLCH), built into CSS
variables in `src/styles/tokens.css`. This file describes the light theme in
the frontmatter; the dark theme maps the same roles to other steps (see Colors).

## Overview

**Creative North Star: "The Lab Notebook" (O Caderno de Laboratório)**

Precise and annotated: every state a model response can be in has its own
entry, its own announcement and its own test, the way a lab notebook records
each run. The look is cool and quiet so the content of the AI's work stands
out; blue means "you can act", violet means "the model did this", and status
colours mean exactly their status.

**Key Characteristics:**
- Cool neutrals on hue 250, one action blue, violet reserved for AI.
- IBM Plex Sans for reading; JetBrains Mono for headings in the docs and for code.
- Contrast gated at WCAG 2.2 AA in both themes at build time.
- Meaning never rides on colour alone: words and symbols carry every state.

## Colors

### Primary
- **Action Blue** (oklch(0.490 0.165 262)): primary buttons, links, the selected item. Dark theme: oklch(0.780 0.110 255).
- **Deep Blue** (oklch(0.270 0.080 262)): primary hover.
- **Blue Wash** (oklch(0.935 0.028 255)): subtle selected surfaces.
- **Focus Blue** (oklch(0.560 0.170 260)): focus rings.

### Secondary
- **Model Violet** (oklch(0.500 0.160 300)) and **Violet Wash**: anything the model produced or is doing (AI badge, streaming marker, the docs' brand mark).

### Tertiary
- **Success Green**, **Warning Amber**, **Danger Red** (600 steps in light, 300 steps in dark): status only.

### Neutral
- **Cool Paper** (neutral 50): page background. **Cool White** (neutral 0): surfaces. **Cool Sunken** (neutral 100): code blocks, wells.
- **Hairline** (neutral 200) and **Slate Strong** (neutral 500): borders.
- **Graphite** (neutral 900) and **Slate Muted** (neutral 600): text.
- Dark theme: **Night** (neutral 950) background, neutral 900 surfaces, neutral 50 text.

### Named Rules
**The Violet Means Model Rule.** Violet is used only for things the model produced or is doing; it never decorates.
**The Gate Rule.** Every documented text/background pair passes AA in both themes, or the build fails.

## Typography

**Display Font:** JetBrains Mono (docs headings and brand)
**Body Font:** IBM Plex Sans
**Label/Mono Font:** JetBrains Mono for code

**Character:** a technical notebook: mono headings name components the way they are written in code; Plex Sans keeps long reading easy.

### Hierarchy
- **Headline** (700, 1.75rem, 1.2): page titles in the docs (component names).
- **Title** (700, 1.375rem): section headings.
- **Body** (400, 1rem, 1.6): prose and component text; the lead is 1.125rem.
- **Label** (700, 0.75rem, 0.06em, uppercase): nav group titles and "On this page".

## Layout

Spacing on a 0.25rem base (0.25, 0.5, 0.75, 1, 1.5, 2, 3rem). Docs: a sticky 3.75rem header; from 52rem a 15rem sticky nav beside the page; from 80rem a third 13rem column listing the page's sections. Below 52rem the header is one row (brand, language, theme icon, Menu) and the nav opens as a sheet over the content. Content sections cap at 56rem.

## Elevation & Depth

Flat with tonal layering and 1px borders. Shadows belong to floating layers only (menus, dialogs, toasts, the docs' phone menu sheet), with offset and blur.

## Shapes

Modest corners: 0.25rem on small items, 0.5rem on controls, 0.75rem on cards and example frames, full pills on badges. No one-sided accent stripes.

## Components

### Buttons
- **Shape:** 0.5rem; heights 2rem / 2.5rem / 3rem (sm / md / lg).
- **Primary:** Action Blue fill, white text. **Secondary:** surface with a strong border. **Ghost:** text only.
- **States:** hover deepens the fill; focus shows a 2px Focus Blue ring with 2px offset; disabled lowers contrast and keeps the label.

### AI components
`StreamingResponse`, `ConfidenceIndicator`, `Citation`/`SourceList`, `ToolCallCard`, `AgentPlan`, `ApprovalCard`: each has a design and an announcement for every state of the AI contract (idle, streaming, tool-running, awaiting-approval, done, refused, error, cancelled).

### Navigation (docs)
Group titles in small uppercase labels; items as 0.25rem-rounded rows; the current page in Blue Wash with Action Blue text and bold weight.

## Do's and Don'ts

### Do:
- **Do** take every colour from a token; the lint fails on fixed colours.
- **Do** pair every state colour with a word or symbol.
- **Do** announce streamed text by sentence, never by token.

### Don't:
- **Don't** use violet for anything the model did not produce.
- **Don't** add a colour pair without adding it to `tokens/pairs.json` and the gate.
- **Don't** mark the active nav item with a side stripe.
