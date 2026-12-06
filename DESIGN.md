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
  accent:
    fontFamily: "Instrument Serif, ui-serif, Georgia, serif"
    fontStyle: italic
    fontWeight: 400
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

<!-- impeccable:design-map -->
Name: S-System
Colors: primary: action-blue oklch(0.490 0.165 262); secondary: model-violet oklch(0.500 0.160 300); neutral: cool-paper oklch(0.975 0.004 250)
Fonts: JetBrains Mono (headline, title); IBM Plex Sans (body, label); Instrument Serif italic (accent: one phrase of a landing heading)
Spacing: 1 0.25rem, 2 0.5rem, 3 0.75rem, 4 1rem, 5 1.5rem, 6 2rem, 7 3rem
Radius: sm 0.25rem, md 0.5rem, lg 0.75rem, full 999px
North Star: "The Lab Notebook" (O Caderno de Laboratório)
Rules:
- The Violet Means Model Rule. Violet is used only for things the model produced or is doing; it never decorates.
- The Gate Rule. Every documented text/background pair passes AA in both themes, or the build fails.
Don't:
- Don't use violet for anything the model did not produce.
- Don't add a colour pair without adding it to `tokens/pairs.json` and the gate.
- Don't mark the active nav item with a side stripe.
Do:
- Do take every colour from a token; the lint fails on fixed colours.
- Do pair every state colour with a word or symbol.
- Do announce streamed text by sentence, never by token.
Map: tokens/tokens.json
Map: src/styles/tokens.css
Map: tokens/pairs.json
Full: .impeccable/design-full.md (read a section when you need its detail)
