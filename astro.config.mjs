// @ts-check
import { fileURLToPath } from "node:url";

import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

import { VERCEL_IMAGES_CONFIG } from "./lib/image-config.ts";
import vercelOutputOverrides from "./integrations/vercel-output-overrides.mjs";

export default defineConfig({
  site: "https://iptvnow.ca",
  // Static site; only /api/contact opts out (export const prerender = false).
  output: "static",
  // URLs never end in a slash, as on the Next.js site: /about-us is served
  // directly (200) and /about-us/ redirects to it (308).
  trailingSlash: "never",
  build: { format: "file" },
  adapter: vercel({
    // The images config enables Vercel's image optimizer at /_vercel/image —
    // the same optimizer next/image used on Vercel, with the same widths,
    // quality, formats, cache TTL and TMDB remote pattern as next.config.ts.
    imagesConfig: /** @type {any} */ (VERCEL_IMAGES_CONFIG),
  }),
  integrations: [react(), vercelOutputOverrides()],
  // Next.js prefetched every in-viewport <Link> in production; this keeps that.
  prefetch: { prefetchAll: true, defaultStrategy: "viewport" },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
    },
  },
});
