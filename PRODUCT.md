# Product

<!-- impeccable:product-schema 1 -->

> Written from the repository (README, code, tests) without an interview.
> Lines marked *(inferred)* are reasonable readings of the code, not facts the
> owner confirmed.

## Platform

web

## Users

Front-end engineers and designers building products where a model writes,
decides or acts, and the coding agents that write UI for them (through the MCP
server and the lint). The docs site's readers are those people, plus reviewers
of the author's portfolio *(inferred)*.

## Product Purpose

A React design system that ships, next to the usual controls, the parts AI
products keep rebuilding: streaming text, citations, confidence, tool calls,
agent plans and approvals, each with a design, an announcement and a test for
every state of a model response.

## Positioning

A state contract for AI (idle, streaming, tool-running, awaiting-approval,
done, refused, error, cancelled) and accessible streaming that announces by
sentence, not by token. Plus an MCP server so a coding agent looks the system
up before writing UI, and a Figma plugin that runs the same contrast gate.

## Operating Context

- Installed from GitHub (`github:KaykeSiquara/s-system`), not npm yet.
- Used by S-BuyPilot and Lumos.
- Docs: a Vite single-page site with hash routes, in English and Brazilian
  Portuguese, light and dark, live examples for every component.

## Capabilities and Constraints

- Tokens in OKLCH, W3C DTCG format, built to CSS variables and TypeScript.
- Contrast gate (`contrast-gate`) fails the build below WCAG 2.2 AA.
- Six AI components and eight base components; examples use English labels
  and every component takes a `labels` prop.

## Evidence on Hand

- Tests for every component state, the announcement-count test for streaming,
  the MCP smoke test, the contrast gate. No adoption numbers; do not invent
  them.

## Product Principles

1. Every AI state has a design, an announcement and a test.
2. Screen-reader users hear sentences, not tokens.
3. Meaning never rides on colour alone.
4. Agents and people read the same source of truth.

## Accessibility & Inclusion

WCAG 2.2 AA in both themes, enforced by the contrast gate and axe on every
docs page.
