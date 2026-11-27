/**
 * One 1200×630 social image per project and per post, rendered at build time with resvg:
 * /og/projects/<slug>.png and /og/blog/<slug>.png (Arabic pages get /og/ar/… in Stage 5).
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { avatarLayers } from "@/avatar/generated.ts";
import { site } from "@/config/site.ts";
import { useT } from "@/i18n/index.ts";
import { getPosts, getProjects, slugOf } from "@/lib/content.ts";
import { contentCard } from "@/lib/og.ts";
import { renderPng } from "@/lib/ogRender.ts";

interface Props {
  kicker: string;
  title: string;
}

export const getStaticPaths = (async () => {
  const t = useT("en");
  const projects = (await getProjects("en")).map((p) => ({
    params: { path: `projects/${slugOf(p)}` },
    props: { kicker: t("kind.project"), title: p.data.title },
  }));
  const posts = (await getPosts("en")).map((p) => ({
    params: { path: `blog/${slugOf(p)}` },
    props: { kicker: `${t("kind.post")} · ${p.data.category}`, title: p.data.title },
  }));
  return [...projects, ...posts];
}) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = ({ props, site: url }) => {
  const host = process.env.SITE_URL && url ? url.host : "";
  const svg = contentCard({ ...props, name: site.name, host, layers: avatarLayers.neutral });
  return new Response(renderPng(svg), { headers: { "Content-Type": "image/png" } });
};
