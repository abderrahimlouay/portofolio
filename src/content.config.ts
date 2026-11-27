import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import { type IconName, icons } from "./icons/generated.ts";
import { categories } from "./lib/blog.ts";

/*
 * Content lives in one folder per language: src/content/<collection>/<lang>/<slug>.md(x)
 * → entry id "<lang>/<slug>". The language comes from the folder (see lib/content.ts), so the
 * `lang` frontmatter field is optional and only needed to override it. Translations of the same
 * item share a `translationKey`.
 */
const lang = z.enum(["en", "ar"]).optional();
/** One of the pixel icons in icons/*.txt (a typo fails the build instead of drawing nothing). */
const icon = z.enum(Object.keys(icons) as [IconName, ...IconName[]]);
/** A site path ("/projects/") or a full URL. */
const link = z.union([z.string().regex(/^\/[^/]/), z.url()]);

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
      icon: icon.default("folder"),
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
      category: z.enum(categories),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      lang,
      translationKey: z.string().optional(),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
    }),
});

/** The About page, one file per language (src/content/about/<lang>.md). The body is the bio. */
const about = defineCollection({
  loader: glob({ pattern: "[^_]*.{md,mdx}", base: "./src/content/about" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    skills: z.array(z.object({ group: z.string(), icon, items: z.array(z.string()).min(1) })),
    tools: z.array(z.object({ name: z.string(), icon, note: z.string().optional() })),
    highlights: z.array(
      z.object({ title: z.string(), text: z.string(), icon, href: link.optional() }),
    ),
    timeline: z.array(
      z.object({
        period: z.string(),
        title: z.string(),
        place: z.string().optional(),
        text: z.string().optional(),
        kind: z.enum(["education", "work"]),
      }),
    ),
  }),
});

/** The Contact page text and FAQ, one file per language (src/content/contact/<lang>.md). */
const contact = defineCollection({
  loader: glob({ pattern: "[^_]*.{md,mdx}", base: "./src/content/contact" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    faq: z.array(z.object({ question: z.string(), answer: z.string() })),
  }),
});

export const collections = { pages, projects, blog, about, contact };
