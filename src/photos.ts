import type { FaderImage } from "infinite-zoom-fader";
import generated from "./photos.json";

// The point each photo's zoom moves toward: roughly where the car is. Same order as the files.
const WIDE_FOCUS = ["40% 65%", "55% 60%", "60% 60%", "55% 62%", "55% 66%", "40% 62%", "50% 62%", "50% 66%", "55% 64%", "65% 66%"];
const TALL_FOCUS = ["50% 50%", "45% 62%", "50% 60%", "50% 62%", "50% 64%"];

const photo = (p: { src: string; srcSet: string }, focus: string | undefined, sizes: string): FaderImage => ({
  src: p.src,
  srcSet: p.srcSet,
  sizes,
  focus,
  // The photos are a backdrop, so screen readers skip them.
  alt: "",
});

/** The sample photos for the full-screen hero: wide ones, and tall crops for phones. */
export const heroPhotos = {
  desktop: generated.desktop.map((p, i) => photo(p, WIDE_FOCUS[i], "100vw")),
  mobile: generated.mobile.map((p, i) => photo(p, TALL_FOCUS[i], "100vw")),
};

/** The wide photos for the playground's smaller, landscape preview, sized so the browser picks a smaller file. */
export const previewPhotos: FaderImage[] = generated.desktop.map((p, i) => photo(p, WIDE_FOCUS[i], "(min-width: 1100px) 62vw, 100vw"));
