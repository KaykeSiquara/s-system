import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The package build: ESM JavaScript plus one stylesheet. React and the
// keyboard primitives stay external so the app has a single copy of each.
// The components use state and context, so the bundle is marked as client
// code; without it, importing one from a React Server Component fails.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist/lib",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: { entry: "src/lib.ts", formats: ["es"], fileName: () => "index.js" },
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, "@kaykesiquara/react-keyboard-primitives"],
      output: { assetFileNames: "styles.css", banner: '"use client";' },
    },
  },
});
