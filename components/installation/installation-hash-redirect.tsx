"use client"

import { useEffect } from "react"

import { deviceGuideHref, getDeviceGuide } from "@/lib/installation-guides"

/** Sends old links like /installation-guides#roku to the guide's own page. */
export function InstallationHashRedirect() {
  useEffect(() => {
    const guide = getDeviceGuide(window.location.hash.slice(1))
    if (guide) window.location.replace(deviceGuideHref(guide.slug))
  }, [])

  return null
}
