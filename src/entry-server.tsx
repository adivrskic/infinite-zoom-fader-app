// Used only by the build, to write the page's HTML ahead of time (scripts/prerender.mjs).
import { llmsTxt, SITE_URL } from "infinite-zoom-fader/config";
import { version } from "infinite-zoom-fader/package.json";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App";

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

export function structuredData(): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: "Infinite Zoom Fader",
    description:
      "A React component that slowly zooms and cross-fades photos (the Ken Burns effect) for full-screen backgrounds and hero sections.",
    url: SITE_URL,
    codeRepository: "https://github.com/adivrskic/infinite-zoom-fader",
    programmingLanguage: ["TypeScript", "JavaScript"],
    runtimePlatform: "React",
    license: "https://opensource.org/licenses/MIT",
    version,
    author: { "@type": "Person", name: "Adi Vrskic" },
    image: new URL("og.jpg", SITE_URL).href,
  };
  // Escapes "<" so text inside can never close the script tag.
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

export { llmsTxt, SITE_URL };
