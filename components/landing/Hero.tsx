import Image from "@/components/compat/image"
import Link from "@/components/compat/link"
import { Layers } from "lucide-react"

import { FREE_TRIAL_WHATSAPP_HREF } from "@/lib/whatsapp"

/** The hero artwork, shared with its preload in src/pages/index.astro. */
export const HERO_IMAGE = { src: "/BG.jpg", sizes: "100vw" }

export function Hero() {
  return (
    // The negative top margin pulls the artwork up behind the header (57px:
    // its h-14 row plus border) so the header sits transparent over the image;
    // pt-23 keeps the content where it has always been. Phones keep their
    // original -mt-23.
    <section className="relative -mt-23 md:-mt-[57px] flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 pt-23 pb-20 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* priority, because this is the largest paint above the fold — left to
            lazy-load it would arrive after the text and pop in. */}
        <Image
          src={HERO_IMAGE.src}
          alt=""
          fill
          priority
          preloaded
          sizes={HERO_IMAGE.sizes}
          className="object-cover"
        />

        {/* Dark scrim rather than a light one: the artwork is a dense collage,
            and only a dark wash gives white type a stable background across
            every poster behind it. */}
        <div className="absolute inset-0 bg-black/65" />

        {/* Deepens the top, under the header. */}
        <div className="absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-black/50 to-transparent" />

        {/* Resolves to the page background so the section hands off to the
            marquee without a hard edge. It turns solid before the bottom and
            overhangs by 1px: fractional svh heights on phones otherwise leave a
            hairline of artwork showing at the seam. */}
        <div className="absolute inset-x-0 -bottom-px h-1/2 bg-linear-to-b from-transparent via-background/85 via-70% to-background to-95%" />
      </div>

      <Link
        href="/news"
        className="inline-flex h-7 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 text-sm text-white shadow-sm backdrop-blur-md transition-colors hover:bg-white/20"
      >
        <Layers className="size-3.5" />
        Latest IPTV News &amp; Updates
      </Link>

      <h1 className="mt-12 text-4xl font-semibold tracking-tight text-white md:text-[4rem] md:leading-none">
        <span className="block">Entertainment</span>
        <span className="block">that&rsquo;s More You</span>
      </h1>

      <p className="mx-auto mt-9 max-w-xl text-lg leading-relaxed text-white/75">
        Start streaming your series and movies now
      </p>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={FREE_TRIAL_WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="liquid-glass flex h-11 items-center justify-center rounded-full px-7 text-sm font-semibold text-white"
        >
          Try for Free
        </Link>
        {/* Secondary: the same outline as the news pill above, so the glass
            button stays the primary action. */}
        <Link
          href="/#pricing"
          className="flex h-11 items-center justify-center rounded-full border border-white/25 px-7 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white"
        >
          View Prices
        </Link>
      </div>
    </section>
  )
}
