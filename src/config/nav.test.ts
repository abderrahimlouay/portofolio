import assert from "node:assert/strict";
import { isCurrent } from "./nav.ts";

assert.equal(isCurrent("/", "/"), true);
assert.equal(isCurrent("/", "/blog/"), false, "home is not current on other pages");
assert.equal(isCurrent("/blog/", "/blog/my-post/"), true, "section stays current on children");
assert.equal(isCurrent("/blog/", "/blog"), true, "missing trailing slash still matches");
assert.equal(isCurrent("/about/", "/blog/"), false);
assert.equal(isCurrent("/ar/", "/ar/"), true);
assert.equal(isCurrent("/ar/", "/ar/blog/"), false);
console.log("nav: ok");
