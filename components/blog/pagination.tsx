import type { ReactNode } from "react";
import Link from "@/components/compat/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { ArticleSection } from "@/lib/content";
import { pageHref, pageList } from "@/lib/pagination";
import { cn } from "@/lib/utils";

const ITEM =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors";
const IDLE = "hover:bg-muted focus-visible:border-primary focus-visible:outline-none";

/** Previous / page numbers / Next under a hub grid. Plain links, so it works without JS. */
export function Pagination({
  section,
  current,
  total,
}: {
  section: ArticleSection;
  current: number;
  total: number;
}) {
  if (total <= 1) return null;

  const edge = (page: number, label: string, icon: ReactNode, iconFirst: boolean) => {
    const content = (
      <>
        {iconFirst && icon}
        <span className="hidden sm:inline">{label}</span>
        {!iconFirst && icon}
      </>
    );
    return page < 1 || page > total ? (
      <span aria-disabled="true" className={cn(ITEM, "text-muted-foreground/50")}>
        {content}
      </span>
    ) : (
      <Link href={pageHref(section, page)} rel={iconFirst ? "prev" : "next"} aria-label={`${label} page`} className={cn(ITEM, IDLE)}>
        {content}
      </Link>
    );
  };

  return (
    <nav aria-label="Pagination" className="mt-10">
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>{edge(current - 1, "Previous", <ChevronLeft className="size-3.5" aria-hidden />, true)}</li>
        {pageList(current, total).map((page, index) => (
          <li key={page ?? `gap-${index}`}>
            {page === null ? (
              <span className="inline-flex h-9 min-w-6 items-center justify-center text-xs text-muted-foreground">…</span>
            ) : page === current ? (
              <Link
                href={pageHref(section, page)}
                aria-current="page"
                className={cn(ITEM, "border-primary bg-primary text-primary-foreground")}
              >
                {page}
              </Link>
            ) : (
              <Link href={pageHref(section, page)} aria-label={`Page ${page}`} className={cn(ITEM, IDLE)}>
                {page}
              </Link>
            )}
          </li>
        ))}
        <li>{edge(current + 1, "Next", <ChevronRight className="size-3.5" aria-hidden />, false)}</li>
      </ul>
    </nav>
  );
}
