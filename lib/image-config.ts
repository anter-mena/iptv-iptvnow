/**
 * Image optimisation settings, kept identical to what next/image used on this
 * site (Next.js 16 defaults + the TMDB remote pattern from next.config.ts), so
 * every optimised image is requested at the same widths and quality and served
 * by the same Vercel image optimizer. astro.config.mjs writes this into the
 * Vercel build output; components/compat/image.tsx builds the srcset from it.
 */
export const IMAGE_CONFIG = {
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [32, 48, 64, 96, 128, 256, 384],
  qualities: [75],
  // One week: optimized images stay in Vercel's cache (and are served with a
  // matching max-age) instead of being revalidated every 4 hours.
  minimumCacheTTL: 604800,
  /** Vercel's optimizer endpoint (Next.js used /_next/image, which Vercel served from the same optimizer). */
  path: "/_vercel/image",
} as const;

/**
 * The `images` block of .vercel/output/config.json, field for field what the
 * Next.js build sent to Vercel (from .next/images-manifest.json).
 */
export const VERCEL_IMAGES_CONFIG = {
  sizes: [...IMAGE_CONFIG.deviceSizes, ...IMAGE_CONFIG.imageSizes],
  domains: [] as string[],
  remotePatterns: [
    {
      protocol: "https" as const,
      hostname: "^(?:^(?:image\\.tmdb\\.org)$)$",
      pathname:
        "^(?:\\/t\\/p(?:\\/(?!\\.{1,2}(?:\\/|$))(?:(?:(?!(?:^|\\/)\\.{1,2}(?:\\/|$)).)*?)|$))$",
    },
  ],
  localPatterns: [
    {
      pathname: "^(?:(?!(?:^|\\/)\\.{1,2}(?:\\/|$))(?:(?:(?!(?:^|\\/)\\.{1,2}(?:\\/|$)).)*?)\\/?)$",
      search: "",
    },
  ],
  qualities: [...IMAGE_CONFIG.qualities],
  minimumCacheTTL: IMAGE_CONFIG.minimumCacheTTL,
  formats: ["image/webp" as const],
  dangerouslyAllowSVG: false,
  contentSecurityPolicy: "script-src 'none'; frame-src 'none'; sandbox;",
  contentDispositionType: "attachment",
};

const ALL_SIZES = [...IMAGE_CONFIG.imageSizes, ...IMAGE_CONFIG.deviceSizes].sort((a, b) => a - b);

function optimizedUrl(src: string, width: number, quality: number) {
  return `${IMAGE_CONFIG.path}?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}

/**
 * The src/srcSet pair next/image generates for an optimised image (same width
 * selection as Next's getImgProps: with a `sizes` containing vw units, widths
 * below the smallest viewport share are dropped; otherwise every width is listed;
 * without `sizes`, the 1x/2x widths for the intrinsic width).
 */
export function optimizedImageProps(src: string, opts: { width?: number; sizes?: string; quality?: number }) {
  const quality = opts.quality ?? 75;
  let widths: number[];
  let kind: "w" | "x";

  if (opts.sizes) {
    const viewportWidthRe = /(^|\s)(1?\d?\d)vw/g;
    const percentSizes: number[] = [];
    let match: RegExpExecArray | null;
    while ((match = viewportWidthRe.exec(opts.sizes))) {
      percentSizes.push(parseInt(match[2], 10));
    }
    if (percentSizes.length) {
      const smallestRatio = Math.min(...percentSizes) * 0.01;
      widths = ALL_SIZES.filter((s) => s >= IMAGE_CONFIG.deviceSizes[0] * smallestRatio);
    } else {
      widths = ALL_SIZES;
    }
    kind = "w";
  } else if (typeof opts.width === "number") {
    const width = opts.width;
    widths = [
      ...new Set(
        [width, width * 2].map(
          (w) => ALL_SIZES.find((p) => p >= w) ?? ALL_SIZES[ALL_SIZES.length - 1],
        ),
      ),
    ];
    kind = "x";
  } else {
    widths = [...IMAGE_CONFIG.deviceSizes];
    kind = "w";
  }

  const srcSet = widths
    .map((w, i) => `${optimizedUrl(src, w, quality)} ${kind === "w" ? w : i + 1}${kind}`)
    .join(", ");

  return { srcSet, src: optimizedUrl(src, widths[widths.length - 1], quality) };
}
