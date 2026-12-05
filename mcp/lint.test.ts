// @vitest-environment node
import { describe, expect, it } from "vitest";
import { lintCode, type RuleId } from "./lint";

const rules = (code: string) => lintCode(code).findings.map((f) => f.rule);
const only = (code: string, rule: RuleId) => lintCode(code).findings.filter((f) => f.rule === rule);

describe("no-raw-color", () => {
  it("flags hex, rgb, hsl and oklch and suggests the nearest token", () => {
    const code = [
      'const a = { color: "#111827" };',
      "const b = 'rgb(255 255 255)';",
      ".c { background: hsl(0, 70%, 45%); }",
      ".d { border-color: oklch(0.5 0.16 300); }",
    ].join("\n");
    const found = only(code, "no-raw-color");
    expect(found.map((f) => f.line)).toEqual([1, 2, 3, 4]);
    expect(found[0]?.fix).toBe("var(--ss-text)");
    expect(found[1]?.fix).toMatch(/var\(--ss-(surface|on-accent)\)/);
    expect(found[2]?.fix).toBe("var(--ss-danger)");
    expect(found[3]?.fix).toBe("var(--ss-ai)");
  });

  it("reports line and column", () => {
    const [f] = only("<p>\n  <span style={{ color: '#fff' }} />\n</p>", "no-raw-color");
    expect(f).toMatchObject({ line: 2, column: 26, match: "#fff" });
  });

  it("ignores ids, anchors, entities, comments and tokens", () => {
    const code = [
      '<a href="#add">Add</a>',
      '<label htmlFor="#bad" />',
      "<p>&#123;</p>",
      "// background: #fff",
      "/* color: rgb(0 0 0) */",
      "#cafe { color: var(--ss-text); }",
      'const url = "https://example.com/page#abc";',
    ].join("\n");
    expect(only(code, "no-raw-color")).toEqual([]);
  });
});

describe("no-palette-class", () => {
  it("flags Tailwind palette classes with variants and opacity", () => {
    const code = '<div className="hover:bg-blue-500 text-gray-700/80 border-white p-4 text-lg" />';
    expect(only(code, "no-palette-class").map((f) => f.match)).toEqual([
      "hover:bg-blue-500",
      "text-gray-700/80",
      "border-white",
    ]);
  });

  it("leaves token-based and non-colour classes alone", () => {
    expect(only('<p className="text-[var(--ss-text)] text-sm bg-surface" />', "no-palette-class")).toEqual([]);
  });
});

describe("no-raw-z-index", () => {
  it("flags numbers above 1 in CSS, style objects and Tailwind, with the nearest layer", () => {
    const code = [".menu { z-index: 1000; }", "const s = { zIndex: 410 };", '<div className="z-50" />', ".x { z-index: 1; }"].join("\n");
    const found = only(code, "no-raw-z-index");
    expect(found.map((f) => f.fix)).toEqual(["var(--ss-layer-tooltip)", "var(--ss-layer-modal)", "var(--ss-layer-menu)"]);
  });
});

describe("JSX rules", () => {
  it("suggests S-System components for native controls", () => {
    const code = [
      "<button onClick={save}>Save</button>",
      "<select><option /></select>",
      "<dialog open />",
      "<table><tbody /></table>",
      '<input type="checkbox" />',
      '<input type="text" />',
      "<Button>Fine</Button>",
    ].join("\n");
    expect(only(code, "prefer-ss-component").map((f) => f.fix)).toEqual([
      "<Button>",
      "<Select>",
      "<Dialog>",
      "<Table>",
      "<Checkbox>",
    ]);
  });

  it("flags onClick on div and span, across lines and with braces in attributes", () => {
    const code = '<div\n  className={cx("a", { b: x > 1 })}\n  onClick={() => open()}\n>\n</div>\n<span onclick="go()">x</span>';
    const found = only(code, "no-click-on-static");
    expect(found.map((f) => f.line)).toEqual([1, 6]);
  });

  it("requires alt on img but accepts an empty one or a spread", () => {
    const code = '<img src="a.png" />\n<img src="b.png" alt="" />\n<img {...props} />';
    expect(only(code, "img-alt").map((f) => f.line)).toEqual([1]);
  });

  it("flags positive tabIndex only", () => {
    const code = '<div tabIndex={3} />\n<div tabIndex={0} />\n<div tabindex="-1" />\n<li tabindex="2" />';
    expect(only(code, "no-positive-tabindex").map((f) => f.line)).toEqual([1, 4]);
  });

  it("flags aria-live only in code that streams", () => {
    const live = '<div aria-live="polite">{text}</div>';
    expect(only(live, "no-live-stream")).toEqual([]);
    const streaming = `for await (const chunk of stream) setText((t) => t + chunk);\n${live}`;
    expect(only(streaming, "no-live-stream")).toHaveLength(1);
  });

  it("reads components as well as HTML tags", () => {
    // Written by an agent without the MCP server, in the before/after experiment.
    const code = 'const [streaming, setStreaming] = useState(true);\n<Card aria-live="polite">{text}</Card>';
    expect(only(code, "no-live-stream").map((f) => f.line)).toEqual([2]);
    expect(lintCode("const ref = useRef<ReturnType<typeof setInterval> | null>(null);").findings).toEqual([]);
  });
});

describe("no-outline-none", () => {
  it("flags CSS, style objects and Tailwind", () => {
    const code = [
      "button:focus { outline: none; }",
      "a:focus-visible { outline: 0 }",
      "const s = { outline: 'none' };",
      '<a className="focus:outline-none" />',
      ".ok { outline: 2px solid var(--ss-focus); }",
    ].join("\n");
    expect(only(code, "no-outline-none").map((f) => f.line)).toEqual([1, 2, 3, 4]);
  });
});

describe("lintCode", () => {
  it("passes code written with the system", () => {
    const code = `import { Button, StreamingResponse } from "@kaykesiquara/s-system";

export function Answer({ text, state }) {
  return (
    <section style={{ padding: "var(--ss-space-4)", zIndex: 1 }}>
      <StreamingResponse text={text} state={state} />
      <Button variant="ghost" onClick={retry}>Retry</Button>
    </section>
  );
}`;
    expect(lintCode(code)).toEqual({ findings: [], errors: 0, warnings: 0 });
  });

  it("counts severities, sorts by position and honours disable", () => {
    const code = '<div onClick={go} style={{ color: "#000", zIndex: 99 }} />';
    const result = lintCode(code);
    expect(rules(code)).toEqual(["no-click-on-static", "no-raw-color", "no-raw-z-index"]);
    expect(result.errors).toBe(2);
    expect(result.warnings).toBe(1);
    expect(lintCode(code, { disable: ["no-raw-color"] }).findings.map((f) => f.rule)).not.toContain("no-raw-color");
  });
});
