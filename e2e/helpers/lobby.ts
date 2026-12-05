import type { Page } from "@playwright/test"

/** The key the room keeps once the exterior intro has played (src/lib/local/keys.ts). */
export const INTRO_SEEN_KEY = "glosa:intro-seen-v1"

/** Marks the exterior intro as seen on this device, before any page script runs. */
export async function markIntroSeen(page: Page): Promise<void> {
  await page.addInitScript((key) => {
    try {
      localStorage.setItem(key, "1")
    } catch {
      // storage can be unavailable on about:blank
    }
  }, INTRO_SEEN_KEY)
}
