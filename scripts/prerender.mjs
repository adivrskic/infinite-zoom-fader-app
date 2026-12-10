// Writes the page's HTML ahead of time, so search engines, link previews and people on slow connections
// get the whole page before any JavaScript runs. Also writes llms.txt, robots.txt, sitemap.xml,
// _headers and 404.html into dist/.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { netlifyHeaders } from "./headers.mjs";

const { render, structuredData, llmsTxt, SITE_URL } = await import("../dist-ssr/entry-server.js");

const site = SITE_URL.replace(/\/$/, "");
const template = readFileSync("dist/index.html", "utf8");
if (!template.includes("<!--app-html-->")) throw new Error("dist/index.html has no <!--app-html--> placeholder.");

const html = template.replace("<!--app-html-->", render()).replace("<!--structured-data-->", structuredData());
writeFileSync("dist/index.html", html);

writeFileSync("dist/llms.txt", llmsTxt());
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`,
);
writeFileSync("dist/_headers", netlifyHeaders());

// The page Netlify shows for an address that doesn't exist, in both themes, with no JavaScript.
writeFileSync(
  "dist/404.html",
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found: Infinite Zoom Fader</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fafaf9,#0d0d0f);--ink:light-dark(#121214,#f3f3f4);--muted:light-dark(#55555e,#a6a6b0);--accent:light-dark(#2b4bd1,#9aaeff)}
body{margin:0;min-height:100svh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px}
main{max-width:34rem}h1{font-size:2rem;letter-spacing:-.02em;line-height:1.15;margin:0 0 12px}p{margin:0 0 16px;color:var(--muted)}a{color:var(--accent)}
a:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:4px}
</style>
</head>
<body>
<main>
<h1>There's no page at this address</h1>
<p>It may have moved, or the link may have a typo. The demo, the playground and the docs are all on the home page.</p>
<p><a href="/">Go to the home page</a></p>
</main>
</body>
</html>
`,
);

rmSync("dist-ssr", { recursive: true, force: true });
console.log("Prerendered dist/index.html and wrote llms.txt, robots.txt, sitemap.xml, _headers and 404.html.");
