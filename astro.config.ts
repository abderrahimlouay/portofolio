import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { codeThemes } from "./src/lib/codeThemes.ts";

// The public origin. No domain yet: set SITE_URL to the workers.dev URL in the Cloudflare build
// environment. It feeds canonical URLs, Open Graph, JSON-LD, the sitemap and RSS.
// `||`, not `??`: an unset CI variable arrives as an empty string.
const site = process.env.SITE_URL || "http://localhost:4321";

export default defineConfig({
  site,
  trailingSlash: "always",
  // Static by default. Only routes that opt out with `prerender = false` (contact form, OAuth)
  // run in the Worker.
  output: "static",
  // No sessions: nothing here needs server-side state. Without this the Cloudflare adapter turns
  // sessions on and adds a SESSION KV binding, which `wrangler deploy` would create for nothing.
  session: false,
  adapter: cloudflare({
    // Optimise images with sharp at build time only; nothing image-related runs in the Worker.
    imageService: "compile",
    // Prerender static pages in Node, not workerd: the build reads files (CV, fonts) and runs
    // native tools (sharp, resvg). Only on-demand routes run in the Worker.
    prerenderEnvironment: "node",
  }),
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes("/styleguide/") && !page.includes("/admin/"),
      // links /x/ and /ar/x/ as translations of each other (xhtml:link alternates)
      i18n: { defaultLocale: "en", locales: { en: "en", ar: "ar" } },
    }),
  ],
  markdown: {
    // Two syntax themes as CSS variables; prose.css picks one with light-dark(). Both are
    // adjusted so every token colour passes AA on our code background (src/lib/codeThemes.ts).
    shikiConfig: {
      themes: codeThemes,
      defaultColor: false,
    },
  },
  vite: {
    // resvg is a native module: load it from node_modules at build time instead of bundling it.
    ssr: { external: ["@resvg/resvg-js"] },
    plugins: [
      {
        // ...and keep the dev dependency optimiser (client, Worker and prerender environments)
        // from trying to bundle its .node binary.
        name: "exclude-native-deps",
        configEnvironment: () => ({ optimizeDeps: { exclude: ["@resvg/resvg-js"] } }),
      },
    ],
  },
  build: {
    // Small stylesheets are inlined into <head>, which removes a render-blocking request.
    inlineStylesheets: "auto",
  },
});
