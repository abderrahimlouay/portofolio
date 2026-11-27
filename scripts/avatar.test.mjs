import assert from "node:assert/strict";
import { buildAvatar, palette, splitRole } from "./avatar.mjs";

const a = buildAvatar(); // throws on wrong size or unknown palette characters
assert.ok(Object.keys(palette).length <= 20, "about 16 colours");
assert.notDeepEqual(a.smile, a.neutral, "smile differs from neutral");
assert.notDeepEqual(a.puzzled, a.neutral, "puzzled differs from neutral");
assert.ok(a.blinkOverlay.join("").replace(/\./g, "").length > 0, "blink overlay changes pixels");
const changed = (g) => g.reduce((n, row, y) => n + [...row].filter((c, x) => c !== a.neutral[y][x]).length, 0);
assert.ok(changed(a.smile) < 40 && changed(a.puzzled) < 60, "expressions are small edits");
assert.deepEqual(splitRole("a bb ccc dd"), ["a bb", "ccc dd"]);
console.log("avatar: grids valid, expressions differ, overlays are small");
