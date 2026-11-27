/**
 * The pixel sunset, shared by <SunsetHero> and the Open Graph images so both draw the same scene.
 * Everything is deterministic (seeded), so builds are reproducible.
 */
import { prng } from "./random.ts";

/** Sky bands from the top of the sky down to the horizon. */
export const skyBands = ["#0b0b1f", "#1f2550", "#5d275d", "#c9475a", "#ef7d57"] as const;

/** Mountain layers, far to near. */
export const mountainColors = { far: "#3b2a5e", near: "#1a1636" } as const;

/**
 * Column heights for a mountain ridge: a seeded random walk with a couple of peaks.
 * Heights are in "cells" (one cell = one big pixel), between `min` and `max`.
 */
export function ridge(seed: number, cols: number, min: number, max: number): number[] {
  const rnd = prng(seed);
  const out: number[] = [];
  let h = min + Math.floor(rnd() * (max - min));
  for (let i = 0; i < cols; i++) {
    const step = rnd();
    h += step < 0.4 ? -1 : step > 0.6 ? 1 : 0;
    h = Math.min(max, Math.max(min, h));
    out.push(h);
  }
  return out;
}

/** A stepped SVG path for a ridge, filling down to the bottom of a `width`×`height` box. */
export function ridgePath(heights: number[], cell: number, height: number): string {
  let d = `M0 ${height}`;
  heights.forEach((h, i) => {
    d += `V${height - h * cell}H${(i + 1) * cell}`;
  });
  return `${d}V${height}Z`;
}

/** Star positions as fractions of the sky box (x, y in 0..1) and a twinkle delay index. */
export function stars(seed: number, count: number): { x: number; y: number; delay: number }[] {
  const rnd = prng(seed);
  return Array.from({ length: count }, (_, i) => ({
    x: Math.round(rnd() * 1000) / 1000,
    y: Math.round(rnd() * 550) / 1000, // upper part of the sky only
    delay: i % 4,
  }));
}
