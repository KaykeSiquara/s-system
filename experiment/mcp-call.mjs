// Calls one tool of the S-System MCP server the way an agent's MCP client does:
// it starts dist/mcp/server.js over stdio and prints the tool's answer.
//   node experiment/mcp-call.mjs <tool> '<json arguments>'
// The agents in the experiment used this to reach the server from a shell.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

const [name, json = "{}"] = process.argv.slice(2);
const server = fileURLToPath(new URL("../dist/mcp/server.js", import.meta.url));
const client = new Client({ name: "s-system-experiment", version: "0.0.0" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [server], stderr: "pipe" }));
if (!name) {
  const { tools } = await client.listTools();
  for (const t of tools) console.log(`${t.name}: ${t.description}`);
} else {
  const result = await client.callTool({ name, arguments: JSON.parse(json) });
  console.log(result.content.map((c) => c.text ?? "").join("\n"));
}
await client.close();
