/**
 * Site-wide facts. Contact links and the comments switch live in site.json so the editor at
 * /admin can change them ("Site info → Links"). Links left empty are hidden everywhere
 * (footer, contact page, JSON-LD).
 */
import info from "./site.json" with { type: "json" };

export const site = {
  name: "Abderrahim",
  nameAr: "عبد الرحيم",
  logo: "ABDERRAHIM",
  /** path of the CV under public/ (upload it from /admin, or copy it to public/cv.pdf) */
  cv: info.cv || "/cv.pdf",
  /** Proper nouns, shown as-is in every language. */
  affiliations: ["USTHB", "Institut Pasteur d'Algérie"],
  socials: {
    email: info.email,
    github: info.github,
    linkedin: info.linkedin,
  },
  /**
   * Giscus comments under articles (off by default). To turn on: enable Discussions on the
   * GitHub repo, install the giscus app, copy the ids from https://giscus.app into site.json.
   */
  giscus: info.giscus,
  /** Days a post or project shows the "New" badge. */
  newForDays: 14,
} as const;

export type SocialKey = keyof typeof site.socials;

/** The name as shown in a given language ("Abderrahim" / "عبد الرحيم"). */
export const nameIn = (locale: string): string => (locale === "ar" ? site.nameAr : site.name);

/** The filled-in social links, in display order. */
export function socialLinks(): { key: SocialKey; href: string; external: boolean }[] {
  const s = site.socials;
  return [
    ...(s.email ? [{ key: "email" as const, href: `mailto:${s.email}`, external: false }] : []),
    ...(s.github ? [{ key: "github" as const, href: s.github, external: true }] : []),
    ...(s.linkedin ? [{ key: "linkedin" as const, href: s.linkedin, external: true }] : []),
  ];
}
