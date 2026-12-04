// Builds the plugin into figma-plugin/dist: code.js for the sandbox and
// ui.html with its script inlined, since Figma loads the UI as one document.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
await mkdir(dist, { recursive: true });

const common = { bundle: true, format: "iife", target: "es2017", logLevel: "warning" };

await build({ ...common, entryPoints: [join(root, "src/code.ts")], outfile: join(dist, "code.js") });

const ui = await build({ ...common, entryPoints: [join(root, "src/ui.ts")], write: false });
const script = (ui.outputFiles[0]?.text ?? "").replace(/<\/script/gi, "<\\/script");
const template = await readFile(join(root, "src/ui.html"), "utf8");
await writeFile(join(dist, "ui.html"), template.replace("/*__UI_SCRIPT__*/", () => script));
console.log("figma-plugin/dist: code.js, ui.html");
