import assert from "node:assert/strict";
import { categorySlug, relatedPosts, tocHeadings } from "./blog.ts";

assert.equal(categorySlug("Bioinformatics"), "bioinformatics");

const d = (s: string) => new Date(s);
const post = (id: string, category: string, tags: string[], date = "2026-01-01") => ({
  id,
  data: { category, tags, date: d(date) },
});
const a = post("a", "Engineering", ["Go", "Linux"]);
const all = [
  a,
  post("b", "Engineering", [], "2026-03-01"),
  post("c", "Notes", ["go", "linux"]),
  post("d", "Notes", ["Python"]),
  post("e", "Engineering", ["Go"], "2026-02-01"),
];
assert.deepEqual(
  relatedPosts(a, all).map((p) => p.id),
  ["c", "e", "b"],
  "shared tags weigh more than category; unrelated posts are left out",
);
assert.deepEqual(relatedPosts(a, [a]), []);

const h = (depth: number, slug: string) => ({ depth, slug, text: slug });
assert.deepEqual(tocHeadings([h(2, "a"), h(3, "b"), h(2, "c")]), [], "short posts get no TOC");
assert.equal(tocHeadings([h(2, "a"), h(3, "b"), h(2, "c"), h(4, "x"), h(2, "d")]).length, 4);
console.log("blog: related posts and TOC rule ok");
