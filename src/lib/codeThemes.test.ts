import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { codeBg, codeThemes, ensureContrast } from "./codeThemes.ts";
import { contrast, resolveTokens } from "./contrast.ts";

// codeBg must stay in sync with --code-bg in tokens.css
const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
for (const mode of ["light", "dark"] as const)
  assert.equal(resolveTokens(css, mode).get("--code-bg")?.toLowerCase(), codeBg[mode], mode);

assert.equal(ensureContrast("#000000", "#ffffff", "light"), "#000000", "passing colours stay");
assert.ok(contrast(ensureContrast("#aaaaaa", "#ffffff", "light"), "#ffffff") >= 4.5);

let checked = 0;
for (const mode of ["light", "dark"] as const) {
  for (const tc of codeThemes[mode].tokenColors ?? []) {
    const fg = tc.settings?.foreground?.slice(0, 7);
    if (!fg || !/^#[0-9a-fA-F]{6}$/.test(fg)) continue;
    assert.ok(contrast(fg, codeBg[mode]) >= 4.5, `${mode} ${fg} on ${codeBg[mode]}`);
    checked++;
  }
}
console.log(`codeThemes: ${checked} token colours pass AA on the code background`);
