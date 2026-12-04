// Starts the built MCP server as a real child process over stdio, the way an
// agent's client would, and calls each tool once. Exits 1 on any failure.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({ command: process.execPath, args: ["dist/mcp/server.js"], stderr: "pipe" });
const client = new Client({ name: "s-system-smoke", version: "0.0.0" });
await client.connect(transport);

const checks = [
  ["list_components", {}, (d) => d.length >= 14],
  ["get_component", { name: "ApprovalCard" }, (d) => d.examples[0].code.includes("@kaykesiquara/s-system")],
  ["get_tokens", { kind: "layer" }, (d) => d.layer.length === 6],
  ["check_contrast", { foreground: "text-muted", background: "surface-sunken" }, (d) => d.passes],
  ["get_guidelines", { topic: "streaming" }, null],
  ["lint_code", { code: '<div onClick={go} style={{ color: "#fff" }} />' }, (d) => d.errors === 2],
];

let failed = 0;
const { tools } = await client.listTools();
console.log(`${tools.length} tools: ${tools.map((t) => t.name).join(", ")}`);
for (const [name, args, ok] of checks) {
  const result = await client.callTool({ name, arguments: args });
  const body = result.content[0]?.text ?? "";
  const pass = !result.isError && (ok ? ok(JSON.parse(body)) : body.length > 0);
  if (!pass) failed++;
  console.log(`${pass ? "ok  " : "FAIL"} ${name} (${body.length} chars)`);
}
await client.close();
process.exit(failed ? 1 : 0);
