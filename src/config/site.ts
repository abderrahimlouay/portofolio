/**
 * Site-wide facts. Social links left empty are hidden everywhere (footer, contact, JSON-LD).
 * Fill them in here until the CMS "Site info" collection takes over in the blog stage.
 */
export const site = {
  name: "Abderrahim",
  nameAr: "عبد الرحيم",
  logo: "ABDERRAHIM",
  cv: "/cv.pdf",
  /** Proper nouns, shown as-is in every language. */
  affiliations: ["USTHB", "Institut Pasteur d'Algérie"],
  socials: {
    email: "", // e.g. "you@example.com"
    github: "https://github.com/abderrahimlouay",
    linkedin: "", // e.g. "https://www.linkedin.com/in/you/"
  },
  /** Days a post or project shows the "New" badge. */
  newForDays: 14,
} as const;

