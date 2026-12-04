import type { APIRoute } from "astro";

import { getAllNews, getNews, NEWS_SECTION } from "@/lib/news";
import { OG_IMAGE_SIZE, articleOgImage } from "@/lib/og";
import { SITE_NAME } from "@/lib/seo";

// Each news item's social card, rendered to PNG at build time.
export function getStaticPaths() {
  return getAllNews().map((item) => ({ params: { slug: item.slug } }));
}

export const GET: APIRoute = ({ params }) => {
  const item = getNews(params.slug ?? "");

  return articleOgImage({
    title: item?.meta.title ?? `${SITE_NAME} ${NEWS_SECTION.label}`,
    eyebrow: item?.meta.category ?? NEWS_SECTION.label,
    path: NEWS_SECTION.path,
    size: OG_IMAGE_SIZE,
  });
};
