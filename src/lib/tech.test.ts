import assert from "node:assert/strict";
import { neighbours, techIndex, techSlug } from "./tech.ts";

assert.equal(techSlug("Docker Compose"), "docker-compose");
assert.equal(techSlug("Node.js"), "node-js");
assert.equal(techSlug("C"), "c");
assert.equal(techSlug("C++"), "c++");
assert.equal(techSlug(" Linux namespaces "), "linux-namespaces");

const idx = techIndex([
  ["FastAPI", "React"],
  ["FastAPI", "Go"],
  ["react", "C", "C"],
]);
assert.deepEqual(
  idx.map((t) => [t.name, t.count]),
  [
    ["FastAPI", 2],
    ["React", 2],
    ["C", 1],
    ["Go", 1],
  ],
  "most used first, case-insensitive merge, duplicates within a stack counted once",
);

assert.deepEqual(neighbours(["a", "b", "c"], 0), { prev: undefined, next: "b" });
assert.deepEqual(neighbours(["a", "b", "c"], 1), { prev: "a", next: "c" });
assert.deepEqual(neighbours(["a", "b", "c"], 2), { prev: "b", next: undefined });

console.log("tech: slugs, index and neighbours ok");
