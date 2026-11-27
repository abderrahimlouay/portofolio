import { en, type UiKey } from "./en.ts";

/**
 * Locales the site is built in. English is the default and lives at `/`; every other locale lives
 * under `/<locale>/`. Arabic is added in the bilingual stage by adding "ar" here plus `ar.ts`.
 */
export const locales = ["en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

const dictionaries: Record<Locale, Record<UiKey, string>> = { en };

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
