import assert from "node:assert/strict";
import { dirOf, localeFromPath, localePath, useT } from "./index.ts";

const t = useT("en");
assert.equal(t("nav.home"), "Home");
assert.equal(t("footer.copyright", { year: 2026, name: "Abderrahim" }), "© 2026 Abderrahim");
assert.equal(t("footer.copyright", { year: 2026 }), "© 2026 {name}", "missing vars stay visible");
assert.equal(localePath("en", "/blog/"), "/blog/");
assert.equal(localePath("en", "about/"), "/about/");
assert.equal(localeFromPath("/blog/x/"), "en");
assert.equal(dirOf("ar"), "rtl");
assert.equal(dirOf("en"), "ltr");
console.log("i18n: ok");
