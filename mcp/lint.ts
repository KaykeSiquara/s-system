// A lint for code written against S-System, aimed at what coding agents get
// wrong: colours and layers typed by hand, native controls that skip the
// system's accessibility work, and streaming text put in a live region.
//
// It reads source text, not an AST, so it works the same on .tsx, .jsx, .vue,
// .html and .css and needs no compiler at run time. The cost is that it is a
// heuristic: it can miss a pattern built across variables, and each rule says
// so in its description.

import { oklabDistance, parseColor, type RGB } from "@kaykesiquara/contrast-gate";
import { themes, tokens } from "../src/tokens/tokens";

export type Severity = "error" | "warning";

export interface Finding {
  readonly rule: RuleId;
  readonly severity: Severity;
  readonly line: number;
  readonly column: number;
  /** The text that matched. */
  readonly match: string;
  readonly message: string;
  /** What to write instead, when there is one answer. */
  readonly fix?: string;
}

export const RULES = {
  "no-raw-color": {
    severity: "error",
    description:
      "Colour literals (hex, rgb, hsl, oklch, oklab) instead of a semantic token. Tokens carry both themes and are contrast-checked; a literal is neither.",
  },
  "no-palette-class": {
    severity: "error",
    description: "Tailwind palette classes such as bg-blue-500, which bypass the tokens the same way a literal does.",
  },
  "no-raw-z-index": {
    severity: "warning",
    description: "Numeric z-index above 1. Stacking order is a token scale (--ss-layer-*) so menus, dialogs and toasts agree.",
  },
  "prefer-ss-component": {
    severity: "warning",
    description: "Native button, select, dialog, table or checkbox where S-System has a component with the accessibility work done.",
  },
  "no-click-on-static": {
    severity: "error",
    description: "onClick on a div or span. It cannot be reached with the keyboard and is not announced as a control.",
  },
  "img-alt": {
    severity: "error",
    description: "An img without an alt attribute. Decorative images take alt=\"\".",
  },
  "no-outline-none": {
    severity: "error",
    description: "Removing the focus outline. S-System draws focus with --ss-focus; take it away and keyboard users lose their place.",
  },
  "no-live-stream": {
    severity: "warning",
    description: "aria-live in code that streams model output. A live region on text that changes per token is read in fragments or not at all.",
  },
  "no-positive-tabindex": {
    severity: "error",
    description: "tabIndex above 0, which reorders the page's tab sequence away from its visual order.",
  },
} as const satisfies Record<string, { severity: Severity; description: string }>;

export type RuleId = keyof typeof RULES;

export interface LintOptions {
  /** Rules to skip. */
  readonly disable?: readonly RuleId[];
}

export interface LintResult {
  readonly findings: readonly Finding[];
  readonly errors: number;
  readonly warnings: number;
}

export function lintCode(code: string, options: LintOptions = {}): LintResult {
  const source = blankComments(code);
  const lines = lineStarts(code);
  const disabled = new Set(options.disable ?? []);
  const findings: Finding[] = [];

  const report = (rule: RuleId, index: number, match: string, message: string, fix?: string) => {
    if (disabled.has(rule)) return;
    const { line, column } = position(lines, index);
    findings.push({ rule, severity: RULES[rule].severity, line, column, match, message, ...(fix ? { fix } : {}) });
  };

  for (const m of source.matchAll(COLOR)) {
    const literal = m[0];
    const index = m.index;
    if (literal.startsWith("#") && isNotAColor(source, index, literal)) continue;
    const nearest = nearestToken(literal);
    report(
      "no-raw-color",
      index,
      literal,
      nearest
        ? `Colour literal ${literal}. In the light theme the nearest semantic token is ${nearest.name} (OKLab distance ${nearest.distance.toFixed(3)}); check it has the same role.`
        : `Colour literal ${literal}. Use a semantic token such as var(--ss-text) or var(--ss-accent).`,
      nearest ? `var(--ss-${nearest.name})` : undefined,
    );
  }

  for (const m of source.matchAll(PALETTE_CLASS)) {
    const utility = m[1] ?? "bg";
    report(
      "no-palette-class",
      m.index,
      m[0],
      `Palette class ${m[0]}. Use a token through an arbitrary value, e.g. ${utility}-[var(--ss-accent)], or an S-System component.`,
    );
  }

  for (const m of source.matchAll(Z_INDEX)) {
    const value = Number(m[1] ?? m[2] ?? m[3]);
    if (!Number.isFinite(value) || Math.abs(value) <= 1) continue;
    const layer = nearestLayer(value);
    report(
      "no-raw-z-index",
      m.index,
      m[0],
      `z-index ${value}. Use the layer scale: ${LAYER_LIST}.`,
      `var(--ss-layer-${layer})`,
    );
  }

  const streams = STREAM_HINT.test(source);
  for (const tag of jsxTags(source)) {
    const name = tag.name;
    const attrs = tag.attrs;
    if (name === "img" && !/(^|\s)alt\s*=/.test(attrs) && !/\{\s*\.\.\./.test(attrs)) {
      report("img-alt", tag.index, `<img`, "img without alt. Describe the image, or use alt=\"\" if it is decorative.");
    }
    if ((name === "div" || name === "span") && /(^|\s)onclick\s*=/i.test(attrs)) {
      report(
        "no-click-on-static",
        tag.index,
        `<${name} onClick`,
        `onClick on a ${name}. Use <Button> (or <Button variant="ghost">) so it gets focus, Enter and Space, and a role.`,
        "<Button>",
      );
    }
    const component = NATIVE_TO_COMPONENT[name];
    if (component && (name !== "input" || /type\s*=\s*["'{]?\s*["']?checkbox/.test(attrs))) {
      report(
        "prefer-ss-component",
        tag.index,
        `<${name}`,
        `Native <${name}>. ${component.why} Import { ${component.name} } from "@kaykesiquara/s-system".`,
        `<${component.name}>`,
      );
    }
    if (streams && /(^|\s)aria-live\s*=/.test(attrs)) {
      report(
        "no-live-stream",
        tag.index,
        `<${name} aria-live`,
        "aria-live in streaming code. Use <StreamingResponse>, which keeps the text out of the live region and announces whole sentences.",
        "<StreamingResponse>",
      );
    }
    const tab = /(^|\s)tab[iI]ndex\s*=\s*(?:\{\s*|["'])(\d+)/.exec(attrs);
    if (tab && Number(tab[2]) > 0) {
      report("no-positive-tabindex", tag.index, `tabIndex=${tab[2]}`, `tabIndex ${tab[2]}. Use 0 to add an element to the tab order, -1 to focus it from code.`, "tabIndex={0}");
    }
  }

  for (const m of source.matchAll(OUTLINE_NONE)) {
    report(
      "no-outline-none",
      m.index,
      m[0],
      "Focus outline removed. Keep the S-System focus ring, or replace it with an equally visible one using var(--ss-focus).",
    );
  }

  findings.sort((a, b) => a.line - b.line || a.column - b.column);
  return {
    findings,
    errors: findings.filter((f) => f.severity === "error").length,
    warnings: findings.filter((f) => f.severity === "warning").length,
  };
}

// ---------------------------------------------------------------------------
// Patterns

const COLOR =
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\([^()]*\)/g;

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PALETTE_CLASS = new RegExp(
  `(?<![\\w-])(?:[a-z]+:)*(bg|text|border(?:-[trblxy])?|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|accent|caret|decoration|shadow)-(?:(?:${PALETTE})-\\d{2,3}|white|black)(?:\\/\\d+)?(?![\\w-])`,
  "g",
);

const Z_INDEX = /z-index\s*:\s*(-?\d+)|zIndex\s*:\s*["']?(-?\d+)|(?<![\w-])-?z-(?:\[)?(\d+)\]?(?![\w-])/g;

const OUTLINE_NONE =
  /outline\s*:\s*(?:none|0)(?![\w.])|outline\s*:\s*["'](?:none|0)["']|(?<![\w-])(?:[a-z-]+:)*outline-none(?![\w-])|outlineStyle\s*:\s*["']none["']/g;

const STREAM_HINT = /\b(stream(ing)?|delta|onToken|chunk|getReader|EventSource|text_delta)\b/i;

const NATIVE_TO_COMPONENT: Record<string, { name: string; why: string }> = {
  button: { name: "Button", why: "Button handles loading with aria-busy and ignores clicks while busy." },
  select: { name: "Select", why: "Select wires its label, hint and error through Field." },
  dialog: { name: "Dialog", why: "Dialog traps focus, restores it on close and focuses a safe default action." },
  table: { name: "Table", why: "Table has a required caption, sort state with aria-sort and a card layout on narrow screens." },
  input: { name: "Checkbox", why: "Checkbox keeps its label and description linked." },
};

// ---------------------------------------------------------------------------
// Helpers

/** Replaces comments with spaces so positions still line up with the original text. */
function blankComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\/|(?<![:"'\w])\/\/[^\n]*|<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));
}

function lineStarts(code: string): number[] {
  const starts = [0];
  for (let i = 0; i < code.length; i++) if (code[i] === "\n") starts.push(i + 1);
  return starts;
}

function position(starts: readonly number[], index: number) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if ((starts[mid] ?? 0) <= index) lo = mid;
    else hi = mid - 1;
  }
  return { line: lo + 1, column: index - (starts[lo] ?? 0) + 1 };
}

/** `#fff` in a URL fragment, an id selector or an HTML entity is not a colour. */
function isNotAColor(source: string, index: number, literal: string): boolean {
  const before = source.slice(Math.max(0, index - 1), index);
  if (before === "&" || /[\w/]/.test(before)) return true;
  // A same-page link or an id reference: href="#add", to="#bad".
  if (/\b(?:href|to|id|htmlFor|for|aria-[a-z]+)\s*=\s*\{?\s*["'`]$/.test(source.slice(Math.max(0, index - 24), index))) return true;
  // A CSS id selector: `#abc {` or `#abc,` at the start of a rule.
  const after = source.slice(index + literal.length).match(/^\s*([{,])/);
  return Boolean(after && /(^|[\n}])\s*$/.test(source.slice(0, index)));
}

interface JsxTag {
  readonly name: string;
  readonly attrs: string;
  readonly index: number;
}

/**
 * Opening tags with their attribute text, skipping braces and strings inside.
 * Components count too: <Card aria-live="polite"> puts streamed text in a live
 * region as surely as a <div> does.
 */
function* jsxTags(source: string): Generator<JsxTag> {
  const open = /<([A-Za-z][A-Za-z0-9.-]*)(?=[\s/>])/g;
  for (const m of source.matchAll(open)) {
    const start = m.index + m[0].length;
    let depth = 0;
    let quote: string | null = null;
    let i = start;
    for (; i < source.length; i++) {
      const ch = source[i];
      if (quote) {
        if (ch === quote && source[i - 1] !== "\\") quote = null;
      } else if (ch === '"' || ch === "'" || ch === "`") quote = ch;
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      else if (ch === ">" && depth === 0) break;
    }
    yield { name: m[1] ?? "", attrs: source.slice(start, i), index: m.index };
  }
}

interface Nearest {
  readonly name: string;
  readonly distance: number;
}

function nearestToken(literal: string): Nearest | undefined {
  const rgb = toRgb(literal);
  if (!rgb) return undefined;
  // Code without a theme is written against the light one, so a dark grey used
  // as text maps to "text" there, not to the dark theme's border.
  let best: Nearest | undefined;
  for (const [name, value] of Object.entries(themes.light)) {
    const distance = oklabDistance(rgb, value);
    if (!best || distance < best.distance) best = { name, distance };
  }
  return best;
}

function toRgb(literal: string): RGB | undefined {
  const hsl = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i.exec(literal);
  if (hsl) return hslToRgb(Number(hsl[1]), Number(hsl[2]) / 100, Number(hsl[3]) / 100);
  const hex = /^#([0-9a-f]{3,8})$/i.exec(literal);
  if (hex?.[1] && (hex[1].length === 4 || hex[1].length === 8)) {
    // Drop the alpha channel; parseColor reads #rgb and #rrggbb.
    const digits = hex[1];
    return safeParse(`#${digits.length === 4 ? digits.slice(0, 3) : digits.slice(0, 6)}`);
  }
  return safeParse(literal);
}

function safeParse(value: string): RGB | undefined {
  try {
    return parseColor(value);
  } catch {
    return undefined;
  }
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

const LAYERS = Object.entries(tokens.layer).map(([name, value]) => ({ name, value: Number(value) }));
const LAYER_LIST = LAYERS.map((l) => `--ss-layer-${l.name} (${l.value})`).join(", ");

function nearestLayer(value: number): string {
  let best = LAYERS[0];
  for (const layer of LAYERS) if (best && Math.abs(layer.value - value) < Math.abs(best.value - value)) best = layer;
  return best?.name ?? "menu";
}
