/** schema.org JSON-LD builders (Person, CreativeWork). URLs are made absolute against `site`. */
import { site as siteConfig } from "@/config/site.ts";

const abs = (path: string, base: URL | undefined) => (base ? new URL(path, base).href : path);

export function personLd(base: URL | undefined) {
  const sameAs = [siteConfig.socials.github, siteConfig.socials.linkedin].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": abs("/#person", base),
    name: siteConfig.name,
    alternateName: siteConfig.nameAr,
    jobTitle: "Bioinformatics engineer & software developer",
    url: abs("/", base),
    image: abs("/avatar/avatar-neutral-8x.png", base),
    affiliation: siteConfig.affiliations.map((name) => ({ "@type": "Organization", name })),
    address: { "@type": "PostalAddress", addressCountry: "DZ" },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function creativeWorkLd(
  base: URL | undefined,
  work: { title: string; summary: string; path: string; date: Date; tech: string[] },
) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.title,
    description: work.summary,
    url: abs(work.path, base),
    dateCreated: work.date.toISOString().slice(0, 10),
    keywords: work.tech.join(", "),
    author: { "@id": abs("/#person", base) },
  };
}
