/**
 * Every text/background pair the design uses must pass WCAG AA (4.5:1 for text, 3:1 for
 * non-text UI such as the ▶ marker and input borders), in BOTH themes. Reads tokens.css directly.
 * Add a row here whenever a component puts a new token on a new background.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contrast, type Mode, resolveTokens } from "../lib/contrast.ts";

const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");

const TEXT = 4.5;
const UI = 3;

// [foreground token, background token, minimum ratio]
const pairs: [string, string, number][] = [
  // page
  ...["--text", "--text-muted", "--heading", "--link", "--success", "--danger"].map(
    (fg) => [fg, "--bg", TEXT] as [string, string, number],
  ),
  // raised surface (inputs, chips, table heads)
  ...["--text", "--text-muted", "--heading", "--link", "--danger"].map(
    (fg) => [fg, "--surface", TEXT] as [string, string, number],
  ),
  // panels: text can land anywhere on the gradient, so check all three stops
  ...["--panel-text", "--panel-muted", "--panel-heading", "--panel-link"].flatMap((fg) =>
    ["--panel-1", "--panel-2", "--panel-3"].map((bg) => [fg, bg, TEXT] as [string, string, number]),
  ),
  // code
  ["--code-text", "--code-bg", TEXT],
  ["--link", "--code-bg", TEXT],
  // fixed fills: buttons, badges, chips
  ["--on-light-fill", "--fill-gold", TEXT],
  ["--on-light-fill", "--fill-cyan", TEXT],
  ["--on-light-fill", "--fill-green", TEXT],
  ["--on-dark-fill", "--fill-red", TEXT],
  ["--on-dark-fill", "--fill-navy", TEXT],
  ["--on-dark-fill", "--fill-slate", TEXT],
  // non-text UI: marker / focus ring, rules and input borders, panel frame
  ["--marker", "--bg", UI],
  ["--marker", "--surface", UI],
  ["--panel-marker", "--panel-1", UI],
  ["--panel-marker", "--panel-3", UI],
  ["--rule", "--bg", UI],
  ["--rule", "--surface", UI],
  ["--panel-border", "--bg", UI],
];

let failures = 0;
for (const mode of ["dark", "light"] as Mode[]) {
  const t = resolveTokens(css, mode);
  for (const [fg, bg, min] of pairs) {
    const a = t.get(fg);
    const b = t.get(bg);
    assert.ok(a, `${mode}: token ${fg} did not resolve to a colour`);
    assert.ok(b, `${mode}: token ${bg} did not resolve to a colour`);
    const ratio = contrast(a, b);
    if (ratio < min) {
      failures++;
      console.error(`  ✗ ${mode}: ${fg} ${a} on ${bg} ${b} = ${ratio.toFixed(2)} (needs ${min})`);
    }
  }
}
assert.equal(failures, 0, `${failures} contrast pair(s) fail WCAG AA`);
console.log(`contrast: ${pairs.length * 2} pairs pass AA in light and dark`);
