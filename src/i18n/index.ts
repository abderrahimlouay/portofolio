import { ar } from "./ar.ts";
import { en, type UiKey } from "./en.ts";

/**
 * Locales the site is built in. English is the default and lives at `/`; every other locale lives
 * under `/<locale>/`. Pages live in src/pages/[...lang]/: the `lang` param is empty for English
 * and "ar" for Arabic, so one file serves both /about/ and /ar/about/.
 */
export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

const dictionaries: Record<Locale, Record<UiKey, string>> = { en, ar };

/** The `[...lang]` route param for a locale (undefined for the default locale). */
export const langParam = (locale: Locale): string | undefined =>
  locale === defaultLocale ? undefined : locale;

/** The locale for a `[...lang]` route param, or undefined if it isn't one of ours. */
export function localeFromParam(lang: string | undefined): Locale | undefined {
  if (lang === undefined || lang === "") return defaultLocale;
  return (locales as readonly string[]).includes(lang) && lang !== defaultLocale
    ? (lang as Locale)
    : undefined;
}

/** getStaticPaths() for a page that only varies by language. */
export const localePaths = () =>
  locales.map((locale) => ({ params: { lang: langParam(locale) }, props: { locale } }));

/** The same page in another locale: "/ar/blog/x/" → "/blog/x/" (en), "/about/" → "/ar/about/". */
export function switchLocale(pathname: string, to: Locale): string {
  const from = localeFromPath(pathname);
  const bare = from === defaultLocale ? pathname : pathname.slice(from.length + 1) || "/";
  return localePath(to, bare);
}

/**
 * Where the language switch points. `translations` lists the pages that really are this page in
 * another language (they also become hreflang links). Without one, the switch goes to the same
 * section in the other language (/ar/blog/x/ → /blog/), so it never leads to a 404.
 */
export function switchHref(
  pathname: string,
  to: Locale,
  translations: Partial<Record<Locale, string>>,
): string {
  const exact = translations[to];
  if (exact) return exact;
  const bare = switchLocale(pathname, defaultLocale);
  const section = bare.split("/")[1];
  return localePath(to, section ? `/${section}/` : "/");
}

/** The other language of a two-language site. */
export const otherLocale = (locale: Locale): Locale => (locale === "en" ? "ar" : "en");

/** Text direction for a locale. */
export const dirOf = (locale: string): "ltr" | "rtl" => (locale === "ar" ? "rtl" : "ltr");

/** BCP-47 tag used for Intl formatting and og:locale. */
export const intlLocale: Record<string, string> = { en: "en-US", ar: "ar-DZ" };

export type Vars = Record<string, string | number>;

/** Typed translator for one locale: t("nav.home"), t("footer.copyright", { year, name }). */
export function useT(locale: Locale) {
  const dict = dictionaries[locale];
  return (key: UiKey, vars?: Vars): string => {
    const text = dict[key] ?? en[key];
    return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => String(vars[k] ?? m)) : text;
  };
}

/** Keys that have plural forms: "count.projects" for "count.projects.one" / ".other" / … */
export type PluralBase = UiKey extends infer K ? (K extends `${infer B}.other` ? B : never) : never;

/**
 * Plural-aware translator: tn("count.projects", 7) → "7 projects". Picks the CLDR category from
 * Intl.PluralRules (one/two/few/many/other; Arabic uses all of them) and falls back to "other".
 * Numbers use Western digits in every locale.
 */
export function useTn(locale: Locale) {
  const dict = dictionaries[locale] as Record<string, string>;
  const rules = new Intl.PluralRules(intlLocale[locale]);
  const nf = new Intl.NumberFormat(intlLocale[locale], { numberingSystem: "latn" });
  return (base: PluralBase, count: number): string => {
    const text = dict[`${base}.${rules.select(count)}`] ?? dict[`${base}.other`] ?? base;
    return text.replace("{count}", nf.format(count));
  };
}

/** Dates in the page language, always with Western digits. */
export function formatDate(
  locale: Locale,
  date: Date,
  style: "long" | "medium" = "medium",
): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    dateStyle: style,
    numberingSystem: "latn",
    timeZone: "UTC",
  }).format(date);
}

/** Prefix an absolute site path with the locale segment (none for the default locale). */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return locale === defaultLocale ? clean : `/${locale}${clean === "/" ? "/" : clean}`;
}

/** Read the locale from a URL pathname (`/ar/blog/` → "ar"); unknown prefixes mean default. */
export function localeFromPath(pathname: string): Locale {
  const seg = pathname.split("/")[1] ?? "";
  return (locales as readonly string[]).includes(seg) ? (seg as Locale) : defaultLocale;
}

export type { UiKey };

/** All plural forms of a key, e.g. { one: "{count} result", other: "{count} results" }, for client scripts. */
export function pluralForms(locale: Locale, base: PluralBase): Record<string, string> {
  const dict = dictionaries[locale] as Record<string, string>;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(dict))
    if (k.startsWith(`${base}.`)) out[k.slice(base.length + 1)] = v;
  return out;
}
