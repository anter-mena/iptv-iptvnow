import type { APIRoute } from "astro";

import { BLOG_SECTION, getAllPosts, getPost } from "@/lib/blog";
import { OG_IMAGE_SIZE, articleOgImage } from "@/lib/og";
import { SITE_NAME } from "@/lib/seo";

// Each post's social card, rendered to PNG at build time.
export function getStaticPaths() {
  return getAllPosts().map((post) => ({ params: { slug: post.slug } }));
}

export const GET: APIRoute = ({ params }) => {
  const post = getPost(params.slug ?? "");

  return articleOgImage({
    title: post?.meta.title ?? `${SITE_NAME} ${BLOG_SECTION.label}`,
    eyebrow: post?.meta.category ?? BLOG_SECTION.label,
    path: BLOG_SECTION.path,
    size: OG_IMAGE_SIZE,
  });
};
