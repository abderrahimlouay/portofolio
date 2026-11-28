/** Render an OG card SVG to PNG with resvg and the self-hosted fonts (build time only). */
import { Resvg } from "@resvg/resvg-js";
import { fontFilesFor } from "../../scripts/lib/woff.mjs";

const FONTS = [
  "@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff",
  "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff",
  "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff",
  "@fontsource/handjet/files/handjet-arabic-600-normal.woff",
  "@fontsource/handjet/files/handjet-latin-500-normal.woff",
  "@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff",
  "@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff",
];

/** TTF paths for resvg (resvg 2.6 ignores in-memory font buffers, so they must be files). */
export const ogFontFiles = (): string[] => fontFilesFor(FONTS);

export function renderPng(svg: string): Uint8Array<ArrayBuffer> {
  return new Resvg(svg, {
    font: { loadSystemFonts: false, fontFiles: ogFontFiles(), defaultFontFamily: "IBM Plex Sans" },
  })
    .render()
    .asPng() as Uint8Array<ArrayBuffer>;
}
