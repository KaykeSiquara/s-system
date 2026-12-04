import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { contrastRatio, minimumFor, parseColor, type Level, type TextSize } from "@kaykesiquara/contrast-gate";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { AI_STATES } from "../src/ai/state";
import { componentMeta, type ComponentMeta } from "../src/meta";
import { themes, tokens } from "../src/tokens/tokens";
import { GUIDELINES, GUIDELINE_TOPICS } from "./guidelines";
import { lintCode, RULES, type RuleId } from "./lint";

export const SERVER_NAME = "s-system";
export const SERVER_VERSION = "0.1.0";

export interface ServerOptions {
  /** Folder with the docs example files. Found next to the package when omitted. */
  readonly examplesDir?: string;
}

type Lang = "en" | "pt";
type ThemeName = keyof typeof themes;
const THEMES = Object.keys(themes) as ThemeName[];
const SEMANTIC = Object.keys(themes.light);

const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });
const json = (value: unknown) => text(JSON.stringify(value, null, 2));
const fail = (message: string) => ({ ...text(message), isError: true });

export function createServer(options: ServerOptions = {}): McpServer {
  const examplesDir = options.examplesDir ?? findExamplesDir();
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      instructions:
        "S-System is a React design system for AI interfaces. Before writing UI with it, read get_guidelines (setup, tokens, then ai-states and streaming for model output). Look components up with list_components and get_component instead of guessing props. Colours are semantic tokens from get_tokens, never literals. Run lint_code on what you wrote and fix every error before handing it over.",
    },
  );

  server.registerTool(
    "list_components",
    {
      title: "List components",
      description:
        "Lists every S-System component with a one-line summary. Group 'ai' holds the components for model output and agents (streaming, citations, confidence, tool calls, plans, approvals); 'components' holds the base controls.",
      inputSchema: { group: z.enum(["ai", "components"]).optional().describe("Only this group.") },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ group }) =>
      json(
        componentMeta
          .filter((c) => !group || c.group === group)
          .map((c) => ({ name: c.name, group: c.group, summary: c.summary.en })),
      ),
  );

  server.registerTool(
    "get_component",
    {
      title: "Get component",
      description:
        "Full reference for one component: props with types and defaults, keyboard behaviour, the accessibility decisions behind it, and the source of its working examples. Read it before using a component for the first time.",
      inputSchema: {
        name: z.string().describe("Component name, e.g. StreamingResponse or Table. Case does not matter."),
        lang: z.enum(["en", "pt"]).default("en").describe("Language of the descriptions."),
        includeExamples: z.boolean().default(true).describe("Include the example source code."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name, lang, includeExamples }) => {
      const meta = findComponent(name);
      if (!meta) {
        return fail(`No component named "${name}". Known: ${componentMeta.map((c) => c.name).join(", ")}.`);
      }
      return json(describeComponent(meta, lang, includeExamples ? examplesDir : undefined));
    },
  );

  server.registerTool(
    "get_tokens",
    {
      title: "Get tokens",
      description:
        "Design tokens with their CSS custom properties. 'color' returns the semantic colours for each theme (the only colours app code should use); the other kinds return the scales for spacing, radius, type, control height, motion and stacking layers.",
      inputSchema: {
        kind: z
          .enum(["color", "space", "radius", "font", "control", "motion", "layer", "all"])
          .default("all")
          .describe("Which tokens."),
        theme: z.enum(["light", "dark"]).optional().describe("Only this theme's colours."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ kind, theme }) => {
      const result: Record<string, unknown> = {};
      if (kind === "color" || kind === "all") {
        result.color = SEMANTIC.map((name) => ({
          name,
          cssVar: `var(--ss-${name})`,
          ...Object.fromEntries(
            THEMES.filter((t) => !theme || t === theme).map((t) => [t, (themes[t] as Record<string, string>)[name]]),
          ),
        }));
      }
      for (const scale of ["space", "radius", "font", "control", "motion", "layer"] as const) {
        if (kind !== scale && kind !== "all") continue;
        result[scale] = flatten(tokens[scale], scale).map(([path, value]) => ({
          name: path,
          cssVar: `var(--ss-${path})`,
          value,
        }));
      }
      return json(result);
    },
  );

  server.registerTool(
    "check_contrast",
    {
      title: "Check contrast",
      description:
        "WCAG contrast ratio between a foreground and a background. Each side is a semantic token (text, --ss-text or var(--ss-text)) or a colour (#hex, rgb(), oklch()). Tokens are checked in both themes, because a pair that passes in light can fail in dark.",
      inputSchema: {
        foreground: z.string().describe("Text or icon colour: a token name or a colour."),
        background: z.string().describe("Background colour: a token name or a colour."),
        size: z
          .enum(["body", "large", "nonText"])
          .default("body")
          .describe("body text needs 4.5:1, large text (24px, or 18.66px bold) 3:1, UI shapes and focus rings 3:1."),
        level: z.enum(["AA", "AAA"]).default("AA"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ foreground, background, size, level }) => {
      const minimum = minimumFor({ size: size as TextSize, level: level as Level });
      const usesToken = isToken(foreground) || isToken(background);
      const results = [];
      for (const theme of usesToken ? THEMES : [undefined]) {
        const fg = resolveColor(foreground, theme);
        const bg = resolveColor(background, theme);
        if ("error" in fg) return fail(fg.error);
        if ("error" in bg) return fail(bg.error);
        const ratio = contrastRatio(fg.value, bg.value);
        results.push({
          ...(theme ? { theme } : {}),
          foreground: fg.value,
          background: bg.value,
          ratio: Math.round(ratio * 100) / 100,
          minimum,
          passes: ratio >= minimum,
        });
      }
      return json({ passes: results.every((r) => r.passes), results });
    },
  );

  server.registerTool(
    "get_guidelines",
    {
      title: "Get guidelines",
      description:
        "Rules for building with S-System, each with its reason: setup, tokens, ai-states (the eight-state contract for model responses), streaming (accessible model output), agents (plans, tool calls, approvals, citations) and accessibility.",
      inputSchema: { topic: z.enum([...GUIDELINE_TOPICS, "all"]).default("all") },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ topic }) =>
      text(topic === "all" ? GUIDELINE_TOPICS.map((t) => GUIDELINES[t]).join("\n\n") : GUIDELINES[topic]),
  );

  server.registerTool(
    "lint_code",
    {
      title: "Lint code",
      description: `Checks UI code (tsx, jsx, html, css) against S-System's rules and returns each finding with line, column and a fix. Run it on everything you write before handing it over, and fix every error. Rules: ${Object.entries(
        RULES,
      )
        .map(([id, r]) => `${id} (${r.severity})`)
        .join(", ")}. It reads text, not an AST, so it can miss patterns built across variables.`,
      inputSchema: {
        code: z.string().describe("The source to check."),
        disable: z
          .array(z.enum(Object.keys(RULES) as [RuleId, ...RuleId[]]))
          .default([])
          .describe("Rules to skip, with a reason in your reply."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ code, disable }) => {
      const result = lintCode(code, { disable });
      const summary =
        result.findings.length === 0
          ? "No findings."
          : `${result.errors} error(s), ${result.warnings} warning(s).`;
      return json({ summary, ...result });
    },
  );

  return server;
}

// ---------------------------------------------------------------------------

function findComponent(name: string): ComponentMeta | undefined {
  const key = name.trim().replace(/^<|\/?>$/g, "").toLowerCase();
  return componentMeta.find((c) => c.name.toLowerCase() === key || c.slug === key);
}

function describeComponent(meta: ComponentMeta, lang: Lang, examplesDir: string | undefined) {
  return {
    name: meta.name,
    group: meta.group,
    import: `import { ${meta.name} } from "@kaykesiquara/s-system";`,
    summary: meta.summary[lang],
    props: meta.props.map((p) => ({
      name: p.name,
      type: p.type,
      ...(p.default ? { default: p.default } : {}),
      description: p.description[lang],
    })),
    ...(meta.keyboard ? { keyboard: meta.keyboard.map((k) => ({ keys: k.keys.join(" "), action: k.action[lang] })) } : {}),
    decisions: meta.decisions.map((d) => ({ title: d.title[lang], body: d.body[lang] })),
    ...(meta.group === "ai" ? { states: AI_STATES } : {}),
    ...(examplesDir
      ? {
          examples: meta.examples.map((e) => ({
            title: e.title[lang],
            // The docs import from "../../src"; an app imports the package.
            code: readExample(examplesDir, e.file)?.replaceAll('"../../src"', '"@kaykesiquara/s-system"') ?? null,
          })),
        }
      : {}),
  };
}

function readExample(dir: string, file: string): string | undefined {
  const path = join(dir, `${file}.tsx`);
  return existsSync(path) ? readFileSync(path, "utf8").trim() : undefined;
}

/** Works from mcp/server.ts in the repo and from dist/mcp/server.js in the installed package. */
function findExamplesDir(): string | undefined {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const candidate of [join(here, "../docs/examples"), join(here, "../../docs/examples")]) {
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

function flatten(value: unknown, prefix: string): [string, string][] {
  if (typeof value !== "object" || value === null) return [[prefix, String(value)]];
  return Object.entries(value).flatMap(([key, child]) => flatten(child, `${prefix}-${key}`));
}

function isToken(input: string): boolean {
  return tokenName(input) !== undefined;
}

function tokenName(input: string): string | undefined {
  const name = input.trim().replace(/^var\(\s*/, "").replace(/\s*\)$/, "").replace(/^--ss-/, "");
  return SEMANTIC.includes(name) ? name : undefined;
}

function resolveColor(input: string, theme: ThemeName | undefined): { value: string } | { error: string } {
  const name = tokenName(input);
  if (name) return { value: (themes[theme ?? "light"] as Record<string, string>)[name] ?? "" };
  try {
    parseColor(input.trim());
    return { value: input.trim() };
  } catch {
    return {
      error: `"${input}" is neither a semantic token (${SEMANTIC.join(", ")}) nor a colour this tool reads (#hex, rgb(), oklch()).`,
    };
  }
}
