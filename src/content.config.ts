import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

/**
 * Standalone text pages (privacy, terms). One file per locale: src/content/pages/<lang>/<slug>.md
 * → entry id "<lang>/<slug>". Blog, projects and site info collections arrive in later stages.
 */
const pages = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.coerce.date(),
  }),
});

export const collections = { pages };
