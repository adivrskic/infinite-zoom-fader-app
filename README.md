# Infinite Zoom Fader site

The demo, playground and docs for [infinite-zoom-fader](https://github.com/adivrskic/infinite-zoom-fader), a React component that slowly zooms and cross-fades photos. It is live at [infinite-zoom-fader.netlify.app](https://infinite-zoom-fader.netlify.app/), which also hosts the component's MCP server at `/mcp`.

## What's here

- A full-screen hero that uses the component with separate photos for wide and narrow screens.
- A playground where every setting is a control, the preview updates as you change it, and the code underneath always matches. Settings live in the address, so a link reproduces them. You can drop your own photos on the preview; they stay in the browser.
- The docs, generated from the props list in the package, so they can't drift from the README.
- A section on using the component with AI assistants, and the hosted MCP server itself (`netlify/functions/mcp.mts`).

## Commands

```sh
npm install
npm run dev        # the site, using the installed package
npm run dev:lib    # the site, using ../infinite-zoom-fader/src directly, so changes to the component show at once
npm run build      # typecheck, build, then prerender the HTML into dist/
npm run check      # build, then check titles, metadata, image sizes and the JavaScript budget
npm run preview    # serve dist/ with the same security headers as production
npm run images     # remake the photos, social image and icons from assets/originals
```

## How it's built

- Vite and React 19, written in TypeScript, with no other runtime dependencies.
- The page is prerendered at build time (`src/entry-server.tsx` and `scripts/prerender.mjs`), so search engines and link previews see the full page and the first photo is in the HTML. The browser then hydrates it.
- Photos are WebP at three widths with `srcset`, made by `scripts/optimize-images.mjs` from the originals in `assets/originals`. A full-screen photo is 100 to 330 KB.
- The build also writes `llms.txt`, `robots.txt`, `sitemap.xml`, a themed `404.html` and Netlify's `_headers` (from `scripts/headers.mjs`, which sets a Content-Security-Policy that `npm run preview` also serves).
- `netlify.toml` sets the build command, the `dist` folder and the functions folder.

## Deploying

Netlify builds it with `npm run build`. The package is a `file:` dependency on `../infinite-zoom-fader` while version 4 is unpublished; once 4.0.0 is on npm, change it to `"infinite-zoom-fader": "^4.0.0"` and run `npm install`, or Netlify won't find it.
