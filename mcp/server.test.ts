// @vitest-environment node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { componentMeta } from "../src/meta";
import { createServer } from "./server";

const client = new Client({ name: "test", version: "0.0.0" });

beforeAll(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  await client.connect(clientSide);
});
afterAll(() => client.close());

async function call(name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args });
  const content = result.content as { type: string; text: string }[];
  const body = content[0]?.text ?? "";
  return { isError: Boolean(result.isError), body, data: safeJson(body) };
}

function safeJson(body: string): any {
  try {
    return JSON.parse(body);
  } catch {
    return undefined;
  }
}

describe("s-system MCP server", () => {
  it("lists its six tools, all read-only, with instructions for the agent", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "check_contrast",
      "get_component",
      "get_guidelines",
      "get_tokens",
      "lint_code",
      "list_components",
    ]);
    expect(tools.every((t) => t.annotations?.readOnlyHint && t.description && t.description.length > 60)).toBe(true);
    expect(client.getInstructions()).toMatch(/lint_code/);
  });

  it("list_components returns every component, filterable by group", async () => {
    expect((await call("list_components")).data).toHaveLength(componentMeta.length);
    const ai = (await call("list_components", { group: "ai" })).data as { group: string }[];
    expect(ai.length).toBeGreaterThan(0);
    expect(ai.every((c) => c.group === "ai")).toBe(true);
  });

  it("get_component returns props, decisions and example code that imports the package", async () => {
    const { data } = await call("get_component", { name: "streamingresponse" });
    expect(data.name).toBe("StreamingResponse");
    expect(data.import).toBe('import { StreamingResponse } from "@kaykesiquara/s-system";');
    expect(data.props.map((p: { name: string }) => p.name)).toContain("minAnnounceInterval");
    expect(data.states).toContain("awaiting-approval");
    expect(data.examples[0].code).toContain('from "@kaykesiquara/s-system"');
    expect(data.examples[0].code).not.toContain("../../src");
  });

  it("every component's examples resolve to a file", async () => {
    for (const meta of componentMeta) {
      const { data } = await call("get_component", { name: meta.name });
      expect(data.examples.every((e: { code: string | null }) => typeof e.code === "string" && e.code.length > 0)).toBe(true);
    }
  });

  it("get_component speaks Portuguese and reports unknown names", async () => {
    const { data } = await call("get_component", { name: "Table", lang: "pt", includeExamples: false });
    expect(data.summary).toBe(componentMeta.find((c) => c.name === "Table")?.summary.pt);
    expect(data.examples).toBeUndefined();
    const missing = await call("get_component", { name: "Carousel" });
    expect(missing.isError).toBe(true);
    expect(missing.body).toMatch(/Known: .*StreamingResponse/);
  });

  it("get_tokens returns semantic colours per theme and the scales", async () => {
    const { data } = await call("get_tokens", { kind: "color" });
    const text = data.color.find((c: { name: string }) => c.name === "text");
    expect(text).toMatchObject({ cssVar: "var(--ss-text)" });
    expect(text.light).toMatch(/^oklch/);
    expect(text.dark).toMatch(/^oklch/);
    const layers = (await call("get_tokens", { kind: "layer" })).data.layer;
    expect(layers).toContainEqual({ name: "layer-modal", cssVar: "var(--ss-layer-modal)", value: "400" });
    expect((await call("get_tokens", { kind: "color", theme: "dark" })).data.color[0].light).toBeUndefined();
  });

  it("check_contrast checks token pairs in both themes", async () => {
    const { data } = await call("check_contrast", { foreground: "var(--ss-text)", background: "--ss-surface" });
    expect(data.passes).toBe(true);
    expect(data.results.map((r: { theme: string }) => r.theme)).toEqual(["light", "dark"]);
  });

  it("check_contrast fails a weak literal pair and rejects unknown input", async () => {
    const weak = await call("check_contrast", { foreground: "#999999", background: "#ffffff" });
    expect(weak.data.passes).toBe(false);
    expect(weak.data.results[0].ratio).toBeCloseTo(2.85, 1);
    const large = await call("check_contrast", { foreground: "#767676", background: "#fff", size: "large" });
    expect(large.data.results[0].minimum).toBe(3);
    const bad = await call("check_contrast", { foreground: "brand-blue", background: "surface" });
    expect(bad.isError).toBe(true);
  });

  it("get_guidelines returns one topic or all of them", async () => {
    expect((await call("get_guidelines", { topic: "streaming" })).body).toMatch(/aria-live/);
    const all = (await call("get_guidelines")).body;
    for (const heading of ["# Setup", "# Tokens", "# The AI state contract", "# Agent interfaces"]) expect(all).toContain(heading);
  });

  it("lint_code finds what an agent typically writes", async () => {
    const code = `export function Card({ onOpen }) {
  return (
    <div onClick={onOpen} className="bg-white text-gray-900 z-50" style={{ borderColor: "#e5e7eb" }}>
      <img src="/logo.png" />
    </div>
  );
}`;
    const { data } = await call("lint_code", { code });
    const ids = data.findings.map((f: { rule: string }) => f.rule);
    expect(ids).toEqual(
      expect.arrayContaining(["no-click-on-static", "no-palette-class", "no-raw-z-index", "no-raw-color", "img-alt"]),
    );
    expect(data.summary).toMatch(/error/);
    const disabled = await call("lint_code", { code, disable: ["img-alt"] });
    expect(disabled.data.findings.some((f: { rule: string }) => f.rule === "img-alt")).toBe(false);
  });
});
