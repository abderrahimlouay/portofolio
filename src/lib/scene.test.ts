import assert from "node:assert/strict";
import { hash, prng } from "./random.ts";
import { ridge, ridgePath, stars } from "./scene.ts";

const a = prng(42);
const b = prng(42);
assert.deepEqual([a(), a(), a()], [b(), b(), b()], "same seed, same sequence");
assert.notEqual(hash("omicvision"), hash("taskflow"));
assert.equal(hash("omicvision"), hash("omicvision"));

const r = ridge(7, 40, 3, 9);
assert.equal(r.length, 40);
assert.ok(
  r.every((h) => h >= 3 && h <= 9),
  "heights stay in range",
);
assert.ok(
  r.every((h, i) => i === 0 || Math.abs(h - (r[i - 1] ?? h)) <= 1),
  "steps are one cell",
);
assert.equal(ridgePath([1, 2], 10, 50), "M0 50V40H10V30H20V50Z");
assert.ok(stars(1, 12).every((s) => s.x >= 0 && s.x <= 1 && s.y <= 0.55));
console.log("scene: ok");

import { coverPattern } from "./cover.ts";
const featured = ["omicvision", "taskflow", "mini-container-engine"].map(
  (s) => coverPattern(s).scheme,
);
assert.equal(new Set(featured).size, 3, "featured covers use three different colour schemes");
assert.deepEqual(coverPattern("x"), coverPattern("x"), "covers are deterministic");
