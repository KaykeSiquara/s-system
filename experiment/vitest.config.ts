// Renders the experiment's screens; kept apart from the library's own tests.
//   npx vitest run -c experiment/vitest.config.ts
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@kaykesiquara/s-system": fileURLToPath(new URL("../src/index.ts", import.meta.url)) } },
  test: {
    root: fileURLToPath(new URL("..", import.meta.url)),
    include: ["experiment/*.check.tsx"],
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: false,
  },
});
