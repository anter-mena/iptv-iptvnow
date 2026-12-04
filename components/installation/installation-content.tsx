import type { ReactNode } from "react"

/**
 * Frame around one device guide. The guide itself (installation-firestick.tsx
 * etc.) is an island, picked by slug in src/pages/installation-guides/[device].astro
 * and passed in as children.
 */
export function InstallationContent({ children }: { children?: ReactNode }) {
  if (!children) return null

  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  )
}
