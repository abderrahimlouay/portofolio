import assert from "node:assert/strict";
import { buildIcons } from "./icons.mjs";

const icons = buildIcons(); // throws on any malformed grid
for (const [name, d] of Object.entries(icons)) assert.ok(d.length > 0, `${name} is empty`);
console.log(`icons: ${Object.keys(icons).length} grids are valid 16×16`);
