import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { SITE_URL } from "infinite-zoom-fader/config";
import { defineConfig, type Plugin } from "vite";
import { securityHeaders } from "./scripts/headers.mjs";

const lib = (path: string) => fileURLToPath(new URL(`../infinite-zoom-fader/src/${path}`, import.meta.url));

/** Fills __SITE_URL__ in index.html from the package, so the address is written down once. */
function siteUrl(): Plugin {
  return {
    name: "site-url",
    transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", SITE_URL.replace(/\/$/, "")),
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), siteUrl()],
  resolve: {
    // One copy of React, even when the package is linked from ../infinite-zoom-fader.
    dedupe: ["react", "react-dom"],
    // `npm run dev:lib` uses the package's source next door, so changes to it show at once.
    alias:
      mode === "lib-source"
        ? [
            { find: /^infinite-zoom-fader$/, replacement: lib("index.ts") },
            { find: /^infinite-zoom-fader\/config$/, replacement: lib("entry-config.ts") },
            { find: /^infinite-zoom-fader\/mcp$/, replacement: lib("entry-mcp.ts") },
          ]
        : [],
  },
  build: { target: "es2022" },
  preview: { headers: securityHeaders },
}));
