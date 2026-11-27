/** Helpers for the projects index (tech filter) and detail pages (previous / next). */

/** "Docker Compose" → "docker-compose", "C" → "c", "Node.js" → "node-js". */
export const techSlug = (name: string): string =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9+#]+/g, "-")
    .replace(/^-|-$/g, "");

export interface TechCount {
  name: string;
  slug: string;
  count: number;
}

/** Every technology used across projects, most used first, then alphabetical. */
export function techIndex(stacks: readonly (readonly string[])[]): TechCount[] {
  const map = new Map<string, TechCount>();
  for (const stack of stacks) {
    for (const name of new Set(stack)) {
      const slug = techSlug(name);
      const entry = map.get(slug) ?? { name, slug, count: 0 };
      entry.count++;
      map.set(slug, entry);
    }
  }
  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, "en", { sensitivity: "base" }),
  );
}

/** The items before and after `index` in a list (undefined at either end). */
export function neighbours<T>(list: readonly T[], index: number): { prev?: T; next?: T } {
  return { prev: index > 0 ? list[index - 1] : undefined, next: list[index + 1] };
}
