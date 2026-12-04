import type { APIRoute } from "astro";

import { getSitemapEntries, isSitemapSection, sitemapSections, toUrlsetXml } from "@/lib/sitemap";

// /sitemap/pages.xml, /sitemap/blog.xml, /sitemap/news.xml — any other name is a 404.
export function getStaticPaths() {
  return sitemapSections.map((section) => ({ params: { section: `${section}.xml` } }));
}

export const GET: APIRoute = ({ params }) => {
  const section = params.section ?? "";
  const name = section.replace(/\.xml$/, "");

  if (!section.endsWith(".xml") || !isSitemapSection(name)) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(toUrlsetXml(getSitemapEntries(name)), {
    headers: { "Content-Type": "application/xml" },
  });
};
