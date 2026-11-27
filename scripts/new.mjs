// pnpm new:post "Title" [--ar]    → src/content/blog/<lang>/<slug>.mdx
// pnpm new:project "Name" [--ar]  → src/content/projects/<lang>/<slug>.md
// Both start as `draft: true`; set it to false (or untick Draft in /admin) to publish.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

/** URL slug from a title; non-Latin titles fall back to "<kind>-<date>". */
export function slugify(title, kind, date) {
  const s = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .replace(/-$/, "");
  return s || `${kind}-${date}`;
}

const q = (s) => JSON.stringify(s);

export function template(kind, title, date, slug) {
  if (kind === "post")
    return `---
title: ${q(title)}
description: "One or two sentences for the article list, search results and link previews."
date: ${date}
category: Engineering # Engineering | Bioinformatics | Notes | Tutorial
tags: []
translationKey: ${slug}
draft: true
---

Start writing here. Use \`## Headings\` (three or more add a table of contents).

<Callout type="tip">Callout and Figure work without imports.</Callout>
`;
  return `---
title: ${q(title)}
summary: "One line for the project card (max 200 characters)."
date: ${date}
translationKey: ${slug}
featured: false
status: in-progress # completed | in-progress | archived
icon: folder # any name from icons/
tech: [Python]
role: ""
features: []
# challenge: >-
# solution: >-
# architecture: >-
learned: []
# repoUrl: https://github.com/...
# demoUrl: https://...
draft: true
---

What the project is and why it exists, in a short paragraph.
`;
}

export function create(kind, title, { lang = "en", root = process.cwd(), now = new Date() } = {}) {
  if (!["post", "project"].includes(kind)) throw new Error(`Unknown kind "${kind}"`);
  if (!title?.trim()) throw new Error(`Usage: pnpm new:${kind} "Title" [--ar]`);
  const date = now.toISOString().slice(0, 10);
  const slug = slugify(title, kind, date.replaceAll("-", ""));
  const file =
    kind === "post"
      ? join(root, "src/content/blog", lang, `${slug}.mdx`)
      : join(root, "src/content/projects", lang, `${slug}.md`);
  if (existsSync(file)) throw new Error(`${relative(root, file)} already exists`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, template(kind, title.trim(), date, slug));
  return file;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [kind, ...rest] = process.argv.slice(2);
  const lang = rest.includes("--ar") ? "ar" : "en";
  const title = rest.filter((a) => a !== "--ar").join(" ");
  try {
    const file = create(kind, title, { lang });
    console.log(`Created ${relative(process.cwd(), file)} (draft: true)`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
