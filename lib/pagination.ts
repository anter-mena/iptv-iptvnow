import type { ArticleSection, PostMeta } from "@/lib/content";

/** Posts per page on the /blog and /news hubs. */
export const POSTS_PER_PAGE = 12;

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
}

/** Page 1 is the hub itself (/blog); later pages are /blog/page/2, /blog/page/3, … */
export function pageHref(section: ArticleSection, page: number): string {
  return page <= 1 ? section.path : `${section.path}/page/${page}`;
}

export function postsOnPage(posts: PostMeta[], page: number): PostMeta[] {
  return posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
}

/** " – Page 2" for the titles and descriptions of pages 2+, nothing on page 1. */
export function pageSuffix(page: number): string {
  return page > 1 ? ` – Page ${page}` : "";
}

/**
 * Page numbers to show, with `null` for a gap: every page when there are up to
 * seven, otherwise the first, the last and the current page with its neighbours.
 */
export function pageList(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const shown = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  return shown.flatMap((page, index) => (index > 0 && page - shown[index - 1] > 1 ? [null, page] : [page]));
}
