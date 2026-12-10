// Checks the built site for what search engines, link previews and assistants rely on. Run after the build.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";

const html = readFileSync("dist/index.html", "utf8");
const problems = [];
const expect = (ok, message) => ok || problems.push(message);

expect(/<title>[^<]{20,70}<\/title>/.test(html), "The title should be 20 to 70 characters.");
const description = /<meta\s+name="description"\s+content="([^"]+)"/.exec(html)?.[1] ?? "";
expect(description.length >= 70 && description.length <= 170, `The description is ${description.length} characters; aim for 70 to 170.`);
expect(/<link rel="canonical" href="https:\/\//.test(html), "There should be an absolute canonical link.");
expect(!html.includes("__SITE_URL__"), "A __SITE_URL__ placeholder was not filled in.");
expect(/<meta property="og:image" content="https:\/\//.test(html), "og:image should be an absolute URL.");
expect(html.includes('<script type="application/ld+json">'), "Structured data is missing.");
expect((html.match(/<h1[\s>]/g) ?? []).length === 1, "There should be exactly one h1.");
expect(html.includes('id="playground"') && html.includes('id="docs"'), "The prerendered HTML should include the playground and docs.");
expect(/<img[^>]+fetchpriority="high"/i.test(html), "The hero's first photo should load with high priority.");
expect(/<picture><source media="\(max-width: 768px\)"/.test(html), "Phones should get the tall photo from the HTML.");
expect(!/—/.test(html), "The page contains an em dash.");

for (const file of ["llms.txt", "robots.txt", "sitemap.xml", "_headers", "404.html", "og.jpg", "favicon.svg", "favicon.ico", "apple-touch-icon.png"]) {
  expect(existsSync(`dist/${file}`), `dist/${file} is missing.`);
}
expect(readFileSync("dist/robots.txt", "utf8").includes("Sitemap: https://"), "robots.txt should point to the sitemap.");
expect(readFileSync("dist/_headers", "utf8").includes("Content-Security-Policy"), "_headers should set a Content-Security-Policy.");

// Photos: none larger than 400 KB.
for (const file of readdirSync("dist/images")) {
  const kb = statSync(`dist/images/${file}`).size / 1024;
  expect(kb <= 400, `dist/images/${file} is ${Math.round(kb)} KB.`);
}

// JavaScript: keep the first load small.
const js = readdirSync("dist/assets").filter((f) => f.endsWith(".js"));
const jsKb = js.reduce((sum, f) => sum + gzipSync(readFileSync(`dist/assets/${f}`)).length, 0) / 1024;
expect(jsKb < 100, `The JavaScript is ${Math.round(jsKb)} KB gzipped; keep it under 100 KB.`);

if (problems.length) {
  console.error(`The built site has ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`The built site passed every check. JavaScript: ${Math.round(jsKb)} KB gzipped.`);
