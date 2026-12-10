// Makes the site's images from the originals in assets/originals: WebP photos at a few widths for
// srcset, the social preview image and the icons. Writes src/photos.json for the app to read.
// Run with `npm run images` after adding or changing an original.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const ORIGINALS = "assets/originals";
const OUT = "public/images";
const WIDE = [960, 1600, 2400];
const TALL = [640, 960, 1440];
const QUALITY = 70;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const byNumber = (a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]);
const files = readdirSync(ORIGINALS);
const desktop = files.filter((f) => f.startsWith("car")).sort(byNumber);
const mobile = files.filter((f) => f.startsWith("mobilecar")).sort(byNumber);

let total = 0;
async function variants(file, name, widths) {
  const input = sharp(`${ORIGINALS}/${file}`).rotate();
  const { width, height } = await input.metadata();
  const sources = [];
  for (const w of widths) {
    const out = `${OUT}/${name}-${w}.webp`;
    const info = await input.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 6 }).toFile(out);
    total += info.size;
    sources.push({ url: `/images/${name}-${w}.webp`, width: info.width, bytes: info.size });
  }
  return {
    src: sources[1].url,
    srcSet: sources.map((s) => `${s.url} ${s.width}w`).join(", "),
    width: sources[sources.length - 1].width,
    height: Math.round((sources[sources.length - 1].width / width) * height),
    bytes: sources.map((s) => s.bytes),
  };
}

const photos = { desktop: [], mobile: [] };
for (const [i, file] of desktop.entries()) photos.desktop.push(await variants(file, `car-${i + 1}`, WIDE));
for (const [i, file] of mobile.entries()) photos.mobile.push(await variants(file, `car-tall-${i + 1}`, TALL));
writeFileSync("src/photos.json", `${JSON.stringify(photos, null, 2)}\n`);

// The image shown when the site is shared: the first photo with the name over it.
const title = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="72" y="500" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="76" font-weight="600" fill="#fff" letter-spacing="-1.5">Infinite Zoom Fader</text>
  <text x="72" y="560" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="34" fill="#fff" fill-opacity="0.9">Ken Burns slideshows for React</text>
</svg>`;
await sharp(`${ORIGINALS}/${desktop[0]}`)
  .rotate()
  .resize(1200, 630, { fit: "cover" })
  .composite([{ input: Buffer.from(title) }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile("public/og.jpg");

// Icons from the SVG favicon.
const icon = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#111113"/><rect x="14" y="14" width="36" height="36" rx="6" fill="none" stroke="#fff" stroke-width="4"/><rect x="24" y="24" width="16" height="16" rx="3" fill="#fff"/></svg>`,
);
writeFileSync("public/favicon.svg", icon);
await sharp(icon, { density: 600 }).resize(180, 180).png().toFile("public/apple-touch-icon.png");
const png32 = await sharp(icon, { density: 300 }).resize(32, 32).png().toBuffer();
// A .ico file that holds one PNG: a 6-byte header, one 16-byte entry, then the PNG.
const ico = Buffer.alloc(22);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico.writeUInt8(32, 6);
ico.writeUInt8(32, 7);
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png32.length, 14);
ico.writeUInt32LE(22, 18);
writeFileSync("public/favicon.ico", Buffer.concat([ico, png32]));

console.log(`Wrote ${desktop.length + mobile.length} photos (${(total / 1024 / 1024).toFixed(1)} MB across all widths), og.jpg and icons.`);
