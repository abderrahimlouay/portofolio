import assert from "node:assert/strict";
import { ar } from "./ar.ts";
import { en } from "./en.ts";
import {
  dirOf,
  formatDate,
  localeFromParam,
  localeFromPath,
  localePath,
  localePaths,
  switchLocale,
  useT,
  useTn,
} from "./index.ts";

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

// Arabic
const missing = Object.keys(en).filter((k) => !(k in ar));
assert.deepEqual(missing, [], "every English key has an Arabic string");
for (const [k, v] of Object.entries(ar))
  for (const ph of v.match(/\{\w+\}/g) ?? [])
    assert.ok(
      k.includes(".zero") ||
        k.includes(".one") ||
        k.includes(".two") ||
        (en as Record<string, string>)[k]?.includes(ph) ||
        ph === "{count}",
      `${k}: placeholder ${ph} is not in English`,
    );
assert.equal(useT("ar")("nav.home"), "الرئيسية");
const tna = useTn("ar");
assert.equal(tna("count.projects", 0), "لا مشاريع");
assert.equal(tna("count.projects", 1), "مشروع واحد");
assert.equal(tna("count.projects", 2), "مشروعان");
assert.equal(tna("count.projects", 7), "7 مشاريع");
assert.equal(tna("count.projects", 11), "11 مشروعًا");
assert.equal(tna("count.projects", 100), "100 مشروع");
assert.equal(tna("count.minutes", 5), "5 دقائق قراءة");
assert.match(
  formatDate("ar", new Date("2026-11-27T00:00:00Z"), "long"),
  /^27 .+ 2026$/,
  "Western digits",
);
assert.equal(localePath("ar", "/"), "/ar/");
assert.equal(localePath("ar", "/blog/"), "/ar/blog/");
assert.equal(localeFromPath("/ar/blog/x/"), "ar");
assert.equal(localeFromParam(undefined), "en");
assert.equal(localeFromParam("ar"), "ar");
assert.equal(localeFromParam("en"), undefined, "/en/ is not a route");
assert.equal(localeFromParam("fr"), undefined);
assert.deepEqual(
  localePaths().map((p) => p.params.lang),
  [undefined, "ar"],
);
assert.equal(switchLocale("/blog/x/", "ar"), "/ar/blog/x/");
assert.equal(switchLocale("/ar/blog/x/", "en"), "/blog/x/");
assert.equal(switchLocale("/ar/", "en"), "/");
assert.equal(switchLocale("/", "ar"), "/ar/");
console.log("i18n: ok");
