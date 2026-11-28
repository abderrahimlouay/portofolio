import assert from "node:assert/strict";
import { contentCard, defaultCard, esc, fitTitle, scriptRuns, splitRole, wrap } from "./og.ts";

assert.deepEqual(splitRole("a bb ccc dd"), ["a bb", "ccc dd"]);
assert.equal(esc(`<a & "b">`), "&lt;a &amp; &quot;b&quot;&gt;");

assert.deepEqual(wrap("one two three four", 9, 3), ["one two", "three", "four"]);
assert.deepEqual(wrap("abcdefghij", 4, 5), ["abcd", "efgh", "ij"], "long words are split");
assert.deepEqual(wrap("aa bb cc dd ee", 5, 2), ["aa bb", "cc d…"], "overflow ends with …");
for (const line of wrap("What I learned building a container engine in Go", 18, 4))
  assert.ok(line.length <= 18, `"${line}" fits`);

const short = fitTitle("TaskFlow", 664, 4);
assert.equal(short.size, 36, "short titles use the largest size");
const long = fitTitle("A very long title ".repeat(6), 664, 4);
assert.ok(long.lines.length <= 4 && long.size < 36, "long titles shrink, then truncate");

const svg = contentCard({
  kicker: "Project",
  title: "A <b> & c",
  name: "N",
  host: "h",
  layers: [],
});
assert.ok(svg.includes("A &lt;b&gt; &amp; c") && !svg.includes("<b>"), "card text is escaped");

// Arabic: script runs, RTL embedding, mirrored layout
assert.deepEqual(scriptRuns("شرح SHAP بمثال"), [
  { arabic: true, text: "شرح " },
  { arabic: false, text: "SHAP " },
  { arabic: true, text: "بمثال" },
]);
assert.deepEqual(
  scriptRuns("2026 · مقال"),
  [{ arabic: true, text: "2026 · مقال" }],
  "neutrals join",
);
const ar = contentCard({
  kicker: "مشروع",
  title: "OmicVision: اكتشاف",
  name: "ع",
  host: "",
  layers: [],
  dir: "rtl",
});
assert.ok(ar.includes("\u202B") && ar.includes("\u202C"), "RTL text is embedded");
assert.ok(ar.includes('text-anchor="end"'), "RTL text is right-aligned");
assert.ok(ar.includes('font-family="Handjet Medium"'), "Latin runs get the Latin face");
assert.ok(
  !contentCard({ kicker: "P", title: "T", name: "N", host: "", layers: [] }).includes("\u202B"),
);
const def = defaultCard({
  logo: "X",
  localName: "ع",
  tagline: "a b",
  affiliations: ["U"],
  host: "",
  layers: [],
  dir: "rtl",
});
assert.ok(
  def.includes(">X<") && !/\u202B[^<]*X/.test(def),
  "the Latin logo is not embedded as RTL",
);
console.log("og: wrapping, fitting and escaping ok; Arabic runs and mirroring ok");
