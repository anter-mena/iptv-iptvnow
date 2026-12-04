/**
 * Page metadata → <head> tags.
 *
 * The site was built on Next.js, whose Metadata API turned a metadata object
 * into <title>, <meta> and <link> tags. Pages still describe their metadata
 * with the same object shape (see buildMetadata in lib/seo.ts); this file
 * renders it with the same tags, in the same order and with the same escaping
 * as Next.js did, so search engines and social cards see identical output.
 */

type OgImage = { url: string; width?: number; height?: number; alt?: string; type?: string };

export type Metadata = {
  title?: string | { absolute: string };
  description?: string;
  keywords?: string[];
  robots?: string;
  alternates?: {
    canonical?: string;
    types?: Record<string, string>;
  };
  openGraph?: {
    title?: string;
    description?: string;
    url?: string;
    siteName?: string;
    locale?: string;
    images?: OgImage[];
    type?: "website" | "article";
    publishedTime?: string;
    modifiedTime?: string;
    authors?: string[];
  };
  twitter?: {
    card?: "summary_large_image";
    title?: string;
    description?: string;
    images?: (string | OgImage)[];
  };
};

/** Same escaping React (and so Next.js) applies to attribute values and text. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function tag(name: string, attrs: Record<string, string | undefined>): string {
  const rendered = Object.entries(attrs)
    .filter((entry): entry is [string, string] => entry[1] !== undefined)
    .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
    .join(" ");
  return `<${name} ${rendered}/>`;
}

const meta = (attrs: Record<string, string | undefined>) => tag("meta", attrs);
const link = (attrs: Record<string, string | undefined>) => tag("link", attrs);

/** Relative URLs resolve against the site, as with Next's metadataBase. */
function absoluteUrl(url: string, base: string): string {
  // new URL() keeps a query string as-is and adds a trailing slash only to a bare origin.
  const resolved = new URL(url, base).href;
  return resolved === `${new URL(base).origin}/` ? new URL(base).origin : resolved;
}

/** <title> through twitter:* — everything Next.js derived from the metadata object. */
export function renderMetadata(metadata: Metadata, base: string): string {
  const tags: string[] = [];
  const { title, description, keywords, robots, alternates, openGraph: og, twitter } = metadata;

  if (robots) tags.push(meta({ name: "robots", content: robots }));
  if (title !== undefined) {
    const text = typeof title === "string" ? title : title.absolute;
    tags.push(`<title>${escapeHtml(text)}</title>`);
  }
  if (description) tags.push(meta({ name: "description", content: description }));
  if (keywords && keywords.length > 0) tags.push(meta({ name: "keywords", content: keywords.join(",") }));
  if (alternates?.canonical) tags.push(link({ rel: "canonical", href: absoluteUrl(alternates.canonical, base) }));
  for (const [type, href] of Object.entries(alternates?.types ?? {})) {
    tags.push(link({ rel: "alternate", type, href: absoluteUrl(href, base) }));
  }

  if (og) {
    if (og.title) tags.push(meta({ property: "og:title", content: og.title }));
    if (og.description) tags.push(meta({ property: "og:description", content: og.description }));
    if (og.url) tags.push(meta({ property: "og:url", content: absoluteUrl(og.url, base) }));
    if (og.siteName) tags.push(meta({ property: "og:site_name", content: og.siteName }));
    if (og.locale) tags.push(meta({ property: "og:locale", content: og.locale }));
    for (const image of og.images ?? []) {
      tags.push(meta({ property: "og:image", content: absoluteUrl(image.url, base) }));
      if (image.type) tags.push(meta({ property: "og:image:type", content: image.type }));
      if (image.width !== undefined) tags.push(meta({ property: "og:image:width", content: String(image.width) }));
      if (image.height !== undefined) tags.push(meta({ property: "og:image:height", content: String(image.height) }));
      if (image.alt !== undefined) tags.push(meta({ property: "og:image:alt", content: image.alt }));
    }
    if (og.type) tags.push(meta({ property: "og:type", content: og.type }));
    if (og.type === "article") {
      if (og.publishedTime) tags.push(meta({ property: "article:published_time", content: og.publishedTime }));
      if (og.modifiedTime) tags.push(meta({ property: "article:modified_time", content: og.modifiedTime }));
      for (const author of og.authors ?? []) tags.push(meta({ property: "article:author", content: author }));
    }
  }

  if (twitter) {
    if (twitter.card) tags.push(meta({ name: "twitter:card", content: twitter.card }));
    if (twitter.title) tags.push(meta({ name: "twitter:title", content: twitter.title }));
    if (twitter.description) tags.push(meta({ name: "twitter:description", content: twitter.description }));
    for (const image of twitter.images ?? []) {
      if (typeof image === "string") {
        tags.push(meta({ name: "twitter:image", content: absoluteUrl(image, base) }));
        continue;
      }
      tags.push(meta({ name: "twitter:image", content: absoluteUrl(image.url, base) }));
      if (image.alt !== undefined) tags.push(meta({ name: "twitter:image:alt", content: image.alt }));
      if (image.type) tags.push(meta({ name: "twitter:image:type", content: image.type }));
      if (image.width !== undefined) tags.push(meta({ name: "twitter:image:width", content: String(image.width) }));
      if (image.height !== undefined) tags.push(meta({ name: "twitter:image:height", content: String(image.height) }));
    }
  }

  return tags.join("");
}
