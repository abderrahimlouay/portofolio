/** WCAG 2.x relative luminance and contrast ratio for #rrggbb colours. */
export function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) throw new Error(`not a #rrggbb colour: ${hex}`);
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export type Mode = "light" | "dark";

/**
 * Resolve every custom property in tokens.css to a hex colour for one mode.
 * Understands `#hex`, `var(--x)` and `light-dark(<light>, <dark>)`; ignores non-colour tokens.
 */
export function resolveTokens(css: string, mode: Mode): Map<string, string> {
  const raw = new Map<string, string>();
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (m[1] && m[2] && !raw.has(m[1])) raw.set(m[1], m[2].trim());
  }
  const resolve = (value: string, depth = 0): string | undefined => {
    if (depth > 10) return undefined;
    const v = value.trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
    const ld = /^light-dark\((.+),\s*(var\([^)]+\)|#[0-9a-f]{6})\)$/i.exec(v);
    if (ld?.[1] && ld[2]) return resolve(mode === "light" ? ld[1] : ld[2], depth + 1);
    const ref = /^var\((--[\w-]+)\)$/.exec(v);
    if (ref?.[1]) {
      const target = raw.get(ref[1]);
      return target ? resolve(target, depth + 1) : undefined;
    }
    return undefined;
  };
  const out = new Map<string, string>();
  for (const [name, value] of raw) {
    const hex = resolve(value);
    if (hex) out.set(name, hex);
  }
  return out;
}
