/**
 * Pure helpers for listing content, kept free of `astro:content` so they can be unit-tested.
 * lib/content.ts feeds them real collection entries.
 */
export interface Dated {
  date: Date;
}

export interface Sortable extends Dated {
  title: string;
  featured?: boolean;
}

const identity = <T,>(x: T) => x as unknown as Sortable;

/** Newest first; ties broken by title so the order is stable between builds. */
export function newestFirst<T>(items: readonly T[], get: (x: T) => Sortable = identity): T[] {
  return [...items].sort((x, y) => {
    const a = get(x);
    const b = get(y);
    return b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title);
  });
}

export interface UpdateItem {
  kind: "project" | "post";
  title: string;
  summary: string;
  href: string;
  date: Date;
}

/** The `limit` newest posts and projects, mixed. */
export function latestUpdates(
  projects: readonly UpdateItem[],
  posts: readonly UpdateItem[],
  limit = 3,
): UpdateItem[] {
  return newestFirst([...projects, ...posts]).slice(0, limit);
}

/** Featured projects first (newest first among them), then the rest, newest first. */
export function featuredFirst<T>(items: readonly T[], get: (x: T) => Sortable = identity): T[] {
  const sorted = newestFirst(items, get);
  return [...sorted.filter((p) => get(p).featured), ...sorted.filter((p) => !get(p).featured)];
}

/** "en/omicvision" → { lang: "en", slug: "omicvision" } */
export function splitId(id: string): { lang: string; slug: string } {
  const i = id.indexOf("/");
  return i === -1 ? { lang: "en", slug: id } : { lang: id.slice(0, i), slug: id.slice(i + 1) };
}
