/**
 * Collection queries, per language. Drafts are hidden everywhere unless SHOW_DRAFTS=1 is set
 * (e.g. `SHOW_DRAFTS=1 pnpm dev` to preview unpublished work).
 */
import { type CollectionEntry, getCollection } from "astro:content";
import { type Locale, localePath, locales } from "@/i18n/index.ts";
import { readingMinutes } from "./readingTime.ts";
import { featuredFirst, newestFirst, splitId, type UpdateItem } from "./updates.ts";

export type Project = CollectionEntry<"projects">;
export type Post = CollectionEntry<"blog">;

const showDrafts = process.env.SHOW_DRAFTS === "1";

export const langOf = (e: Project | Post): string => e.data.lang ?? splitId(e.id).lang;
export const slugOf = (e: Project | Post): string => splitId(e.id).slug;

export const projectHref = (locale: Locale, e: Project) =>
  localePath(locale, `/projects/${slugOf(e)}/`);
export const postHref = (locale: Locale, e: Post) => localePath(locale, `/blog/${slugOf(e)}/`);

/** The generated social image for a post or project (src/pages/og/): /og/[ar/]blog/<slug>.png */
export const ogImageOf = (locale: Locale, kind: "blog" | "projects", e: Post | Project) =>
  `/og/${locale === "en" ? "" : `${locale}/`}${kind}/${slugOf(e)}.png`;

/** Projects in one language: featured first, then newest first. */
export async function getProjects(locale: Locale): Promise<Project[]> {
  const all = await getCollection(
    "projects",
    (e) => langOf(e) === locale && (showDrafts || !e.data.draft),
  );
  return featuredFirst(all, (e) => e.data);
}

/** Blog posts in one language, newest first. */
export async function getPosts(locale: Locale): Promise<Post[]> {
  const all = await getCollection(
    "blog",
    (e) => langOf(e) === locale && (showDrafts || !e.data.draft),
  );
  return newestFirst(all, (e) => e.data);
}

/** What links translations together: `translationKey`, or the slug when there is none. */
export const keyOf = (e: Project | Post): string => e.data.translationKey ?? slugOf(e);

/**
 * The published versions of a post or project in each language, as site paths (for hreflang and
 * the language switch). A language without a translation is simply missing.
 */
export async function translationsOf(
  kind: "blog" | "projects",
  entry: Project | Post,
): Promise<Partial<Record<Locale, string>>> {
  const key = keyOf(entry);
  const out: Partial<Record<Locale, string>> = {};
  for (const locale of locales) {
    const list: (Project | Post)[] =
      kind === "blog" ? await getPosts(locale) : await getProjects(locale);
    const match = list.find((e) => keyOf(e) === key);
    if (match)
      out[locale] =
        kind === "blog" ? postHref(locale, match as Post) : projectHref(locale, match as Project);
  }
  return out;
}

export const minutesOf = (e: Post): number => readingMinutes(e.body ?? "");

export function toUpdates(locale: Locale, projects: Project[], posts: Post[]) {
  const p: UpdateItem[] = projects.map((e) => ({
    kind: "project",
    title: e.data.title,
    summary: e.data.summary,
    href: projectHref(locale, e),
    date: e.data.date,
  }));
  const b: UpdateItem[] = posts.map((e) => ({
    kind: "post",
    title: e.data.title,
    summary: e.data.description,
    href: postHref(locale, e),
    date: e.data.date,
  }));
  return { projects: p, posts: b };
}
