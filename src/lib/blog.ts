/** Blog helpers: category and tag slugs, related posts and the table-of-contents rule. */
import { techIndex, techSlug } from "./tech.ts";

export const categories = ["Engineering", "Bioinformatics", "Notes", "Tutorial"] as const;
export type Category = (typeof categories)[number];

export const categorySlug = (c: string) => techSlug(c);
export const tagSlug = (t: string) => techSlug(t);
/** Tags across posts, most used first (same counting as the project tech filter). */
export const tagIndex = techIndex;

interface Postish {
  id: string;
  data: { category: string; tags: string[]; date: Date };
}

/**
 * Up to `limit` other posts, scored by shared tags (2 each) and same category (1), most
 * similar first, then newest. Posts with nothing in common are not suggested.
 */
export function relatedPosts<T extends Postish>(post: T, all: readonly T[], limit = 3): T[] {
  const tags = new Set(post.data.tags.map(tagSlug));
  return all
    .filter((p) => p.id !== post.id)
    .map((p) => ({
      p,
      score:
        p.data.tags.filter((t) => tags.has(tagSlug(t))).length * 2 +
        (p.data.category === post.data.category ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.data.date.valueOf() - a.p.data.date.valueOf())
    .slice(0, limit)
    .map((x) => x.p);
}

export interface Heading {
  depth: number;
  slug: string;
  text: string;
}
/** The h2/h3 headings to list in the table of contents, or none for short posts. */
export function tocHeadings(headings: readonly Heading[], min = 3): Heading[] {
  const toc = headings.filter((h) => h.depth === 2 || h.depth === 3);
  return toc.filter((h) => h.depth === 2).length >= min ? toc : [];
}
