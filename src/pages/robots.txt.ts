import { BASE_URL } from "@/lib/seo";

// Same output as the Next.js app/robots.ts: allow everything, point to the sitemap index.
export function GET() {
  const body = `User-Agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain" } });
}
