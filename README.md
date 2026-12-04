# iptv-iptvnow
Modern IPTV landing page for [iptvnow.ca](https://iptvnow.ca), built with Astro
(React islands, Tailwind CSS 4) and deployed on Vercel.

```sh
npm install
npm run dev     # local dev server
npm run build   # static pages + the /api/contact function in .vercel/output
npm run check   # astro check (TypeScript)
npm run lint    # eslint
```

Requires Node.js 22.23.4 or newer. The contact form needs the SMTP environment
variables listed in `AGENTS.md`.
