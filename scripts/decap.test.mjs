// Keeps /admin/config.yml in step with the content schemas (src/content.config.ts).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { categories } from "../src/lib/blog.ts";

const yml = readFileSync(new URL("../public/admin/config.yml", import.meta.url), "utf8");
const options = (name) =>
  new RegExp(`name: ${name},[^\\n]*options: \\[([^\\]]+)\\]`)
    .exec(yml)?.[1]
    .split(",")
    .map((s) => s.trim());

assert.deepEqual(options("category"), [...categories], "blog categories match");
const schema = readFileSync(new URL("../src/content.config.ts", import.meta.url), "utf8");
const status = /status: z\.enum\(\[([^\]]+)\]\)/
  .exec(schema)[1]
  .split(",")
  .map((s) => s.trim().replace(/"/g, ""));
assert.deepEqual(options("status"), status, "project statuses match");
for (const [, file] of yml.matchAll(/^\s+file: (\S+)$/gm))
  assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `${file} exists`);
for (const [, folder] of yml.matchAll(/^\s+folder: (\S+)$/gm))
  assert.ok(existsSync(new URL(`../${folder}`, import.meta.url)), `${folder} exists`);
assert.match(yml, /publish_mode: editorial_workflow/);
for (const page of ["about", "contact"])
  for (const lang of ["en", "ar"])
    assert.match(
      yml,
      new RegExp(`file: src/content/${page}/${lang}\\.md`),
      `${page} (${lang}) is editable`,
    );
console.log("decap: editor config matches the content schemas");
