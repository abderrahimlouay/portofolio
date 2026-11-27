import assert from "node:assert/strict";
import { dirOf, formatDate, localeFromPath, localePath, useT, useTn } from "./index.ts";

const t = useT("en");
assert.equal(t("nav.home"), "Home");
assert.equal(t("footer.copyright", { year: 2026, name: "Abderrahim" }), "© 2026 Abderrahim");
assert.equal(t("footer.copyright", { year: 2026 }), "© 2026 {name}", "missing vars stay visible");
assert.equal(localePath("en", "/blog/"), "/blog/");
assert.equal(localePath("en", "about/"), "/about/");
assert.equal(localeFromPath("/blog/x/"), "en");
assert.equal(dirOf("ar"), "rtl");
assert.equal(dirOf("en"), "ltr");
const tn = useTn("en");
assert.equal(tn("count.projects", 1), "1 project");
assert.equal(tn("count.projects", 7), "7 projects");
assert.equal(tn("count.minutes", 5), "5 min read");
assert.equal(formatDate("en", new Date("2026-11-27T00:00:00Z")), "Nov 27, 2026");
console.log("i18n: ok");
