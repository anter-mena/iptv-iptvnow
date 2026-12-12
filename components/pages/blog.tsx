import type { Metadata } from "@/lib/metadata";

import { PostGrid } from "@/components/blog/post-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { BLOG_DESCRIPTION, BLOG_SECTION, getAllPosts } from "@/lib/blog";
import { pageCount, pageHref, pageSuffix, postsOnPage, POSTS_PER_PAGE } from "@/lib/pagination";
import { BASE_URL, breadcrumbJsonLd, buildMetadata, itemListJsonLd } from "@/lib/seo";

/** Page 1 is /blog; pages 2+ (/blog/page/N) add " – Page N" and canonicalise to themselves. */
export function blogMetadata(page: number): Metadata {
  const base = buildMetadata({
    title: `IPTV Blog: Streaming Guides & Tips${pageSuffix(page)}`,
    description: `${BLOG_DESCRIPTION}${pageSuffix(page)}`,
    path: pageHref(BLOG_SECTION, page),
    keywords: ["iptv blog", "iptv canada", "streaming tips", "cord cutting canada"],
  });

  return {
    ...base,
    alternates: {
      ...base.alternates,
      types: { "application/rss+xml": `${BASE_URL}${BLOG_SECTION.path}/feed.xml` },
    },
  };
}

export const metadata: Metadata = blogMetadata(1);

export default function BlogPage({ page = 1 }: { page?: number }) {
  const all = getAllPosts();
  const posts = postsOnPage(all, page);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: BLOG_SECTION.label, path: BLOG_SECTION.path },
            ...(page > 1 ? [{ name: `Page ${page}`, path: pageHref(BLOG_SECTION, page) }] : []),
          ]),
          ...(posts.length > 0 ? [itemListJsonLd(BLOG_SECTION, posts, (page - 1) * POSTS_PER_PAGE + 1)] : []),
        ]}
      />

      <section className="page-header-rails page-banner border-b px-6 py-12 text-center lg:px-8 lg:py-14">
        <p className="page-eyebrow">Streaming Insights</p>
        <h1 className="text-2xl font-medium tracking-tight md:text-3xl">IPTV NOW Blog</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm font-medium text-muted-foreground md:text-base">
          {BLOG_DESCRIPTION}
        </p>
      </section>

      <PostGrid
        posts={posts}
        section={BLOG_SECTION}
        pagination={{ current: page, total: pageCount(all.length) }}
        empty={{
          title: "Our first guides are on the way",
          text: "We're writing setup walkthroughs, app comparisons and streaming tips for Canadian viewers. Check back soon.",
          link: { label: "View pricing", href: "/#pricing" },
        }}
      />
    </>
  );
}
