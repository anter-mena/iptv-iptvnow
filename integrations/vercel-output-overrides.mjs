// @ts-check
/**
 * Response details the Next.js site sent that a static file alone cannot
 * express, added to the Vercel build output (.vercel/output/config.json)
 * after @astrojs/vercel has written it:
 *
 * - Content-Type for files whose type can't be read from the extension:
 *   the post social cards are served at extensionless …/opengraph-image URLs.
 * - The exact Content-Type the Next.js routes returned for the feeds,
 *   sitemaps and robots.txt.
 * - The feeds' Cache-Control (lib/rss.ts sets it on the Response, which a
 *   prerendered file can't carry).
 * - A 308 from any `…/index.html` URL to its clean path (`/index.html` → `/`).
 * - A 308 from `/blog/page/1` and `/news/page/1` to `/blog` and `/news`: page 1
 *   of a hub is the hub itself.
 * - A one-week Cache-Control on images and videos from public/ (STATIC_MEDIA_CACHE).
 *
 * Must be listed after the Vercel adapter in astro.config.mjs.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const FEED_CACHE_CONTROL = "public, max-age=3600, s-maxage=3600";
// Images and videos from public/ (/assets/*, /blog/*.webp, the hero photo, logos,
// posters, videos) are served by Vercel with max-age=0, so the browser re-checks
// every one on every page view. They rarely change: cache them for a week and
// revalidate in the background for a day after that. HTML, feeds, sitemaps,
// robots.txt and the verification/key files keep the default.
const STATIC_MEDIA_CACHE = "public, max-age=604800, stale-while-revalidate=86400";
// (/_astro/ files already get an immutable year from the adapter; /_vercel/image
// takes its TTL from minimumCacheTTL in the image config.)
const STATIC_MEDIA_ROUTE = "^/(?!_vercel/|_astro/)(?:.*/)?[^/]+[.](?:avif|gif|ico|jpe?g|mp4|png|svg|webm|webp)$";


/** @param {string} dir @returns {string[]} */
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** @returns {import("astro").AstroIntegration} */
export default function vercelOutputOverrides() {
  return {
    name: "vercel-output-overrides",
    hooks: {
      // `dir` is the static output (dist/client). The adapter has already
      // written config.json; it copies `dir` to .vercel/output/static after this.
      "astro:build:done": ({ dir, logger }) => {
        const configPath = fileURLToPath(new URL("../.vercel/output/config.json", import.meta.url));
        const staticDir = fileURLToPath(dir);
        if (!existsSync(configPath)) {
          logger.warn("No .vercel/output/config.json — skipped.");
          return;
        }

        const config = JSON.parse(readFileSync(configPath, "utf8"));
        /** @type {Record<string, { contentType: string }>} */
        const overrides = { ...config.overrides };
        /** @type {{ src: string, headers: Record<string, string>, continue: true }[]} */
        const headerRoutes = [];

        for (const file of walk(staticDir)) {
          const path = relative(staticDir, file).split(sep).join("/");
          let contentType;

          if (/^(blog|news)\/[^/]+\/opengraph-image$/.test(path)) contentType = "image/png";
          else if (/^(blog|news)\/feed\.xml$/.test(path)) {
            contentType = "application/rss+xml; charset=utf-8";
            headerRoutes.push({
              src: `^/${path.replace(/\./g, "\\.")}$`,
              headers: { "Cache-Control": FEED_CACHE_CONTROL },
              continue: true,
            });
          } else if (/^sitemap(\.xml|\/[^/]+\.xml)$/.test(path)) contentType = "application/xml";
          else if (path === "robots.txt") contentType = "text/plain; charset=utf-8"; // as production served it

          if (contentType) overrides[path] = { contentType };
        }

        // `…/index.html` would otherwise serve a duplicate of the clean URL from
        // the filesystem. Vercel keeps the query string on the redirect.
        const indexRedirect = { src: "^/(?:(.*)/)?index\\.html$", headers: { Location: "/$1" }, status: 308 };

        const firstPageRedirect = { src: "^/(blog|news)/page/1$", headers: { Location: "/$1" }, status: 308 };
        const mediaHeaders = { src: STATIC_MEDIA_ROUTE, headers: { "Cache-Control": STATIC_MEDIA_CACHE }, continue: true };

        // All go first, before Vercel's filesystem handler serves the file.
        config.routes = [indexRedirect, firstPageRedirect, ...headerRoutes, mediaHeaders, ...(config.routes ?? [])];
        config.overrides = overrides;
        writeFileSync(configPath, JSON.stringify(config, null, "\t"));
        logger.info(`Added ${Object.keys(overrides).length} content-type overrides and ${headerRoutes.length} header routes, the media cache route and the index.html and page-1 redirects.`);
      },
    },
  };
}
