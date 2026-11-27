/**
 * Ready-to-paste announcement text for a new article or project (used by /admin/announce/
 * and the Telegram job). Plain wording: what it is, two or three lines, the link, hashtags.
 */
export interface Announceable {
  kind: "post" | "project";
  title: string;
  summary: string;
  url: string;
  tags: string[];
}

const LEAD = {
  en: { post: "New article", project: "New project" },
  ar: { post: "مقال جديد", project: "مشروع جديد" },
} as const;

/** "Linux namespaces" → "#LinuxNamespaces", "scikit-learn" → "#ScikitLearn"; max 4. */
export function hashtags(tags: string[], max = 4): string[] {
  const out: string[] = [];
  for (const tag of tags) {
    const words = tag.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    if (!words.length) continue;
    const h = `#${words.map((w) => w[0]!.toUpperCase() + w.slice(1)).join("")}`;
    if (!out.includes(h)) out.push(h);
    if (out.length === max) break;
  }
  return out;
}

export type Locale2 = keyof typeof LEAD;

export function linkedInText(a: Announceable, locale: Locale2 = "en"): string {
  return [
    `${LEAD[locale][a.kind]}: ${a.title}`,
    "",
    a.summary,
    "",
    a.url,
    "",
    hashtags(a.tags).join(" "),
  ]
    .join("\n")
    .trim();
}

/** X counts every link as 23 characters; the whole post must fit in 280. */
export const X_LIMIT = 280;
export const X_LINK = 23;
export function xLength(text: string): number {
  return [...text.replace(/https?:\/\/\S+/g, "x".repeat(X_LINK))].length;
}

export function xText(a: Announceable, locale: Locale2 = "en"): string {
  const tags = hashtags(a.tags, 3).join(" ");
  const head = `${LEAD[locale][a.kind]}: ${a.title}`;
  const build = (summary: string) => [head, summary, a.url, tags].filter(Boolean).join("\n\n");
  let summary = a.summary;
  while (summary && xLength(build(summary)) > X_LIMIT) {
    summary = summary.slice(0, summary.lastIndexOf(" ", summary.length - 2)).trimEnd();
    if (summary && !summary.endsWith("…")) summary = summary.replace(/[.,;:]?$/, "…");
  }
  return build(summary);
}

/** Telegram message (plain text; Telegram builds the link preview from Open Graph). */
export function telegramText(a: Announceable, locale: Locale2 = "en"): string {
  return linkedInText(a, locale);
}
