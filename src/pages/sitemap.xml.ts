import { toSitemapIndexXml } from "@/lib/sitemap";

// Lists the section sitemaps served by src/pages/sitemap/[section].ts
export function GET() {
  return new Response(toSitemapIndexXml(), {
    headers: { "Content-Type": "application/xml" },
  });
}
