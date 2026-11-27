/**
 * Site-wide facts. Social links left empty are hidden everywhere (footer, contact, JSON-LD).
 * Fill them in here until the CMS "Site info" collection takes over in the blog stage.
 */
export const site = {
  name: "Abderrahim",
  nameAr: "عبد الرحيم",
  logo: "ABDERRAHIM",
  cv: "/cv.pdf",
  socials: {
    email: "", // e.g. "you@example.com"
    github: "", // e.g. "https://github.com/you"
    linkedin: "", // e.g. "https://www.linkedin.com/in/you/"
  },
  /** Days a post or project shows the "New" badge. */
  newForDays: 14,
} as const;
