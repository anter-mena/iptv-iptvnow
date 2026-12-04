import type { AnchorHTMLAttributes } from "react"

/**
 * Drop-in for next/link: a plain <a>, which is exactly the markup next/link
 * rendered. In-viewport links are prefetched by Astro (prefetchAll in
 * astro.config.mjs), as next/link did in production.
 */
type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

export default function Link({ href, children, ...props }: LinkProps) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  )
}
