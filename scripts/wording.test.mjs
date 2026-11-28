// Guard for the "no game, anywhere" rule: fails if game wording appears in source, content,
// config or UI strings. The font name "Press Start 2P" is the one allowed exception.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const banned =
  /\b(quests?|player ?(1|one)|level(ed)? ?up|lv\.|game ?over|lore|skill ?tree|scoreboard|save ?point|dungeon|transmission|missions?|xp|hp|achievements? unlocked|inventory|loot|boss fight|press start(?! 2p)|insert coin|respawn|high ?score)\b/i;
// Arabic: \b doesn't work for Arabic letters, so these match anywhere in a word (they are specific
// enough not to hit ordinary words). "مهمة" (also "task") and "مستوى" (also "level" in general)
// are deliberately not listed.
const bannedAr =
  /(لعبة|ألعاب|الألعاب|لاعب|مغامرة|نقاط الخبرة|نقاط الصحة|زنزانة|غنائم|انتهت اللعبة|ابدأ اللعب|أعلى نتيجة|الزعيم الأخير|إنجاز مفتوح)/;
const exts = /\.(astro|ts|mjs|md|mdx|json|css|txt|yml|yaml|html)$/;
const skip = new Set([
  "node_modules",
  "dist",
  ".astro",
  ".git",
  ".wrangler",
  ".lighthouse",
  "generated.ts",
]);
const hits = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (exts.test(e.name) && p !== new URL(import.meta.url).pathname) {
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((line, i) => {
          const m = banned.exec(line) ?? bannedAr.exec(line);
          if (m) hits.push(`${relative(root, p)}:${i + 1}  "${m[0]}"`);
        });
    }
  }
};
for (const d of ["src", "public", "icons", "avatar", "scripts"]) {
  try {
    walk(join(root, d));
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
}
assert.equal(hits.length, 0, `game wording found:\n${hits.join("\n")}`);
console.log("wording: no game vocabulary found");
