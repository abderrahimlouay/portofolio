import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// The public origin. No domain yet: set SITE_URL to the workers.dev URL in the Cloudflare build
// environment. It feeds canonical URLs, Open Graph, JSON-LD, the sitemap and RSS.
const site = process.env.SITE_URL ?? "http://localhost:4321";

export default defineConfig({
  site,
  trailingSlash: "always",
  // Static by default. Only routes that opt out with `prerender = false` (contact form, OAuth)
  // run in the Worker.
  output: "static",
  adapter: cloudflare({
    // Optimise images with sharp at build time only; nothing image-related runs in the Worker.
    imageService: "compile",
  }),
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes("/styleguide/") && !page.includes("/admin/"),
    }),
  ],
  build: {
    // Small stylesheets are inlined into <head>, which removes a render-blocking request.
    inlineStylesheets: "auto",
  },
});
