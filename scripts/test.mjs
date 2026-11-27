// Runs every *.test.ts under src/ and every *.test.mjs under scripts/ with Node's built-in type
// stripping. No framework: a test is a file that throws (or exits non-zero) on failure.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const found = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.test\.(ts|mjs)$/.test(e.name)) found.push(p);
  }
};
walk(join(root, "src"));
walk(join(root, "scripts"));

if (found.length === 0) {
  console.error("No *.test.ts / *.test.mjs files found.");
  process.exit(1);
}
let failed = 0;
for (const file of found.sort()) {
  const r = spawnSync(process.execPath, [file], { stdio: "inherit" });
  const ok = r.status === 0;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${relative(root, file)}`);
}
console.log(`\n${found.length - failed}/${found.length} test files passed.`);
process.exit(failed ? 1 : 0);
