// The avatar pipeline. Source of truth: avatar/grid-neutral.txt (64×64, one character per pixel),
// avatar/overlay-*.txt (same size; "." keeps the neutral pixel) and avatar/palette.json.
//
// Generates (all git-ignored, rebuilt before dev/build/check):
//   src/avatar/generated.ts            path data for <Avatar> (neutral, smile, puzzled + blink overlay)
//   public/avatar/avatar-<expr>.png     64px (1×), -4x.png (256px), -8x.png (512px)
//   public/favicon.svg, favicon-32.png, favicon-16.png, apple-touch-icon.png (180px)
//   public/og/default.png               1200×630 default social image
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { en } from "../src/i18n/en.ts";
import { site } from "../src/config/site.ts";
import { mountainColors, ridge, ridgePath, skyBands, stars } from "../src/lib/scene.ts";
import { gridToPaths, parseGrid } from "./lib/pixelgrid.mjs";
import { fontFilesFor } from "./lib/woff.mjs";

const SIZE = 64;
const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const write = (p, data) => {
  const url = new URL(p, root);
  mkdirSync(new URL(".", url), { recursive: true });
  writeFileSync(url, data);
};

export const palette = JSON.parse(read("avatar/palette.json"));
const EXPRESSIONS = ["smile", "puzzled", "blink"];

function load(name) {
  const rows = parseGrid(read(`avatar/${name}.txt`), { width: SIZE, height: SIZE, name });
  const unknown = [...new Set(rows.join(""))].filter((c) => c !== "." && !(c in palette));
  if (unknown.length) throw new Error(`${name}: characters not in palette.json: ${unknown.join(" ")}`);
  return rows;
}

/** Neutral grid with an overlay applied ("." in the overlay keeps the neutral pixel). */
const compose = (base, overlay) =>
  base.map((row, y) => [...row].map((c, x) => (overlay[y][x] === "." ? c : overlay[y][x])).join(""));

/** [[hex, pathData], …] in palette order, for SVG output. */
const layers = (rows) =>
  [...gridToPaths(rows)].map(([ch, d]) => [palette[ch], d]).sort((a, b) => a[0].localeCompare(b[0]));

const svgOf = (rows, { viewBox = `0 0 ${SIZE} ${SIZE}`, bg = "" } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" shape-rendering="crispEdges">${bg}` +
  layers(rows).map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join("") +
  "</svg>";

const png = (svg, width, smooth = false) =>
  new Resvg(smooth ? svg.replace('shape-rendering="crispEdges"', "") : svg, {
    fitTo: { mode: "width", value: width },
  })
    .render()
    .asPng();

export function buildAvatar() {
  const neutral = load("grid-neutral");
  const overlays = Object.fromEntries(EXPRESSIONS.map((e) => [e, load(`overlay-${e}`)]));
  return {
    neutral,
    smile: compose(neutral, overlays.smile),
    puzzled: compose(neutral, overlays.puzzled),
    blinkOverlay: overlays.blink,
  };
}

// ---------- Open Graph default image ----------
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Sunset background for 1200×630 cards: sky bands, stars, two mountain ridges. */
export function ogBackground(W = 1200, H = 630) {
  const band = Math.ceil(H / 2 / skyBands.length / 6) * 6;
  let s = skyBands.map((c, i) => `<rect y="${i * band}" width="${W}" height="${band + 1}" fill="${c}"/>`).join("");
  s += `<rect y="${skyBands.length * band}" width="${W}" height="${H}" fill="${skyBands.at(-1)}"/>`;
  s += stars(3, 22)
    .map((p) => `<rect x="${Math.round(p.x * W)}" y="${Math.round(p.y * band * 3)}" width="6" height="6" fill="#ffeec8"/>`)
    .join("");
  const cell = 12;
  s += `<path fill="${mountainColors.far}" d="${ridgePath(ridge(11, W / cell, 14, 26), cell, H)}"/>`;
  s += `<path fill="${mountainColors.near}" d="${ridgePath(ridge(29, W / cell, 6, 15), cell, H)}"/>`;
  return s;
}

export function ogFonts() {
  return fontFilesFor([
    "@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff",
    "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff",
    "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff",
  ]);
}

/** The framed avatar portrait used on OG cards (x, y = top-left of the frame). */
export function ogPortrait(rows, x, y, scale = 5) {
  const inner = SIZE * scale;
  const pad = 14;
  const frame = inner + pad * 2;
  return (
    `<rect x="${x - 3}" y="${y - 3}" width="${frame + 6}" height="${frame + 6}" rx="8" fill="#0b0b1a"/>` +
    `<rect x="${x}" y="${y}" width="${frame}" height="${frame}" rx="6" fill="#e8ecf4"/>` +
    `<rect x="${x + 4}" y="${y + 4}" width="${frame - 8}" height="${frame - 8}" rx="4" fill="#0b0b1a"/>` +
    `<rect x="${x + 6}" y="${y + 6}" width="${frame - 12}" height="${frame - 12}" rx="3" fill="#1f2550"/>` +
    `<g transform="translate(${x + pad} ${y + pad}) scale(${scale})">` +
    layers(rows).map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join("") +
    "</g>"
  );
}

/** The 16-bit panel: gradient, light frame, dark outline inside and out. */
export function ogPanel(x, y, w, h) {
  return (
    `<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4565cf"/>` +
    `<stop offset=".45" stop-color="#2b3ea6"/><stop offset="1" stop-color="#151d63"/></linearGradient></defs>` +
    `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="10" fill="#0b0b1a"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#e8ecf4"/>` +
    `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="5" fill="#0b0b1a"/>` +
    `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="url(#pg)"/>`
  );
}

function defaultOg(neutral) {
  const host = process.env.SITE_URL ? new URL(process.env.SITE_URL).host : "";
  const [roleA, roleB] = splitRole(en["site.tagline"]);
  const text = (x, y, size, family, fill, content, weight = 400) =>
    `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}">` +
    `<tspan>${esc(content)}</tspan></text>`;
  const shadow = (x, y, ...rest) => text(x + 3, y + 3, rest[0], rest[1], "#0b0b1a", rest[3], rest[4]) + text(x, y, ...rest);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">` +
    ogBackground() +
    ogPortrait(neutral, 70, 117, 5) +
    ogPanel(492, 135, 640, 360) +
    shadow(540, 240, 40, "Press Start 2P", "#ffeec8", site.logo) +
    shadow(540, 318, 32, "IBM Plex Sans", "#ffffff", roleA, 600) +
    shadow(540, 362, 32, "IBM Plex Sans", "#ffffff", roleB, 600) +
    shadow(540, 420, 24, "IBM Plex Sans", "#f4f6fb", site.affiliations.join("  ·  ")) +
    (host ? shadow(540, 456, 16, "Press Start 2P", "#c8fbfd", host) : "") +
    "</svg>";
  return new Resvg(svg, {
    font: { loadSystemFonts: false, fontFiles: ogFonts(), defaultFontFamily: "IBM Plex Sans" },
  })
    .render()
    .asPng();
}

/** Split the role line into two balanced lines at a word boundary. */
export function splitRole(line) {
  const words = line.split(" ");
  let best = [line, ""];
  let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    if (Math.abs(a.length - b.length) < diff) [best, diff] = [[a, b], Math.abs(a.length - b.length)];
  }
  return best;
}

// ---------- main ----------
if (import.meta.url === `file://${process.argv[1]}`) {
  const a = buildAvatar();

  const ts = (rows) => JSON.stringify(layers(rows));
  write(
    "src/avatar/generated.ts",
    "// GENERATED by scripts/avatar.mjs from avatar/*.txt. Edit the grids, not this file.\n" +
      "export type Layer = readonly [fill: string, d: string];\n" +
      `export const avatarSize = ${SIZE};\n` +
      `export const avatarLayers = {\n  neutral: ${ts(a.neutral)},\n  smile: ${ts(a.smile)},\n  puzzled: ${ts(a.puzzled)},\n} as const satisfies Record<string, readonly Layer[]>;\n` +
      `/** Only the pixels that change when the eyes close. */\nexport const blinkLayers: readonly Layer[] = ${ts(a.blinkOverlay)};\n` +
      "export type Expression = keyof typeof avatarLayers;\n",
  );

  for (const expr of ["neutral", "smile", "puzzled"]) {
    const svg = svgOf(a[expr]);
    write(`public/avatar/avatar-${expr}.png`, png(svg, 64));
    write(`public/avatar/avatar-${expr}-4x.png`, png(svg, 256));
    write(`public/avatar/avatar-${expr}-8x.png`, png(svg, 512));
  }

  // Favicons: the head, cropped, on a navy tile so the outline reads on dark browser tabs.
  const crop = "12 5 40 40";
  const tile = `<rect x="12" y="5" width="40" height="40" rx="5" fill="#29366f"/>`;
  const fav = svgOf(a.neutral, { viewBox: crop, bg: tile });
  write("public/favicon.svg", fav);
  write("public/favicon-32.png", png(fav, 32, true));
  write("public/favicon-16.png", png(fav, 16, true));

  // Apple touch icon: whole portrait at 2× on the panel gradient, bottom-aligned.
  const touch =
    `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" shape-rendering="crispEdges">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4565cf"/><stop offset="1" stop-color="#151d63"/></linearGradient></defs>` +
    `<rect width="180" height="180" fill="url(#g)"/><g transform="translate(26 52) scale(2)">` +
    layers(a.neutral).map(([f, d]) => `<path fill="${f}" d="${d}"/>`).join("") +
    "</g></svg>";
  write("public/apple-touch-icon.png", png(touch, 180));

  write("public/og/default.png", defaultOg(a.neutral));
  console.log("avatar: expressions, PNGs, favicons and default OG image generated");
}
