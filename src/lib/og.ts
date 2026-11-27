/**
 * Open Graph cards (1200×630) as SVG strings, rendered to PNG by ogRender.ts with resvg.
 * Shared by scripts/avatar.mjs (the default card) and src/pages/og/ (one card per post and
 * project). Pure string building, so it can be unit-tested without resvg.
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

interface TextOpts {
  size: number;
  family: string;
  fill: string;
  weight?: number;
  shadow?: boolean;
}
/** One line of text with the panel's 3px hard shadow. */
export function ogText(x: number, y: number, content: string, o: TextOpts): string {
  const t = (tx: number, ty: number, fill: string) =>
    `<text x="${tx}" y="${ty}" font-family="${o.family}" font-size="${o.size}" ` +
    `font-weight="${o.weight ?? 400}" fill="${fill}"><tspan>${esc(content)}</tspan></text>`;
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

/** Pick the largest title size whose wrapped text fits in the box. */
export function fitTitle(title: string, boxWidth: number, maxLines: number, sizes = [36, 30, 26]) {
  for (const size of sizes) {
    const lines = wrap(title, Math.floor(boxWidth / size), maxLines + 1);
    if (lines.length <= maxLines) return { size, lines };
  }
  const size = sizes.at(-1)!;
  return { size, lines: wrap(title, Math.floor(boxWidth / size), maxLines) };
}

export interface CardInput {
  /** small label above the title, e.g. "Article · Engineering" or "Project" */
  kicker: string;
  title: string;
  name: string;
  host: string;
  layers: readonly Layer[];
}

/** A post or project card: portrait on the left, a panel with kicker, title, name and host. */
export function contentCard(c: CardInput): string {
  const px = 380;
  const pw = 760;
  const py = 110;
  const ph = 410;
  const { size, lines } = fitTitle(c.title, pw - 96, 4);
  const lineH = Math.round(size * 1.55);
  const titleTop = py + 120;
  const footer = [c.name, c.host].filter(Boolean).join("  ·  ");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}" viewBox="0 0 ${OG_W} ${OG_H}">` +
    ogBackground() +
    ogPortrait(c.layers, 52, 173, 4) +
    ogPanel(px, py, pw, ph) +
    ogText(px + 48, py + 68, c.kicker, {
      size: 26,
      family: "IBM Plex Sans",
      fill: "#ffeec8",
      weight: 600,
    }) +
    lines
      .map((line, i) =>
        ogText(px + 48, titleTop + i * lineH + size, line, {
          size,
          family: "Press Start 2P",
          fill: "#ffffff",
        }),
      )
      .join("") +
    ogText(px + 48, py + ph - 44, footer, { size: 24, family: "IBM Plex Sans", fill: "#c8fbfd" }) +
    "</svg>"
  );
}
