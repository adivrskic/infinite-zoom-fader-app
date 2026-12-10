# Working on the Infinite Zoom Fader site

The demo, playground and docs site for the `infinite-zoom-fader` package (a separate repository, usually checked out next to this one at `../infinite-zoom-fader`). Deployed on Netlify at https://infinite-zoom-fader.netlify.app/, which also serves the package's MCP server at `/mcp`.

## Commands

- `npm run dev` for development; `npm run dev:lib` to use the package's source from `../infinite-zoom-fader/src`.
- `npm run check` builds, prerenders and checks the result (metadata, one h1, image sizes, a 100 KB gzipped JavaScript budget, no em dashes). Run it before saying a change is done.
- `npm run preview` serves `dist/` with the production security headers. Look at the page there in light and dark, at 375, 768 and 1280 wide.

## Layout

- `src/App.tsx` puts the sections together. `src/components/Hero.tsx` (header and hero), `Playground.tsx`, `Docs.tsx`, `AiSection.tsx`.
- `src/components/Code.tsx` has the code block, its small highlighter, the one-line command and `Prose`, which renders the package's doc text.
- `src/photos.ts` turns `src/photos.json` (written by `npm run images`) into image lists, with a focus point for each photo.
- `src/entry-server.tsx` and `scripts/prerender.mjs` write the HTML at build time; `src/main.tsx` hydrates it.
- `scripts/headers.mjs` holds the response headers, including the Content-Security-Policy.
- `netlify/functions/mcp.mts` is the hosted MCP server; it only wraps `createFaderMcpServer()` from the package.

## Rules

- Docs text, prop descriptions, defaults and generated code come from `infinite-zoom-fader/config`. Change them in the package (`src/docs.ts`), not here.
- The page is prerendered, so the first render must match on the server and in the browser: read `window`, `location` or `localStorage` only in effects.
- Colors are tokens in `src/styles.css` with a light and a dark value. Text and buttons that sit on photos use the `--on-photo` and `--photo-*` tokens, which are the same in both themes.
- Keep it flat: no divider lines, no shadows to lift cards, no labels above headings, no arrows on buttons. Copy is whole sentences in sentence case with no em dashes; buttons are a verb and a noun.
- Every control works from the keyboard with a visible focus, and targets are at least 44 px on touch.
- Photos people pick in the playground stay in the browser as `blob:` URLs. Never upload them.
