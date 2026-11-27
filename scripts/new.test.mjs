import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { create, slugify } from "./new.mjs";

assert.equal(slugify("What I learned: Go & Linux!", "post", "20260101"), "what-i-learned-go-linux");
assert.equal(slugify("Écoles d'été", "post", "x"), "ecoles-d-ete");
assert.equal(slugify("شرح SHAP", "post", "20260101"), "shap");
assert.equal(slugify("مقال", "post", "20260101"), "post-20260101");

const root = mkdtempSync(join(tmpdir(), "new-"));
try {
  const now = new Date("2026-02-03T10:00:00Z");
  const f = create("post", "Hello World", { root, now });
  assert.ok(f.endsWith("src/content/blog/en/hello-world.mdx"));
  const text = readFileSync(f, "utf8");
  assert.match(text, /^draft: true$/m);
  assert.match(text, /^date: 2026-02-03$/m);
  assert.throws(() => create("post", "Hello World", { root, now }), /already exists/);
  const p = create("project", "Tiny Tool", { root, now, lang: "ar" });
  assert.ok(p.endsWith("src/content/projects/ar/tiny-tool.md"));
  assert.throws(() => create("post", "  ", { root }), /Usage/);
} finally {
  rmSync(root, { recursive: true });
}
console.log("new: slugs and templates ok");
