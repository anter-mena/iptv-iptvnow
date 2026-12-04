# IPTV Now (iptvnow.ca) — notes for agents

The site is built with **Astro 7** (static output, `@astrojs/vercel` adapter) and
**React islands**. It was migrated from Next.js 16 as an exact replica: same
HTML, head tags, URLs, status codes, feeds, sitemaps and OG images. Keep that
output stable — search engines already index it.

Astro 7 is newer than most training data. Check the installed version's types in
`node_modules/astro` and the docs at https://docs.astro.build before using an API
you are not sure about.

## Layout

- `src/pages/` — routes. `.astro` pages are thin wrappers; page content lives in
  React components under `components/pages/`. Endpoints (`*.ts`) produce feeds,
  sitemaps, robots.txt and the post OG images at build time.
- `src/pages/api/contact.ts` — the only server route (`prerender = false`), a
  Vercel function that sends the contact form with nodemailer. Env:
  `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`,
  `CONTACT_FROM`, `CONTACT_TO`.
- `src/layouts/BaseLayout.astro` — `<head>`, fonts, site JSON-LD, header/footer
  frame, GA4 + Clarity (once each, in `<body>`).
- `components/` — React components. Server-only by default; interactive ones
  are mounted as islands from `.astro` files with the least eager directive
  that works (`client:visible` > `client:idle` > `client:load`). A server
  component that contains an island takes it as a prop filled from an Astro
  named slot — wrap the island in `<Fragment slot="…">`.
- `components/compat/` — `Image` and `Link`, drop-ins for `next/image` and
  `next/link` that render the same markup. `Image` uses Vercel's optimizer at
  `/_vercel/image` with the settings in `lib/image-config.ts`.
- `lib/metadata.ts` — renders a page's metadata object into head tags (same
  order and escaping Next.js used). `lib/seo.ts` builds those objects.
- `content/` — blog and news posts (MDX front matter + Markdown). Sitemap
  `lastmod` comes from post dates, never from the build time.
- `integrations/vercel-output-overrides.mjs` — adds content types and the feed
  Cache-Control header to `.vercel/output/config.json` after the build.

## Rules

- `scripts/indexnow.mjs` reads `BASE_URL` from `lib/seo.ts` by regex — keep the
  line `export const BASE_URL = "https://…"`.
- Never change `public/google1265340411c8b2c1.html` (Search Console) or
  `public/indexnow-key.txt`.
- No trailing slashes (`trailingSlash: "never"`); unknown URLs return the 404 page
  with status 404.
- Commands: `npm run dev`, `npm run build`, `npm run check` (astro check),
  `npm run lint`.
