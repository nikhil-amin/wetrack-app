import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Gives the service worker a new cache name on every build, so phones pick up a new deploy
// instead of keeping the old app.
function serviceWorkerVersion() {
  let outDir = "dist";
  return {
    name: "wetrack-sw-version",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const file = resolve(outDir, "sw.js");
      const buildId = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
      writeFileSync(file, readFileSync(file, "utf8").replace("__BUILD_ID__", buildId));
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerVersion()],
  server: {
    // `npm run dev` here and `npm run dev` in api/ work together: /api goes to the API.
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
