/** Seeded pixel pattern for placeholder project covers (48×27). */
import { hash, prng } from "./random.ts";

const schemes = [
  ["#151d63", "#2b3ea6", "#4565cf"],
  ["#1f2550", "#5d275d", "#c9475a"],
  ["#0e2f25", "#16643a", "#38b764"],
  ["#2a1030", "#9c2f45", "#ef7d57"],
  ["#10263f", "#1c4fa0", "#73eff7"],
] as const;

export function coverPattern(seed: string, w = 48, h = 27) {
  const n = hash(seed);
  const rnd = prng(n);
  const scheme = schemes[(n >>> 5) % schemes.length] ?? schemes[0];
  const [dark, mid, light] = scheme;
  const angle = rnd() < 0.5 ? 1 : -1;
  const width = 3 + Math.floor(rnd() * 3);
  const paths = new Map<string, string>();
  const add = (c: string, x: number, y: number, len: number) =>
    paths.set(c, (paths.get(c) ?? "") + `M${x} ${y}h${len}v1h-${len}z`);
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < w) {
      const band = Math.floor((x + angle * y + 100) / width) % 2;
      let end = x + 1;
      while (end < w && Math.floor((end + angle * y + 100) / width) % 2 === band) end++;
      add(band ? mid : dark, x, y, end - x);
      x = end;
    }
  }
  for (let i = 0; i < 18; i++) add(light, Math.floor(rnd() * w), Math.floor(rnd() * h), 1);
  return { scheme, layers: [...paths] as [string, string][] };
}
