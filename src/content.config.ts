import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

/*
 * Content lives in one folder per language: src/content/<collection>/<lang>/<slug>.md(x)
 * → entry id "<lang>/<slug>". The language comes from the folder (see lib/content.ts), so the
 * `lang` frontmatter field is optional and only needed to override it. Translations of the same
 * item share a `translationKey`.
 */
const lang = z.enum(["en", "ar"]).optional();

const pages = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.coerce.date(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** one line for cards and meta descriptions */
      summary: z.string().max(200),
      date: z.coerce.date(),
      lang,
      translationKey: z.string().optional(),
      featured: z.boolean().default(false),
      status: z.enum(["completed", "in-progress", "archived"]),
      /** a pixel icon name for the generated placeholder cover */
      icon: z.string().default("folder"),
      tech: z.array(z.string()).min(1),
      // case-study fields (detail pages, Stage 3)
      role: z.string().optional(),
      duration: z.string().optional(),
      features: z.array(z.string()).default([]),
      challenge: z.string().optional(),
      solution: z.string().optional(),
      architecture: z.string().optional(),
      learned: z.array(z.string()).default([]),
      screenshots: z
        .array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() }))
        .default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      repoUrl: z.url().optional(),
      demoUrl: z.url().optional(),
      draft: z.boolean().default(false),
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(220),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      category: z.enum(["Engineering", "Bioinformatics", "Notes", "Tutorial"]),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      lang,
      translationKey: z.string().optional(),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
    }),
});

export const collections = { pages, projects, blog };
