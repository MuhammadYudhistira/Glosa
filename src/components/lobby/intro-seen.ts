import { INTRO_SEEN_KEY } from "@/lib/local/keys"

export function readIntroSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) === "1"
  } catch {
    // Storage off: treated as seen, so the intro never plays on every visit.
    return true
  }
}

export function rememberIntroSeen(): void {
  try {
    localStorage.setItem(INTRO_SEEN_KEY, "1")
  } catch {
    // Nothing to keep it in.
  }
}
