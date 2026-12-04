import type { ComponentProps } from "react";

/**
 * Images inside an article body. A plain <img> on purpose: post images can come
 * from any host, which an image optimizer would reject unless every domain were
 * allowed in its config (lib/image-config.ts). Sizing and rounding come from
 * .blog-prose in globals.css.
 */
export function PostImage({ src, alt }: ComponentProps<"img">) {
  if (typeof src !== "string" || !src) return null;

  return (
    <img src={src} alt={typeof alt === "string" ? alt : ""} loading="lazy" decoding="async" />
  );
}
