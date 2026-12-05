// @vitest-environment node
import { describe, expect, it } from "vitest";
import pairsFile from "../../tokens/pairs.json";
import { themes } from "../../src/tokens/tokens";
import { checkCollection, composite, parsePairs, resolveColor, systemColours, tokenKey, toHex, type Rgba, type Snapshot } from "./core";

const WHITE: Rgba = { r: 1, g: 1, b: 1, a: 1 };
const BLACK: Rgba = { r: 0, g: 0, b: 0, a: 1 };
const GREY_999: Rgba = { r: 0x99 / 255, g: 0x99 / 255, b: 0x99 / 255, a: 1 };

function snapshot(extra: Partial<Snapshot> = {}): Snapshot {
  return {
    collections: [
      { id: "c1", name: "Theme", defaultModeId: "light", modes: [{ modeId: "light", name: "Light" }, { modeId: "dark", name: "Dark" }] },
      { id: "c2", name: "Palette", defaultModeId: "base", modes: [{ modeId: "base", name: "Base" }] },
    ],
    variables: [
      { id: "v-white", name: "white", collectionId: "c2", valuesByMode: { base: WHITE } },
      { id: "v-black", name: "black", collectionId: "c2", valuesByMode: { base: BLACK } },
      { id: "v-text", name: "color/text", collectionId: "c1", valuesByMode: { light: { alias: "v-black" }, dark: { alias: "v-white" } } },
      { id: "v-surface", name: "color/surface", collectionId: "c1", valuesByMode: { light: { alias: "v-white" }, dark: BLACK } },
      { id: "v-muted", name: "Text muted", collectionId: "c1", valuesByMode: { light: GREY_999, dark: GREY_999 } },
    ],
    ...extra,
  };
}

describe("tokenKey", () => {
  it("normalises paths, spaces and prefixes", () => {
    expect(["color/text-muted", "Text muted", "ss-text-muted", "--ss-text-muted", "Theme/Color/TEXT MUTED"].map(tokenKey)).toEqual(
      Array(5).fill("text-muted"),
    );
  });
});

describe("resolveColor", () => {
  it("falls back to the default mode of a collection with no mode of the same name", () => {
    const s = snapshot();
    expect(resolveColor(s, "v-text", "light")).toEqual(BLACK);
    expect(resolveColor(s, "v-text", "dark")).toEqual(WHITE);
  });

  it("follows an alias into the other collection's mode of the same name", () => {
    // An app collection pointing at a themed base collection, as found testing in FigCraft:
    // with only the base's default mode, the app's Dark mode was checked with Light colours.
    const s: Snapshot = {
      collections: [
        { id: "app", name: "App", defaultModeId: "a-light", modes: [{ modeId: "a-light", name: "Light" }, { modeId: "a-dark", name: "dark " }] },
        { id: "base", name: "S-System", defaultModeId: "b-light", modes: [{ modeId: "b-light", name: "Light" }, { modeId: "b-dark", name: "Dark" }] },
      ],
      variables: [
        { id: "muted", name: "color/text-muted", collectionId: "base", valuesByMode: { "b-light": BLACK, "b-dark": { r: 0x3a / 255, g: 0x40 / 255, b: 0x48 / 255, a: 1 } } },
        { id: "bg", name: "color/bg", collectionId: "base", valuesByMode: { "b-light": WHITE, "b-dark": BLACK } },
        { id: "app-muted", name: "Text/Text muted", collectionId: "app", valuesByMode: { "a-light": { alias: "muted" }, "a-dark": { alias: "muted" } } },
        { id: "app-bg", name: "Surface/BG", collectionId: "app", valuesByMode: { "a-light": { alias: "bg" }, "a-dark": { alias: "bg" } } },
      ],
    };
    expect(toHex(resolveColor(s, "app-muted", "a-dark")!)).toBe("#3a4048");
    const report = checkCollection(s, "app", [{ name: "muted on bg", fg: "text-muted", bg: "bg" }]);
    expect(report.modes.map((m) => [m.mode, m.results[0]?.pass])).toEqual([
      ["Light", true],
      ["dark ", false],
    ]);
  });

  it("stops on a cycle instead of looping", () => {
    const s = snapshot({
      variables: [
        { id: "a", name: "a", collectionId: "c1", valuesByMode: { light: { alias: "b" } } },
        { id: "b", name: "b", collectionId: "c1", valuesByMode: { light: { alias: "a" } } },
      ],
    });
    expect(resolveColor(s, "a", "light")).toBeUndefined();
  });
});

describe("composite and toHex", () => {
  it("blends a translucent foreground over its background", () => {
    expect(toHex(composite({ r: 0, g: 0, b: 0, a: 0.5 }, WHITE))).toBe("#808080");
    expect(toHex(WHITE)).toBe("#ffffff");
  });
});

describe("checkCollection", () => {
  const pairs = [
    { name: "body", fg: "text", bg: "surface" },
    { name: "muted", fg: "text-muted", bg: "surface" },
    { name: "missing", fg: "accent", bg: "surface" },
  ];

  it("checks every mode, reports failures and skips pairs with no variable", () => {
    const report = checkCollection(snapshot(), "c1", pairs);
    expect(report.modes.map((m) => m.mode)).toEqual(["Light", "Dark"]);
    const light = report.modes[0];
    expect(light?.results.map((r) => [r.name, r.fg, r.bg, r.pass])).toEqual([
      ["body", "text", "surface", true],
      ["muted", "text-muted", "surface", false],
    ]);
    expect(light?.results[1]?.ratio).toBeCloseTo(2.85, 1);
    expect(light?.skipped).toEqual([{ pair: "missing", reason: "No colour variable for accent." }]);
    // #999 on black passes in dark: 7.37:1.
    expect(report.modes[1]?.results[1]?.pass).toBe(true);
    expect(report).toMatchObject({ checked: 4, failed: 1, skipped: 2 });
  });

  it("blends translucent text over the background and skips translucent backgrounds", () => {
    const s = snapshot({
      variables: [
        { id: "t", name: "text", collectionId: "c1", valuesByMode: { light: { r: 0, g: 0, b: 0, a: 0.3 }, dark: WHITE } },
        { id: "s", name: "surface", collectionId: "c1", valuesByMode: { light: WHITE, dark: { r: 0, g: 0, b: 0, a: 0.5 } } },
      ],
    });
    const report = checkCollection(s, "c1", [{ name: "body", fg: "text", bg: "surface" }]);
    // 30% black on white is about #b3b3b3, which fails body text.
    expect(report.modes[0]?.results[0]).toMatchObject({ fgHex: "#b3b3b3", pass: false });
    expect(report.modes[1]?.skipped[0]?.reason).toMatch(/translucent/);
  });

  it("accepts literal colours in the pairs", () => {
    const report = checkCollection(snapshot(), "c1", [{ fg: "text", bg: "#ffffff" }]);
    expect(report.modes[0]?.results[0]).toMatchObject({ name: "text / #ffffff", pass: true });
  });

  it("passes S-System's own pairs on the variables the plugin creates", () => {
    const colours = systemColours(themes);
    const s: Snapshot = {
      collections: [{ id: "ss", name: "S-System", defaultModeId: "light", modes: [{ modeId: "light", name: "Light" }, { modeId: "dark", name: "Dark" }] }],
      variables: colours.map((c, i) => ({
        id: `v${i}`,
        name: c.name,
        collectionId: "ss",
        valuesByMode: { light: { ...c.values.light!, a: 1 }, dark: { ...c.values.dark!, a: 1 } },
      })),
    };
    const report = checkCollection(s, "ss", parsePairs(JSON.stringify(pairsFile)));
    expect(report.skipped).toBe(0);
    expect(report.checked).toBe(pairsFile.length * 2);
    expect(report.failed).toBe(0);
  });
});

describe("parsePairs", () => {
  it("explains what is wrong", () => {
    expect(() => parsePairs("{")).toThrow(/not valid JSON/);
    expect(() => parsePairs("[]")).toThrow(/non-empty/);
    expect(() => parsePairs('[{"fg":"text"}]')).toThrow(/Pair 1 needs "fg" and "bg"/);
    expect(() => parsePairs('[{"fg":"a","bg":"b","size":"huge"}]')).toThrow(/body, large or nonText/);
    expect(parsePairs('[{"fg":"a","bg":"b","size":"large","min":3}]')).toEqual([{ fg: "a", bg: "b", size: "large", min: 3 }]);
  });
});
