import type { Platform } from "@/lib/types"

export const PLATFORMS: Platform[] = ["ANDROID", "IOS"]

export const PLATFORM_LABELS: Record<Platform, string> = { ANDROID: "Android", IOS: "iOS" }

export const VERSION_PATTERN = /^\d+\.\d+(\.\d+)?$/

export function compareVersions(a: string, b: string) {
  const left = a.split(".").map(Number)
  const right = b.split(".").map(Number)
  for (let i = 0; i < 3; i++) {
    const diff = (left[i] || 0) - (right[i] || 0)
    if (diff !== 0) return Math.sign(diff)
  }
  return 0
}

/** The seed stores the bare store home pages; they don't lead to the app. */
export function isPlaceholderStoreUrl(url: string) {
  return /^https:\/\/(play\.google\.com|apps\.apple\.com)\/?$/.test(url)
}
