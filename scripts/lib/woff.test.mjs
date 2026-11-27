import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { Resvg } from "@resvg/resvg-js";
import { fontFilesFor, woffToSfnt } from "./woff.mjs";

const require = createRequire(import.meta.url);
const woff = readFileSync(
  require.resolve("@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff"),
);
const ttf = woffToSfnt(woff);
assert.equal(ttf.readUInt32BE(0), 0x00010000, "TrueType sfnt header");

// resvg must actually draw text with it: render once with and once without the font.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="30"><text x="2" y="22" font-family="Press Start 2P" font-size="16">ABC</text></svg>`;
const ink = (opts) =>
  new Resvg(svg, opts).render().pixels.reduce((n, v, i) => (i % 4 === 3 && v > 0 ? n + 1 : n), 0);
const fontFiles = fontFilesFor([
  "@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff",
]);
assert.ok(
  ink({ font: { loadSystemFonts: false, fontFiles } }) > 200,
  "text rendered with the font",
);
assert.equal(ink({ font: { loadSystemFonts: false } }), 0, "no font, no text");
console.log("woff: converted font renders in resvg");
