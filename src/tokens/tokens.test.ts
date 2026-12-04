import { checkPairs, isInGamut, parseOklch, type PairSpec } from "@kaykesiquara/contrast-gate";
import { describe, expect, it } from "vitest";
import pairs from "../../tokens/pairs.json";
import { themes, tokens } from "./tokens";

const paletteColours = Object.entries(tokens.color).flatMap(([hue, steps]) =>
  Object.entries(steps).map(([step, value]) => [`${hue}.${step}`, value] as const),
);

describe("palette", () => {
  it.each(paletteColours)("%s is inside the sRGB gamut", (_name, value) => {
    const parsed = parseOklch(value);
    expect(parsed).toBeDefined();
    expect(isInGamut(parsed!)).toBe(true);
  });
});

describe.each(Object.keys(themes) as (keyof typeof themes)[])("%s theme", (theme) => {
  it.each((pairs as PairSpec[]).map((p) => [p.name ?? `${p.fg} on ${p.bg}`, p] as const))(
    "%s meets WCAG 2.1 AA",
    (_name, pair) => {
      const [result] = checkPairs([pair], { tokens: themes[theme], level: "AA", theme, requireInGamut: true });
      expect(result!.pass, `${result!.ratio.toFixed(2)}:1, minimum ${result!.minimum}`).toBe(true);
    },
  );
});
