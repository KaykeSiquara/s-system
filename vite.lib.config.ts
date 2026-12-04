import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The package build: ESM JavaScript plus one stylesheet. React and the
// keyboard primitives stay external so the app has a single copy of each.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist/lib",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: { entry: "src/lib.ts", formats: ["es"], fileName: () => "index.js" },
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, "@kaykesiquara/react-keyboard-primitives"],
      output: { assetFileNames: "styles.css" },
    },
  },
});
