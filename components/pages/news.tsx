import type { Metadata } from "@/lib/metadata";

import { PostGrid } from "@/components/blog/post-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { getAllNews, NEWS_DESCRIPTION, NEWS_SECTION } from "@/lib/news";
import { pageCount, pageHref, pageSuffix, postsOnPage, POSTS_PER_PAGE } from "@/lib/pagination";
import { BASE_URL, breadcrumbJsonLd, buildMetadata, itemListJsonLd } from "@/lib/seo";

/** Page 1 is /news; pages 2+ (/news/page/N) add " – Page N" and canonicalise to themselves. */
export function newsMetadata(page: number): Metadata {
  const base = buildMetadata({
    title: `IPTV News & Service Updates${pageSuffix(page)}`,
    description: `${NEWS_DESCRIPTION}${pageSuffix(page)}`,
    path: pageHref(NEWS_SECTION, page),
    keywords: ["iptv news", "iptv canada news", "streaming news", "iptv service updates"],
  });

  return {
    ...base,
    alternates: {
      ...base.alternates,
      types: { "application/rss+xml": `${BASE_URL}${NEWS_SECTION.path}/feed.xml` },
    },
  };
}

export const metadata: Metadata = newsMetadata(1);

export default function NewsPage({ page = 1 }: { page?: number }) {
  const all = getAllNews();
  const news = postsOnPage(all, page);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: NEWS_SECTION.label, path: NEWS_SECTION.path },
            ...(page > 1 ? [{ name: `Page ${page}`, path: pageHref(NEWS_SECTION, page) }] : []),
          ]),
          ...(news.length > 0 ? [itemListJsonLd(NEWS_SECTION, news, (page - 1) * POSTS_PER_PAGE + 1)] : []),
        ]}
      />

      <section className="page-header-rails page-banner border-b px-6 py-12 text-center lg:px-8 lg:py-14">
        <p className="page-eyebrow">Latest Updates</p>
        <h1 className="text-2xl font-medium tracking-tight md:text-3xl">IPTV NOW News</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm font-medium text-muted-foreground md:text-base">
          {NEWS_DESCRIPTION}
        </p>
      </section>

      <PostGrid
        posts={news}
        section={NEWS_SECTION}
        pagination={{ current: page, total: pageCount(all.length) }}
        empty={{
          title: "No updates yet",
          text: "Channel additions, outages and service news will be posted here as they happen. Check back soon.",
          link: { label: "View pricing", href: "/#pricing" },
        }}
      />
    </>
  );
}
