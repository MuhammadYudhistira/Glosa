import type { LookupResult } from "@/lib/words/types"

export type Glosses = Record<string, LookupResult>

let loading: Promise<Glosses> | null = null

/** The demo's dictionary, loaded once after the page shows; a failure can be tried again. */
export function loadGlosses(): Promise<Glosses> {
  loading ??= import("./landing-glosses.json").then((m) => m.default as Glosses)
  loading.catch(() => {
    loading = null
  })
  return loading
}
