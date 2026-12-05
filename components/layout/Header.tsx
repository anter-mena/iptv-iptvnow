"use client"

import { useEffect, useRef, useState } from "react"
import Image from "@/components/compat/image"
import Link from "@/components/compat/link"
import {
  Apple,
  ChevronRight,
  HardDrive,
  LayoutGrid,
  Menu,
  MonitorPlay,
  Newspaper,
  Router,
  Rss,
  Smartphone,
  Tv,
  X,
  Zap,
} from "lucide-react"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { cn } from "@/lib/utils"
import { FREE_TRIAL_WHATSAPP_HREF } from "@/lib/whatsapp"

// Each device guide has its own page under /installation-guides.
const GUIDES_ROUTE = "/installation-guides"

const INSTALL_GUIDES = [
  {
    label: "Amazon Firestick",
    href: `${GUIDES_ROUTE}/fire-tv`,
    icon: Zap,
    description: "Fire TV Stick and Fire TV Cube",
  },
  {
    label: "IPTV Smarters Pro",
    href: `${GUIDES_ROUTE}/windows`,
    icon: MonitorPlay,
    description: "Load your playlist in the Smarters app",
  },
  {
    label: "Apple Devices",
    href: `${GUIDES_ROUTE}/apple`,
    icon: Apple,
    description: "iPhone, iPad and Apple TV",
  },
  {
    label: "Android Devices",
    href: `${GUIDES_ROUTE}/android-phone`,
    icon: Smartphone,
    description: "Phones, tablets and Android TV boxes",
  },
  {
    label: "Smart TV / Not Android",
    href: `${GUIDES_ROUTE}/smart-tv`,
    icon: Tv,
    description: "Samsung Tizen and LG webOS sets",
  },
  {
    label: "Buzz TV Box",
    href: `${GUIDES_ROUTE}/buzztv`,
    icon: Router,
    description: "Configure a Buzz TV set-top box",
  },
  {
    label: "Formuler Z / Dreamlink",
    href: `${GUIDES_ROUTE}/formuler`,
    icon: HardDrive,
    description: "MyTVOnline setup, start to finish",
  },
  {
    label: "Roku Device",
    href: `${GUIDES_ROUTE}/roku`,
    icon: LayoutGrid,
    description: "Any Roku player or Roku TV",
  },
]

const ASSETS = [
  {
    label: "News",
    href: "/news",
    icon: Newspaper,
    description: "Channel additions, outages and service updates",
  },
  {
    label: "Blog",
    href: "/blog",
    icon: Rss,
    description: "Guides, comparisons and streaming tips",
  },
]

const DIRECT_LINKS = [
  { label: "About Us", href: "/about-us" },
  { label: "Contact", href: "/contact" },
]

/** `pathname` is the current page path, passed in by the layout (it was next/navigation's usePathname()). */
export function Header({ pathname }: { pathname: string }) {
  // "top": the header is in the page flow and scrolls away with it like any
  // section. "pinned": it is stuck to the top edge (shown after scrolling up).
  const [mode, setMode] = useState<"top" | "pinned">("top")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isInstallationOpen, setIsInstallationOpen] = useState(false)
  const [isAssetsOpen, setIsAssetsOpen] = useState(false)
  // Which desktop dropdown is open (null when none), from the NavigationMenu.
  const [openDropdown, setOpenDropdown] = useState<unknown>(null)
  const headerRef = useRef<HTMLElement>(null)
  // Show the header pinned at the top edge (set by the scroll effect).
  const revealRef = useRef<(animate?: boolean) => void>(() => {})
  const revealOnFocusRef = useRef<() => void>(() => {})
  const isOverHero = pathname === "/" && mode === "top"
  // The header never hides while one of its menus is open.
  const isLocked = isMobileMenuOpen || openDropdown != null
  const isLockedRef = useRef(isLocked)

  // Scroll behaviour. Position and offset are written straight to the element
  // (data-mode + translate), so switching between in-flow and pinned happens
  // in the same frame as the offset that hides the switch; React state only
  // follows for the colours. One passive listener, batched per frame.
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    // Upward movement smaller than this is ignored, so jitter can't flicker it.
    const THRESHOLD = 8
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let pinned = false
    let offset = 0 // translateY while pinned: 0 shown … -height hidden
    let lastY = window.scrollY
    let upFrom = lastY // where the current upward movement started
    let frame = 0

    const currentOffset = () => {
      // Mid-slide, read where the animation has got to.
      const value = getComputedStyle(header).translate.split(" ")[1]
      return value ? parseFloat(value) : 0
    }
    const setOffset = (value: number) => {
      offset = value
      header.style.translate = value ? `0 ${value}px` : ""
    }
    const unpin = () => {
      header.getAnimations().forEach((animation) => animation.cancel())
      pinned = false
      setOffset(0)
      header.dataset.mode = "top"
      setMode("top")
    }
    // Pin the header and slide it from where it is now down to the top edge.
    // Without `animate` it appears at once.
    const reveal = (animate = true) => {
      const y = window.scrollY
      if (y <= 0) return
      const height = header.offsetHeight
      let from: number
      if (pinned) {
        from = header.getAnimations().length ? currentOffset() : offset
        header.getAnimations().forEach((animation) => animation.cancel())
      } else {
        // Start exactly where the in-flow header is now, so nothing jumps.
        from = -Math.min(y, height)
        pinned = true
        header.dataset.mode = "pinned"
        setMode("pinned")
      }
      setOffset(0)
      if (animate && from < 0 && !reducedMotion.matches) {
        header.animate([{ translate: `0 ${from}px` }, { translate: "0 0" }], {
          duration: 300,
          easing: "ease-out",
        })
      }
    }
    revealRef.current = reveal
    // Keyboard focus entering the header. When it is (partly) out of view the
    // browser has already scrolled to bring it in; put the reader back where
    // they were and pin the header there instead. It appears at once, so the
    // browser sees it on screen and doesn't scroll again.
    revealOnFocusRef.current = () => {
      if (lastY > 0 && window.scrollY !== lastY) window.scrollTo(0, lastY)
      reveal(false)
    }

    const update = () => {
      frame = 0
      const y = window.scrollY
      const delta = y - lastY
      lastY = y
      if (delta > 0) upFrom = y

      if (y <= 0) {
        if (pinned) unpin()
        upFrom = y
        return
      }
      if (isLockedRef.current) {
        if (!pinned || offset < 0) reveal()
        return
      }
      if (delta < 0 && upFrom - y >= THRESHOLD) {
        if (!pinned || offset < 0) reveal()
        return
      }
      if (delta > 0 && pinned) {
        // Scrolling down while pinned: it scrolls off with the page, 1:1.
        const start = header.getAnimations().length ? currentOffset() : offset
        header.getAnimations().forEach((animation) => animation.cancel())
        const height = header.offsetHeight
        const next = Math.max(-height, start - delta)
        // Once it is back at (or past) its in-flow spot, it becomes the
        // in-flow header again — same position, so nothing jumps.
        if (next <= -Math.min(y, height)) unpin()
        else setOffset(next)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    header.dataset.mode = "top"
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // An open menu keeps the header in view.
  useEffect(() => {
    isLockedRef.current = isLocked
    if (isLocked) revealRef.current()
  }, [isLocked])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setIsInstallationOpen(false)
    setIsAssetsOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!isMobileMenuOpen) return

    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false)
    }

    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", closeOnEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", closeOnEscape)
    }
  }, [isMobileMenuOpen])

  return (
    <>
      {/* Mobile menu backdrop: blurs and dims the whole page behind the open
          menu (above the floating button, below the header). Tapping it closes
          the menu. Decorative — the menu button and Escape close it too. */}
      <div
        aria-hidden
        onClick={() => setIsMobileMenuOpen(false)}
        className={cn(
          "fixed inset-0 z-[51] bg-background/40 backdrop-blur-xl transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none md:hidden",
          isMobileMenuOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
        )}
      />
      <header
        ref={headerRef}
        // Keyboard focus entering the header brings it back into view.
        onFocusCapture={() => revealOnFocusRef.current()}
        className={cn(
          // In the page flow at the top; sticky (data-mode="pinned", set by the
          // scroll effect) once revealed by scrolling up. Moved with translate
          // only, so the page content never shifts.
          "relative top-0 w-full border-b px-0 py-0 transition-[background-color,border-color,backdrop-filter] duration-300 ease-out data-[mode=pinned]:sticky motion-reduce:transition-none md:px-6 lg:px-18",
          // Above the mobile menu backdrop while the menu is open.
          isMobileMenuOpen ? "z-[52]" : "z-50",
          isMobileMenuOpen
            ? "border-border bg-background/95 backdrop-blur-xl"
            : // Clear at the top of the page; frosted glass while pinned.
              "border-transparent bg-transparent backdrop-blur-none data-[mode=pinned]:border-border data-[mode=pinned]:bg-background/75 data-[mode=pinned]:backdrop-blur-xl"
        )}
      >
        <div
          className={cn(
            // Always the full-width bar; the frosted background is on <header>.
            "mx-auto grid h-14 w-full max-w-[1088px] grid-cols-[1fr_auto_1fr] items-center border border-transparent px-4 md:px-0",
            // At rest the hero artwork shows straight through, so the contents
            // invert to white to stay legible on it.
            isOverHero && !isMobileMenuOpen && "text-white"
          )}
        >
          <Link
            href="/"
            className="relative col-start-1 h-8 w-16 justify-self-start md:h-9 md:w-18"
            aria-label="IPTV Now home"
          >
            <Image
              src="/logo-footer.svg"
              alt="IPTV Now"
              width={88}
              height={44}
              priority
              className="absolute inset-0 h-8 w-auto md:h-9"
            />
          </Link>

          <NavigationMenu
            onValueChange={(value) => setOpenDropdown(value)}
            className="col-start-2 hidden justify-self-center md:flex"
          >
            <NavigationMenuList>
              <NavigationMenuItem value="guides">
                <NavigationMenuTrigger
                  aria-current={pathname.startsWith(GUIDES_ROUTE) ? "page" : undefined}
                >
                  Installation Guides
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  {/* Two columns, so eight guides read as a compact block rather
                      than a long single-file list. */}
                  <ul className="grid w-[37rem] grid-cols-2 gap-1">
                    {INSTALL_GUIDES.map((guide) => (
                      <li key={guide.label}>
                        {/* render, not href — Base UI then builds the link from
                            the shared Link component, like every other link. */}
                        <NavigationMenuLink
                          render={<Link href={guide.href} />}
                          className="flex-col items-start gap-1 p-3"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <guide.icon className="size-4" aria-hidden />
                            {guide.label}
                          </span>
                          <span className="text-xs leading-4 text-muted-foreground">
                            {guide.description}
                          </span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem value="assets">
                <NavigationMenuTrigger
                  aria-current={
                    pathname.startsWith("/news") || pathname.startsWith("/blog")
                      ? "page"
                      : undefined
                  }
                >
                  Assets
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[25rem] grid-cols-2 gap-1">
                    {ASSETS.map((asset) => (
                      <li key={asset.label}>
                        <NavigationMenuLink
                          render={<Link href={asset.href} />}
                          className="flex-col items-start gap-1 p-3"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <asset.icon className="size-4" aria-hidden />
                            {asset.label}
                          </span>
                          <span className="text-xs leading-4 text-muted-foreground">
                            {asset.description}
                          </span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              {DIRECT_LINKS.map((link) => (
                <NavigationMenuItem key={link.label}>
                  <NavigationMenuLink
                    render={<Link href={link.href} />}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className={navigationMenuTriggerStyle()}
                  >
                    {link.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          <Link
            href={FREE_TRIAL_WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "col-start-3 hidden h-9 items-center justify-center justify-self-end rounded-full px-4 text-sm font-semibold transition-colors md:flex",
              !isOverHero
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : // Over the hero artwork the glass has something to blur; on the
                  // solid header bar it would have nothing to work with.
                  "liquid-glass text-white"
            )}
          >
            Try for free
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            className="col-start-3 flex size-9 items-center justify-center justify-self-end rounded-lg text-current transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        </div>

        <div
          id="mobile-navigation"
          className={cn(
            "absolute top-full right-0 left-0 overflow-hidden border-x-0 border-t-0 border-b border-border bg-background/90 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-out md:hidden",
            isMobileMenuOpen
              ? "pointer-events-auto max-h-[calc(100vh-7rem)] translate-y-0 opacity-100"
              : "pointer-events-none max-h-0 -translate-y-4 opacity-0"
          )}
        >
          <nav className="max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain p-4">
            <div className="divide-y">
              <div>
                <button
                  type="button"
                  onClick={() => setIsInstallationOpen((open) => !open)}
                  aria-expanded={isInstallationOpen}
                  className={cn(
                    "flex w-full items-center justify-between px-2 py-3 text-left text-sm font-semibold transition-colors hover:text-primary",
                    pathname.startsWith(GUIDES_ROUTE) && "text-primary"
                  )}
                >
                  <span>Installation Guides</span>
                  <ChevronRight
                    className={cn(
                      "size-4 transition-transform duration-300",
                      isInstallationOpen && "rotate-90"
                    )}
                    aria-hidden
                  />
                </button>

                <div
                  className={cn(
                    "overflow-hidden transition-all duration-300 ease-out",
                    isInstallationOpen
                      ? "max-h-[32rem] opacity-100"
                      : "max-h-0 opacity-0"
                  )}
                >
                  <div className="space-y-1 pb-3 pl-3">
                    {INSTALL_GUIDES.map((guide) => (
                      <Link
                        key={guide.href}
                        href={guide.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="group flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <guide.icon className="size-4" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium transition-colors group-hover:text-primary">
                            {guide.label}
                          </span>
                          <span className="block text-xs leading-4 text-muted-foreground">
                            {guide.description}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setIsAssetsOpen((open) => !open)}
                  aria-expanded={isAssetsOpen}
                  className={cn(
                    "flex w-full items-center justify-between px-2 py-3 text-left text-sm font-semibold transition-colors hover:text-primary",
                    (pathname.startsWith("/news") || pathname.startsWith("/blog")) &&
                      "text-primary"
                  )}
                >
                  <span>Assets</span>
                  <ChevronRight
                    className={cn(
                      "size-4 transition-transform duration-300",
                      isAssetsOpen && "rotate-90"
                    )}
                    aria-hidden
                  />
                </button>

                <div
                  className={cn(
                    "overflow-hidden transition-all duration-300 ease-out",
                    isAssetsOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0"
                  )}
                >
                  <div className="space-y-1 pb-3 pl-3">
                    {ASSETS.map((asset) => (
                      <Link
                        key={asset.href}
                        href={asset.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="group flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <asset.icon className="size-4" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span
                            className={cn(
                              "block text-sm font-medium transition-colors group-hover:text-primary",
                              pathname.startsWith(asset.href) && "text-primary"
                            )}
                          >
                            {asset.label}
                          </span>
                          <span className="block text-xs leading-4 text-muted-foreground">
                            {asset.description}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {DIRECT_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "block px-2 py-3 text-sm font-semibold transition-colors hover:text-primary",
                    pathname === link.href && "text-primary"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="border-t pt-4">
              <Link
                href={FREE_TRIAL_WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Try for free
              </Link>
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}
