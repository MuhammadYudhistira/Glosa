import { useEffect, useState } from "react"
import type { LookupOutcome } from "@/lib/words/lookup"
import type { WordLookupState } from "@/components/reader/useWordLookup"
import { loadGlosses } from "./demo-glosses-loader"
import { glossFor, glossKey } from "./demo-words"

/** The demo's word lookup: the same states as the reader's, from static data. */
export function useDemoLookup(
  word: string | null,
  next: ReadonlyArray<string>
): { state: WordLookupState; retry: () => void } {
  const key = word === null ? null : glossKey(word, next)
  const [attempt, setAttempt] = useState(0)
  const [done, setDone] = useState<{
    key: string
    attempt: number
    state: WordLookupState
  } | null>(null)

  useEffect(() => {
    if (word === null || key === null) return
    let live = true
    loadGlosses().then(
      (all) => {
        if (!live) return
        const result = glossFor(all, word, next)
        setDone({ key, attempt, state: { kind: "result", result } })
      },
      () => {
        if (live) setDone({ key, attempt, state: { kind: "failed" } })
      }
    )
    return () => {
      live = false
    }
  }, [word, key, attempt])

  const current =
    done && done.key === key && done.attempt === attempt ? done.state : null
  return {
    state: current ?? { kind: "loading", slow: false },
    retry: () => setAttempt((count) => count + 1),
  }
}

/** One lookup for the quote card, which asks for words by itself. */
export function demoLookupOnce(
  word: string,
  next: ReadonlyArray<string> = []
): Promise<LookupOutcome> {
  return loadGlosses().then(
    (all): LookupOutcome => ({
      kind: "result",
      result: glossFor(all, word, next),
    }),
    (): LookupOutcome => ({ kind: "failed" })
  )
}
