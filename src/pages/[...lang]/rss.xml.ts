/**
 * /rss.xml: articles and projects, newest first. The Telegram announce job reads this feed
 * (scripts/announce.mjs), so every item needs a stable, unique link.
 */
import rss from "@astrojs/rss";
import type { APIRoute, GetStaticPaths } from "astro";
import { nameIn } from "@/config/site.ts";
import { type Locale, localePaths, useT } from "@/i18n/index.ts";
import { getPosts, getProjects, postHref, projectHref } from "@/lib/content.ts";
import { newestFirst } from "@/lib/updates.ts";

export const getStaticPaths = (() => localePaths()) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ site: base, props }) => {
  const { locale } = props as { locale: Locale };
  const t = useT(locale);
  const posts = (await getPosts(locale)).map((p) => ({
    title: p.data.title,
    description: p.data.description,
    link: postHref(locale, p),
    date: p.data.date,
    categories: [t("kind.post"), t(`category.${p.data.category}`), ...p.data.tags],
  }));
  const projects = (await getProjects(locale)).map((p) => ({
    title: p.data.title,
    description: p.data.summary,
    link: projectHref(locale, p),
    date: p.data.date,
    categories: [t("kind.project"), ...p.data.tech],
  }));
  return rss({
    title: `${nameIn(locale)} · ${t("site.tagline")}`,
    description: t("home.pitch"),
    site: base ?? "http://localhost:4321",
    items: newestFirst([...posts, ...projects]).map((x) => ({
      title: x.title,
      description: x.description,
      link: x.link,
      pubDate: x.date,
      categories: x.categories,
    })),
    customData: `<language>${locale}</language>`,
    trailingSlash: true,
  });
};
