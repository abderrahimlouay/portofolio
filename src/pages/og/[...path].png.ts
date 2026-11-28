/**
 * One 1200×630 social image per project and per post, rendered at build time with resvg:
 * /og/projects/<slug>.png and /og/blog/<slug>.png, and /og/ar/… for Arabic (mirrored card).
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { avatarLayers } from "@/avatar/generated.ts";
import { site } from "@/config/site.ts";
import { dirOf, locales, useT } from "@/i18n/index.ts";
import { getPosts, getProjects, slugOf } from "@/lib/content.ts";
import { contentCard } from "@/lib/og.ts";
import { renderPng } from "@/lib/ogRender.ts";

interface Props {
  kicker: string;
  title: string;
  dir: "ltr" | "rtl";
  name: string;
}

export const getStaticPaths = (async () => {
  const all = await Promise.all(
    locales.map(async (locale) => {
      const t = useT(locale);
      const prefix = locale === "en" ? "" : `${locale}/`;
      const common = { dir: dirOf(locale), name: locale === "ar" ? site.nameAr : site.name };
      const projects = (await getProjects(locale)).map((p) => ({
        params: { path: `${prefix}projects/${slugOf(p)}` },
        props: { ...common, kicker: t("kind.project"), title: p.data.title },
      }));
      const posts = (await getPosts(locale)).map((p) => ({
        params: { path: `${prefix}blog/${slugOf(p)}` },
        props: {
          ...common,
          kicker: `${t("kind.post")} · ${t(`category.${p.data.category}`)}`,
          title: p.data.title,
        },
      }));
      return [...projects, ...posts];
    }),
  );
  return all.flat();
}) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = ({ props, site: url }) => {
  const host = process.env.SITE_URL && url ? url.host : "";
  const svg = contentCard({ ...props, host, layers: avatarLayers.neutral });
  return new Response(renderPng(svg), { headers: { "Content-Type": "image/png" } });
};
