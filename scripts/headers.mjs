// The site's response headers, written once. The build turns them into dist/_headers for Netlify,
// and `npm run preview` serves them too, so a policy that breaks the page shows up locally first.

/** @type {Record<string, string>} */
export const securityHeaders = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self'",
    // React sets inline styles, and the server-rendered HTML carries them as attributes.
    "style-src 'self' 'unsafe-inline'",
    // blob: shows the photos people pick from their own device in the playground.
    "img-src 'self' blob: data:",
    "connect-src 'self'",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

/** The contents of a Netlify _headers file. */
export function netlifyHeaders() {
  const block = (path, headers) => [path, ...Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`)].join("\n");
  return [
    block("/*", securityHeaders),
    block("/assets/*", { "Cache-Control": "public, max-age=31536000, immutable" }),
    block("/images/*", { "Cache-Control": "public, max-age=2592000, stale-while-revalidate=86400" }),
    block("/llms.txt", { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" }),
    "",
  ].join("\n\n");
}
