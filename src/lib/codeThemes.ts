/**
 * Syntax-highlighting themes for code blocks, adjusted so every token colour passes WCAG AA
 * (4.5:1) on our code backgrounds. Colours that fall short are darkened (light theme) or
 * lightened (dark theme) step by step until they pass, so the theme keeps its character.
 */
import catppuccinMocha from "@shikijs/themes/catppuccin-mocha";
import githubLightHc from "@shikijs/themes/github-light-high-contrast";
import { contrast } from "./contrast.ts";

/** Must match --code-bg in tokens.css (light / dark). */
export const codeBg = { light: "#efe4cc", dark: "#151d63" } as const;

const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, "0");
function mix(hex: string, toward: number, t: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${c.map((v) => hex2(v + (toward - v) * t)).join("")}`;
}

/** The nearest colour to `hex` (same hue, darker or lighter) with at least `min` contrast. */
export function ensureContrast(hex: string, bg: string, mode: "light" | "dark", min = 4.5): string {
  const base = hex.slice(0, 7).toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(base) || contrast(base, bg) >= min) return hex;
  const alpha = hex.length === 9 ? hex.slice(7) : "";
  for (let t = 0.05; t <= 1; t += 0.05) {
    const c = mix(base, mode === "light" ? 0 : 255, t);
    if (contrast(c, bg) >= min) return c + alpha;
  }
  return mode === "light" ? "#000000" : "#ffffff";
}

type Theme = typeof githubLightHc;
function accessible(theme: Theme, name: string, mode: "light" | "dark"): Theme {
  const bg = codeBg[mode];
  const fix = (c?: string) => (c ? ensureContrast(c, bg, mode) : c);
  return {
    ...theme,
    name,
    colors: {
      ...theme.colors,
      "editor.background": bg,
      "editor.foreground": fix(theme.colors?.["editor.foreground"]),
    },
    tokenColors: theme.tokenColors?.map((tc) => ({
      ...tc,
      settings: { ...tc.settings, foreground: fix(tc.settings?.foreground) },
    })),
  } as Theme;
}

export const codeThemes = {
  light: accessible(githubLightHc, "site-light", "light"),
  dark: accessible(catppuccinMocha as Theme, "site-dark", "dark"),
};
