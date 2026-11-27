import type { UiKey } from "@/i18n/index.ts";

export interface NavItem {
  key: UiKey;
  path: string;
}

/** Header navigation, in order. Paths are locale-neutral; localePath() adds the prefix. */
export const navItems: readonly NavItem[] = [
  { key: "nav.home", path: "/" },
  { key: "nav.projects", path: "/projects/" },
  { key: "nav.blog", path: "/blog/" },
  { key: "nav.about", path: "/about/" },
  { key: "nav.contact", path: "/contact/" },
];

/** Is `itemPath` the current section? Home matches exactly; others match their subtree. */
export function isCurrent(itemPath: string, pathname: string): boolean {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return itemPath === "/" || /^\/[a-z]{2}\/$/.test(itemPath)
    ? p === itemPath
    : p.startsWith(itemPath);
}
