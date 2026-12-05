// Scores the four screens of the experiment with the same lint the MCP server
// runs, and lists which S-System components each one imports.
//   npx tsx experiment/score.mts
import { readFileSync } from "node:fs";
import * as system from "../src/index";
import { lintCode } from "../mcp/lint";

const AI = ["StreamingResponse", "Citation", "SourceList", "ConfidenceIndicator", "ToolCallCard", "ApprovalCard", "AgentPlan"];
const files = ["without-mcp/ChatScreen.tsx", "with-mcp/ChatScreen.tsx", "without-mcp/AgentRunScreen.tsx", "with-mcp/AgentRunScreen.tsx"];

for (const file of files) {
  const code = readFileSync(new URL(file, import.meta.url), "utf8");
  const block = code.match(/import\s*\{([^}]*)\}\s*from\s*"@kaykesiquara\/s-system"/)?.[1] ?? "";
  const names = block.split(",").map((s) => s.trim()).filter((s) => s && !s.startsWith("type ")).map((s) => s.split(" as ")[0]!);
  const missing = names.filter((n) => !(n in system));
  const lint = lintCode(code);
  const rules = [...new Set(lint.findings.map((f) => f.rule))];
  const styleAttrs = (code.match(/style=\{\{/g) ?? []).length;
  console.log(JSON.stringify({
    file, lines: code.split("\n").length, imports: names, missing,
    aiComponents: names.filter((n) => AI.includes(n)),
    lintErrors: lint.errors, lintWarnings: lint.warnings, rules, inlineStyles: styleAttrs,
  }));
}
