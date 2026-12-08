import type { CSSProperties, ImgHTMLAttributes } from "react"

import { optimizedImageProps } from "@/lib/image-config"
import { cn } from "@/lib/utils"

/**
 * Drop-in for the subset of next/image this site uses. It renders the same
 * <img> markup next/image produced (attributes, data-nimg, inline styles,
 * srcset widths), and sends optimised images through Vercel's image optimizer
 * at /_vercel/image — the optimizer next/image used on Vercel.
 *
 * `priority` images are not lazy-loaded; the page also preloads them in <head>
 * (see `preloadImages` on the root layout), as Next.js did.
 *
 * Raster images get a loading skeleton (.img-skeleton in src/styles/globals.css)
 * painted behind them. Pass `skeleton={false}` for images that don't cover
 * their whole box (object-contain, transparency), where it would show around them.
 */
type ImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height" | "loading"> & {
  src: string
  alt: string
  width?: number
  height?: number
  fill?: boolean
  priority?: boolean
  unoptimized?: boolean
  quality?: number
  sizes?: string
  /** Loading placeholder behind the image; defaults to on for everything but SVGs. */
  skeleton?: boolean
}

const FILL_STYLE: CSSProperties = {
  position: "absolute",
  height: "100%",
  width: "100%",
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
  color: "transparent",
}

export default function Image({
  src,
  alt,
  width,
  height,
  fill = false,
  priority = false,
  unoptimized = false,
  quality,
  sizes,
  className,
  style,
  skeleton,
  ...rest
}: ImageProps) {
  // Like Next.js: SVGs and unoptimized images are served as-is.
  const isSvg = src.split("?", 1)[0].endsWith(".svg")
  const passThrough = unoptimized || isSvg
  const sources = passThrough
    ? { src, srcSet: undefined }
    : optimizedImageProps(src, { width, sizes, quality })

  return (
    <img
      alt={alt}
      {...rest}
      loading={priority ? undefined : "lazy"}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      decoding="async"
      data-nimg={fill ? "fill" : "1"}
      className={(skeleton ?? !isSvg) ? cn("img-skeleton", className) : className}
      style={{ ...(fill ? FILL_STYLE : { color: "transparent" }), ...style }}
      sizes={passThrough ? undefined : sizes}
      srcSet={sources.srcSet}
      src={sources.src}
    />
  )
}
