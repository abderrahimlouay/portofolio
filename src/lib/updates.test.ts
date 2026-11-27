import assert from "node:assert/strict";
import { readingMinutes } from "./readingTime.ts";
import { featuredFirst, latestUpdates, newestFirst, splitId, type UpdateItem } from "./updates.ts";

const item = (kind: UpdateItem["kind"], title: string, date: string): UpdateItem => ({
  kind,
  title,
  summary: "",
  href: `/${title}/`,
  date: new Date(date),
});
const projects = [item("project", "a", "2026-01-01"), item("project", "b", "2026-06-01")];
const posts = [item("post", "c", "2026-03-01"), item("post", "d", "2026-11-01")];
assert.deepEqual(
  latestUpdates(projects, posts).map((x) => x.title),
  ["d", "b", "c"],
  "mixed, newest first, limited to 3",
);
assert.deepEqual(latestUpdates(projects, []).length, 2, "works with no posts");
assert.deepEqual(
  newestFirst([item("post", "z", "2026-01-01"), item("post", "y", "2026-01-01")]).map(
    (x) => x.title,
  ),
  ["y", "z"],
  "ties sorted by title",
);
const f = featuredFirst([
  { title: "old-featured", date: new Date("2024-01-01"), featured: true },
  { title: "new", date: new Date("2026-01-01"), featured: false },
  { title: "new-featured", date: new Date("2025-01-01"), featured: true },
]);
assert.deepEqual(
  f.map((x) => x.title),
  ["new-featured", "old-featured", "new"],
);
assert.deepEqual(splitId("ar/shap-luad"), { lang: "ar", slug: "shap-luad" });
assert.deepEqual(splitId("loose"), { lang: "en", slug: "loose" });

assert.equal(readingMinutes("word ".repeat(440)), 2);
assert.equal(readingMinutes("tiny"), 1, "never zero");
assert.equal(readingMinutes("```\n" + "code ".repeat(2000) + "\n```\nhello"), 1, "code ignored");
assert.equal(readingMinutes("كلمة ".repeat(660)), 3, "counts Arabic words");
console.log("updates: ok");
