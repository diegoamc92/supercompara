import { defineConfig } from "vite";
import webExtension from "vite-plugin-web-extension";

export default defineConfig({
  resolve: {
    alias: { "@": "/src" },
  },
  plugins: [
    webExtension({
      manifest: "./manifest.json",
    }),
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    minify: false,
  },
});
