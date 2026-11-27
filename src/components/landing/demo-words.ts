// Node runs this file as it is for scripts/build-landing-glosses.ts, so imports
// are relative and spell out their extensions.
import { isLookupWord, normalizeWord } from "../../lib/words/normalize.ts"
import { nextWords } from "../../lib/words/word-at.ts"
import { DEMO_PARAGRAPHS } from "./demo-text.ts"
import type { LookupResult } from "../../lib/words/types.ts"

const TOKEN = /[\p{L}\p{M}'’-]+/gu

/** Every lookup the demo can make: each word with the words after it, as wordAt gives them. */
export function demoWords(): Array<{ word: string; next: Array<string> }> {
  const seen = new Set<string>()
  const words: Array<{ word: string; next: Array<string> }> = []
  for (const text of DEMO_PARAGRAPHS) {
    for (const match of text.matchAll(TOKEN)) {
      const word = normalizeWord(match[0])
      if (!isLookupWord(word)) continue
      const next = nextWords(text, match.index + match[0].length)
      const key = glossKey(word, next)
      if (seen.has(key)) continue
      seen.add(key)
      words.push({ word, next })
    }
  }
  return words
}

/** The JSON's key for a lookup. */
export function glossKey(word: string, next: ReadonlyArray<string>): string {
  return [word, ...next].join(" ")
}

/**
 * The answer for a word: the exact key, else the bare word, else the first key
 * that starts with the word (an entry does not depend on what follows it, so
 * only its phrases are dropped), else an empty answer.
 */
export function glossFor(
  glosses: Partial<Record<string, LookupResult>>,
  word: string,
  next: ReadonlyArray<string>
): LookupResult {
  const exact = glosses[glossKey(word, next)] ?? glosses[word]
  if (exact) return exact
  const prefix = `${word} `
  for (const key of Object.keys(glosses)) {
    const found = key.startsWith(prefix) ? glosses[key] : undefined
    if (found) return { ...found, phrases: [] }
  }
  return { word, entries: [], phrases: [], version: null }
}
