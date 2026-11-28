/**
 * Open Graph cards (1200×630) as SVG strings, rendered to PNG by ogRender.ts with resvg.
 * Shared by scripts/avatar.mjs (the default card) and src/pages/og/ (one card per post and
 * project). Pure string building, so it can be unit-tested without resvg.
 *
 * Arabic cards are mirrored (portrait on the right, text aligned right). resvg shapes Arabic but
 * lays a line out left to right, so Latin words inside Arabic ("Go", "SHAP") land on the wrong
 * side. Wrapping RTL text in RLE…PDF (U+202B…U+202C) fixes the order.
 *
 * resvg also picks one font file per family and weight, and its fallback for missing glyphs
 * ignores the family list. Handjet's Arabic and Latin files share a family name, so mixed lines
 * are split into script runs (`scriptRuns`) and each run names its own face.
 */
import { mountainColors, ridge, ridgePath, skyBands, stars } from "./scene.ts";

export type Layer = readonly [fill: string, d: string];

export const OG_W = 1200;
export const OG_H = 630;

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Sunset background: sky bands, stars, two mountain ridges. */
export function ogBackground(W = OG_W, H = OG_H): string {
  const band = Math.ceil(H / 2 / skyBands.length / 6) * 6;
  let s = skyBands
    .map((c, i) => `<rect y="${i * band}" width="${W}" height="${band + 1}" fill="${c}"/>`)
    .join("");
  s += `<rect y="${skyBands.length * band}" width="${W}" height="${H}" fill="${skyBands.at(-1)}"/>`;
  s += stars(3, 22)
    .map(
      (p) =>
        `<rect x="${Math.round(p.x * W)}" y="${Math.round(p.y * band * 3)}" width="6" height="6" fill="#ffeec8"/>`,
    )
    .join("");
  const cell = 12;
  s += `<path fill="${mountainColors.far}" d="${ridgePath(ridge(11, W / cell, 14, 26), cell, H)}"/>`;
  s += `<path fill="${mountainColors.near}" d="${ridgePath(ridge(29, W / cell, 6, 15), cell, H)}"/>`;
  return s;
}

/** The framed avatar (x, y = top-left of the frame). `layers` come from the 64×64 grid. */
export function ogPortrait(layers: readonly Layer[], x: number, y: number, scale = 5): string {
  const inner = 64 * scale;
  const pad = 14;
  const frame = inner + pad * 2;
  return (
    `<rect x="${x - 3}" y="${y - 3}" width="${frame + 6}" height="${frame + 6}" rx="8" fill="#0b0b1a"/>` +
    `<rect x="${x}" y="${y}" width="${frame}" height="${frame}" rx="6" fill="#e8ecf4"/>` +
    `<rect x="${x + 4}" y="${y + 4}" width="${frame - 8}" height="${frame - 8}" rx="4" fill="#0b0b1a"/>` +
    `<rect x="${x + 6}" y="${y + 6}" width="${frame - 12}" height="${frame - 12}" rx="3" fill="#1f2550"/>` +
    `<g transform="translate(${x + pad} ${y + pad}) scale(${scale})" shape-rendering="crispEdges">` +
    layers.map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join("") +
    "</g>"
  );
}

/** The 16-bit panel: gradient, light frame, dark outline inside and out. */
export function ogPanel(x: number, y: number, w: number, h: number): string {
  return (
    `<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4565cf"/>` +
    `<stop offset=".45" stop-color="#2b3ea6"/><stop offset="1" stop-color="#151d63"/></linearGradient></defs>` +
    `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="10" fill="#0b0b1a"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#e8ecf4"/>` +
    `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="5" fill="#0b0b1a"/>` +
    `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="url(#pg)"/>`
  );
}

export type Dir = "ltr" | "rtl";

export interface Face {
  family: string;
  /** omitted: the run keeps the line's weight */
  weight?: number;
}

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LATIN = /[A-Za-z\u00C0-\u024F]/;

/**
 * Split text into runs of Arabic and non-Arabic script. Characters that belong to neither
 * (spaces, digits, punctuation) stay with the run they follow.
 */
export function scriptRuns(text: string): { arabic: boolean; text: string }[] {
  const runs: { arabic: boolean; text: string }[] = [];
  for (const ch of text) {
    const kind = ARABIC.test(ch) ? true : LATIN.test(ch) ? false : undefined;
    const last = runs.at(-1);
    if (last && (kind === undefined || kind === last.arabic)) last.text += ch;
    else runs.push({ arabic: kind ?? true, text: ch });
  }
  return runs;
}

interface TextOpts {
  size: number;
  family: string;
  fill: string;
  weight?: number;
  shadow?: boolean;
  /** rtl: right-aligned, with RTL embedding marks */
  dir?: Dir;
  /** "end": x is the right edge (implied by rtl; use alone for Latin text on an Arabic card) */
  align?: "start" | "end";
  /** the face for Latin runs inside RTL text (see the note at the top) */
  latin?: Face;
}
/** Right-to-left embedding for resvg (see the note at the top). */
export const rtlText = (s: string) => `\u202B${s}\u202C`;

/** One line of text with the panel's 3px hard shadow. */
export function ogText(x: number, y: number, content: string, o: TextOpts): string {
  const rtl = o.dir === "rtl";
  const end = rtl || o.align === "end";
  const runs =
    rtl && o.latin
      ? scriptRuns(content)
          .map(({ arabic, text }) =>
            arabic
              ? `<tspan>${esc(text)}</tspan>`
              : `<tspan font-family="${o.latin!.family}"${o.latin!.weight ? ` font-weight="${o.latin!.weight}"` : ""}>${esc(text)}</tspan>`,
          )
          .join("")
      : `<tspan>${esc(content)}</tspan>`;
  const body = rtl ? `\u202B${runs}\u202C` : runs;
  const t = (tx: number, ty: number, fill: string) =>
    `<text x="${tx}" y="${ty}"${end ? ` text-anchor="end"` : ""} font-family="${o.family}" ` +
    `font-size="${o.size}" font-weight="${o.weight ?? 400}" fill="${fill}">${body}</text>`;
  return (o.shadow === false ? "" : t(x + 3, y + 3, "#0b0b1a")) + t(x, y, o.fill);
}

/** Split the role line into two balanced lines at a word boundary. */
export function splitRole(line: string): [string, string] {
  const words = line.split(" ");
  let best: [string, string] = [line, ""];
  let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    if (Math.abs(a.length - b.length) < diff)
      [best, diff] = [[a, b], Math.abs(a.length - b.length)];
  }
  return best;
}

/**
 * Greedy word wrap by character count (the pixel font is monospaced, so characters are a fair
 * measure of width). Over-long words are hard-split; text beyond `maxLines` ends with "…".
 */
export function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text
    .trim()
    .split(/\s+/)
    .flatMap((w) => {
      const parts: string[] = [];
      for (let i = 0; i < w.length; i += maxChars) parts.push(w.slice(i, i + maxChars));
      return parts;
    });
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= maxChars) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1]!;
  kept[maxLines - 1] =
    (last.length + 1 > maxChars ? last.slice(0, maxChars - 1).trimEnd() : last) + "…";
  return kept;
}

/**
 * Pick the largest title size whose wrapped text fits in the box. `charWidth` is the average
 * glyph width in ems: 1 for Press Start 2P (monospaced, square), about 0.42 for Handjet.
 */
export function fitTitle(
  title: string,
  boxWidth: number,
  maxLines: number,
  sizes = [36, 30, 26],
  charWidth = 1,
) {
  const chars = (size: number) => Math.floor(boxWidth / (size * charWidth));
  for (const size of sizes) {
    const lines = wrap(title, chars(size), maxLines + 1);
    if (lines.length <= maxLines) return { size, lines };
  }
  const size = sizes.at(-1)!;
  return { size, lines: wrap(title, chars(size), maxLines) };
}

/** Fonts per direction: the Latin pixel face, or Handjet + IBM Plex Sans Arabic. */
export const ogFonts = {
  ltr: {
    display: "Press Start 2P",
    sans: "IBM Plex Sans",
    latinDisplay: { family: "Press Start 2P" },
    latinSans: { family: "IBM Plex Sans" },
    sizes: [36, 30, 26],
    charWidth: 1,
    leading: 1.55,
    displayWeight: 400,
  },
  rtl: {
    display: "Handjet",
    sans: "IBM Plex Sans Arabic",
    /** faces for Latin runs in Arabic lines */
    // the Latin Handjet file names itself "Handjet Medium" (no typographic family), which
    // also keeps it apart from the Arabic file's "Handjet"
    latinDisplay: { family: "Handjet Medium", weight: 400 },
    latinSans: { family: "IBM Plex Sans" },
    sizes: [60, 52, 46],
    charWidth: 0.42,
    leading: 1.25,
    displayWeight: 600,
  },
} as const;

export interface CardInput {
  /** small label above the title, e.g. "Article · Engineering" or "Project" */
  kicker: string;
  title: string;
  name: string;
  host: string;
  layers: readonly Layer[];
  dir?: Dir;
}

/** Portrait frame size for a given scale (64 px grid + padding). */
const frameOf = (scale: number) => 64 * scale + 28;

/**
 * A post or project card: portrait on the left (right in Arabic), a panel with kicker, title,
 * name and host.
 */
export function contentCard(c: CardInput): string {
  const dir = c.dir ?? "ltr";
  const f = ogFonts[dir];
  const rtl = dir === "rtl";
  const pw = 760;
  const px = rtl ? OG_W - 380 - pw : 380;
  const py = 110;
  const ph = 410;
  // text starts 48px inside the panel, from the left or (Arabic) from the right
  const tx = rtl ? px + pw - 48 : px + 48;
  const { size, lines } = fitTitle(c.title, pw - 96, rtl ? 3 : 4, [...f.sizes], f.charWidth);
  const lineH = Math.round(size * f.leading);
  const titleTop = py + (rtl ? 90 : 120);
  const footer = [c.name, c.host].filter(Boolean).join("  ·  ");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}" viewBox="0 0 ${OG_W} ${OG_H}">` +
    ogBackground() +
    ogPortrait(c.layers, rtl ? OG_W - 52 - frameOf(4) : 52, 173, 4) +
    ogPanel(px, py, pw, ph) +
    ogText(tx, py + 68, c.kicker, {
      size: 26,
      family: f.sans,
      fill: "#ffeec8",
      weight: 600,
      dir,
      latin: f.latinSans,
    }) +
    lines
      .map((line, i) =>
        ogText(tx, titleTop + i * lineH + size, line, {
          size,
          family: f.display,
          fill: "#ffffff",
          weight: f.displayWeight,
          dir,
          latin: f.latinDisplay,
        }),
      )
      .join("") +
    ogText(tx, py + ph - 44, footer, {
      size: 24,
      family: f.sans,
      fill: "#c8fbfd",
      dir,
      latin: f.latinSans,
    }) +
    "</svg>"
  );
}

export interface DefaultCardInput {
  logo: string;
  /** the name in the page language, shown under the logo when it differs (Arabic) */
  localName?: string;
  tagline: string;
  affiliations: readonly string[];
  host: string;
  layers: readonly Layer[];
  dir?: Dir;
}

/** The site-wide card (home and pages without their own image): big portrait, name, role. */
export function defaultCard(c: DefaultCardInput): string {
  const dir = c.dir ?? "ltr";
  const f = ogFonts[dir];
  const rtl = dir === "rtl";
  const pw = 640;
  const px = rtl ? OG_W - 492 - pw : 492;
  const tx = rtl ? px + pw - 48 : px + 48;
  const [roleA, roleB] = splitRole(c.tagline);
  const sans = (size: number, fill: string, weight = 400) => ({
    size,
    family: f.sans,
    fill,
    weight,
    dir,
    latin: f.latinSans,
  });
  const latin = { size: 40, family: "Press Start 2P", fill: "#ffeec8" };
  const top = rtl ? 205 : 240;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}" viewBox="0 0 ${OG_W} ${OG_H}">` +
    ogBackground() +
    ogPortrait(c.layers, rtl ? OG_W - 70 - frameOf(5) : 70, 117, 5) +
    ogPanel(px, 135, pw, 360) +
    // the Latin logo keeps its own direction; in Arabic it is right-aligned like the rest
    ogText(tx, top, c.logo, { ...latin, align: rtl ? "end" : "start" }) +
    (c.localName
      ? ogText(tx, top + 58, c.localName, {
          size: 48,
          family: f.display,
          fill: "#ffeec8",
          weight: f.displayWeight,
          dir,
          latin: f.latinDisplay,
        })
      : "") +
    ogText(tx, rtl ? 338 : 318, roleA, sans(32, "#ffffff", 600)) +
    ogText(tx, rtl ? 382 : 362, roleB, sans(32, "#ffffff", 600)) +
    ogText(tx, 430, c.affiliations.join("  ·  "), sans(24, "#f4f6fb")) +
    (c.host
      ? ogText(tx, 466, c.host, {
          size: 16,
          family: "Press Start 2P",
          fill: "#c8fbfd",
          align: rtl ? "end" : "start",
        })
      : "") +
    "</svg>"
  );
}
