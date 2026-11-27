import assert from "node:assert/strict";
import { hashtags, linkedInText, xLength, xText } from "./announce.ts";

assert.deepEqual(hashtags(["Linux namespaces", "scikit-learn", "Go", "go", "C++", "x", "y"]), [
  "#LinuxNamespaces",
  "#ScikitLearn",
  "#Go",
  "#C",
]);
const a = {
  kind: "post" as const,
  title: "What I learned building a container engine in Go",
  summary: "Namespaces, cgroups and a new root filesystem. ".repeat(8).trim(),
  url: "https://example.workers.dev/blog/container-engine-in-go/",
  tags: ["Go", "Linux", "Containers"],
};
const li = linkedInText(a);
assert.ok(li.startsWith("New article: What I learned"));
assert.ok(li.includes(a.url) && li.includes("#Go #Linux #Containers"));

const x = xText(a);
assert.ok(xLength(x) <= 280, `X text fits (${xLength(x)})`);
assert.ok(x.includes(a.url), "link kept");
assert.ok(x.includes("…"), "long summaries are shortened");
assert.equal(xLength("see https://a.very.long/url/that/is/long"), 4 + 23);
assert.ok(linkedInText({ ...a, kind: "project" }, "ar").startsWith("مشروع جديد"));
console.log("announce: hashtags, LinkedIn and X text ok");
