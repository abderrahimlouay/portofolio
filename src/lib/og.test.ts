import assert from "node:assert/strict";
import { contentCard, esc, fitTitle, splitRole, wrap } from "./og.ts";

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
console.log("og: wrapping, fitting and escaping ok");
