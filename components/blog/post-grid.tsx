import type { ReactNode } from "react";
import Link from "@/components/compat/link";
import { Newspaper } from "lucide-react";

import { Pagination } from "@/components/blog/pagination";
import Image from "@/components/compat/image";
import { formatDate, type ArticleSection, type PostMeta } from "@/lib/content";

/**
 * Rendered width of a cover in the 1/2/4-column grid: 273px in the 1152px
 * container from 1216px up, about a quarter / half / the full viewport below.
 */
const COVER_SIZES = "(min-width: 1216px) 273px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";

/** Covers in the first row (four columns on desktop) load eagerly. */
const FIRST_ROW = 4;

/** Article grid for the blog and news listing pages, with pagination and an empty state. */
export function PostGrid({
  posts,
  section,
  empty,
  pagination,
}: {
  posts: PostMeta[];
  section: ArticleSection;
  empty: { title: ReactNode; text: string; link: { label: string; href: string } };
  pagination?: { current: number; total: number };
}) {
  if (posts.length === 0) {
    return (
      <section className="px-6 py-24 text-center lg:px-8">
        <span className="mx-auto flex size-11 items-center justify-center rounded-lg bg-muted shadow-[0_1px_2px_0_rgb(0_0_0/0.08),inset_0_1px_3px_0_rgb(0_0_0/0.10)]">
          <Newspaper className="size-5" aria-hidden />
        </span>

        <h2 className="mt-5 text-lg font-medium tracking-tight">{empty.title}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{empty.text}</p>

        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href={empty.link.href}
            className="flex h-9 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {empty.link.label}
          </Link>
          <Link
            href="/contact"
            className="flex h-9 items-center justify-center rounded-full border px-5 text-xs font-medium transition-colors hover:bg-muted"
          >
            Contact us
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <ul className="mx-auto grid max-w-6xl gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {posts.map((post, index) => (
          <li key={post.slug}>
            <Link
              href={`${section.path}/${post.slug}`}
              className="group flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <div className="relative aspect-16/9 overflow-hidden bg-muted">
                {post.image ? (
                  // First row eager (the first one at high priority), the rest lazy.
                  <Image
                    src={post.image}
                    alt=""
                    fill
                    sizes={COVER_SIZES}
                    priority={index < FIRST_ROW}
                    fetchPriority={index === 0 ? "high" : index < FIRST_ROW ? "auto" : undefined}
                    className="object-cover transition-opacity duration-300 group-hover:opacity-85 motion-reduce:transition-none"
                  />
                ) : (
                  <div className="absolute inset-0 bg-linear-to-br from-brand-red/25 to-brand-dark/5" />
                )}
                <span className="absolute top-2 left-2 rounded-xs bg-badge px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-badge-foreground uppercase">
                  {post.category}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span>{post.readingTime} min read</span>
              </div>
              <h2 className="mt-1.5 text-[15px] leading-snug font-semibold tracking-tight group-hover:text-primary">{post.title}</h2>
              <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-muted-foreground">
                {post.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      {pagination && <Pagination section={section} {...pagination} />}
    </section>
  );
}
