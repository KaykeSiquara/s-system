// The plugin's logic, kept apart from the Figma API so it runs and is tested in
// Node. code.ts takes a snapshot of the file's variables and hands it here.

import { checkPairs, parseColor, type Level, type PairResult, type PairSpec } from "@kaykesiquara/contrast-gate";

export interface Rgba {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a?: number;
}

export interface Alias {
  readonly alias: string;
}

export type VariableValue = Rgba | Alias;

export interface VariableSnapshot {
  readonly id: string;
  readonly name: string;
  readonly collectionId: string;
  readonly valuesByMode: Readonly<Record<string, VariableValue>>;
}

export interface CollectionSnapshot {
  readonly id: string;
  readonly name: string;
  readonly defaultModeId: string;
  readonly modes: readonly { readonly modeId: string; readonly name: string }[];
}

export interface Snapshot {
  readonly collections: readonly CollectionSnapshot[];
  /** Every colour variable the collection's variables can reach, aliases included. */
  readonly variables: readonly VariableSnapshot[];
}

export interface ModeReport {
  readonly mode: string;
  readonly results: readonly PairResult[];
  /** Pairs left out, with the reason. */
  readonly skipped: readonly { readonly pair: string; readonly reason: string }[];
}

export interface Report {
  readonly collection: string;
  readonly level: Level;
  readonly modes: readonly ModeReport[];
  readonly checked: number;
  readonly failed: number;
  readonly skipped: number;
}

/**
 * Matches a Figma variable to a token name in the pairs: "color/text-muted",
 * "Text muted", "ss-text-muted" and "--ss-text-muted" all become "text-muted".
 */
export function tokenKey(name: string): string {
  const last = name.split("/").pop() ?? name;
  return last
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/^-*ss-/, "");
}

const isAlias = (value: VariableValue): value is Alias => "alias" in value;

/**
 * Follows aliases to a colour. An alias into another collection uses that
 * collection's mode of the same name ("Dark" in both, as a dark theme sets
 * them), or its default mode when it has no mode of that name.
 */
export function resolveColor(snapshot: Snapshot, variableId: string, modeId: string, seen = new Set<string>()): Rgba | undefined {
  if (seen.has(variableId)) return undefined;
  seen.add(variableId);
  const variable = snapshot.variables.find((v) => v.id === variableId);
  if (!variable) return undefined;
  const value = variable.valuesByMode[modeId] ?? variable.valuesByMode[defaultMode(snapshot, variable.collectionId) ?? ""];
  if (!value) return undefined;
  if (!isAlias(value)) return value;
  const target = snapshot.variables.find((v) => v.id === value.alias);
  if (!target) return undefined;
  const nextMode = target.collectionId === variable.collectionId ? modeId : sameNamedMode(snapshot, variable.collectionId, modeId, target.collectionId);
  return resolveColor(snapshot, target.id, nextMode, seen);
}

/** The mode of another collection with the same name as `modeId`, else that collection's default mode. */
function sameNamedMode(snapshot: Snapshot, fromCollectionId: string, modeId: string, toCollectionId: string): string {
  const name = snapshot.collections.find((c) => c.id === fromCollectionId)?.modes.find((m) => m.modeId === modeId)?.name;
  const target = snapshot.collections.find((c) => c.id === toCollectionId);
  const match = name ? target?.modes.find((m) => m.name.trim().toLowerCase() === name.trim().toLowerCase()) : undefined;
  return match?.modeId ?? target?.defaultModeId ?? modeId;
}

function defaultMode(snapshot: Snapshot, collectionId: string): string | undefined {
  return snapshot.collections.find((c) => c.id === collectionId)?.defaultModeId;
}

export function toHex({ r, g, b }: Rgba): string {
  const channel = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

/** A translucent foreground is seen blended over its background. */
export function composite(fg: Rgba, bg: Rgba): Rgba {
  const a = fg.a ?? 1;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}

export function checkCollection(snapshot: Snapshot, collectionId: string, pairs: readonly PairSpec[], level: Level = "AA"): Report {
  const collection = snapshot.collections.find((c) => c.id === collectionId);
  if (!collection) throw new Error(`No variable collection with id ${collectionId}.`);

  // Later variables with the same key do not replace earlier ones; the first match wins.
  const byKey = new Map<string, VariableSnapshot>();
  for (const v of snapshot.variables) {
    if (v.collectionId !== collectionId) continue;
    const key = tokenKey(v.name);
    if (!byKey.has(key)) byKey.set(key, v);
  }

  const modes = collection.modes.map(({ modeId, name }): ModeReport => {
    const skipped: { pair: string; reason: string }[] = [];
    const tokens: Record<string, string> = {};
    const runnable: PairSpec[] = [];
    const originals: PairSpec[] = [];
    for (const pair of pairs) {
      const label = pair.name ?? `${pair.fg} / ${pair.bg}`;
      const fgColor = colourFor(snapshot, byKey, pair.fg, modeId);
      const bgColor = colourFor(snapshot, byKey, pair.bg, modeId);
      if (!fgColor || !bgColor) {
        const missing = [!fgColor ? pair.fg : null, !bgColor ? pair.bg : null].filter(Boolean).join(" and ");
        skipped.push({ pair: label, reason: `No colour variable for ${missing}.` });
        continue;
      }
      if ((bgColor.a ?? 1) < 1) {
        skipped.push({ pair: label, reason: `${pair.bg} is translucent; its contrast depends on what is behind it.` });
        continue;
      }
      // Each pair gets its own keys, because the same foreground blends differently over each background.
      const fgKey = `${label}::fg`;
      const bgKey = `${label}::bg`;
      tokens[fgKey] = toHex(composite(fgColor, bgColor));
      tokens[bgKey] = toHex(bgColor);
      runnable.push({ ...pair, name: label, fg: fgKey, bg: bgKey });
      originals.push(pair);
    }
    // checkPairs keeps the order of its input; put the token names back for the report.
    const results = checkPairs(runnable, { tokens, level, theme: name }).map((r, i) => ({
      ...r,
      fg: originals[i]?.fg ?? r.fg,
      bg: originals[i]?.bg ?? r.bg,
    }));
    return { mode: name, results, skipped };
  });

  const all = modes.flatMap((m) => m.results);
  return {
    collection: collection.name,
    level,
    modes,
    checked: all.length,
    failed: all.filter((r) => !r.pass).length,
    skipped: modes.reduce((n, m) => n + m.skipped.length, 0),
  };
}

function colourFor(snapshot: Snapshot, byKey: Map<string, VariableSnapshot>, token: string, modeId: string): Rgba | undefined {
  const variable = byKey.get(tokenKey(token));
  if (variable) return resolveColor(snapshot, variable.id, modeId);
  // A literal colour in the pairs file, such as "#ffffff".
  try {
    const [r, g, b] = parseColor(token);
    return { r: r / 255, g: g / 255, b: b / 255, a: 1 };
  } catch {
    return undefined;
  }
}

/** Parses a pairs file: an array of { name?, fg, bg, size?, min? }. Throws with a readable message. */
export function parsePairs(json: string): PairSpec[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch (error) {
    throw new Error(`The pairs are not valid JSON: ${(error as Error).message}`);
  }
  if (!Array.isArray(data) || data.length === 0) throw new Error("The pairs must be a non-empty JSON array.");
  return data.map((item, i) => {
    const p = item as Record<string, unknown>;
    if (typeof p.fg !== "string" || typeof p.bg !== "string") throw new Error(`Pair ${i + 1} needs "fg" and "bg" as strings.`);
    if (p.size !== undefined && p.size !== "body" && p.size !== "large" && p.size !== "nonText") {
      throw new Error(`Pair ${i + 1} has size "${String(p.size)}"; use body, large or nonText.`);
    }
    return {
      fg: p.fg,
      bg: p.bg,
      ...(typeof p.name === "string" ? { name: p.name } : {}),
      ...(p.size ? { size: p.size as "body" | "large" | "nonText" } : {}),
      ...(typeof p.min === "number" ? { min: p.min } : {}),
    };
  });
}

/** S-System's semantic colours as Figma RGB, for the "create variables" action. */
export function systemColours(themes: Readonly<Record<string, Readonly<Record<string, string>>>>) {
  return Object.keys(themes.light ?? {}).map((name) => ({
    name: `color/${name}`,
    values: Object.fromEntries(
      Object.entries(themes).map(([theme, colours]) => {
        const [r, g, b] = parseColor(colours[name] ?? "#000");
        return [theme, { r: r / 255, g: g / 255, b: b / 255 }];
      }),
    ) as Record<string, Rgba>,
  }));
}
