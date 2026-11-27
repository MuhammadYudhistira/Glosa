import { describe, expect, it } from "vitest"
import glosses from "./landing-glosses.json"
import { isLookupWord, normalizeWord } from "@/lib/words/normalize"
import { nextWords, wordBounds } from "@/lib/words/word-at"
import { DEMO_PARAGRAPHS } from "./demo-text"
import { demoWords, glossFor, glossKey } from "./demo-words"

describe("demoWords", () => {
  it("lists every word of the demo with the words after it", () => {
    const words = demoWords()
    expect(words[0]).toEqual({ word: "it", next: ["is", "a"] })
    expect(words.some((w) => w.word === "acknowledged")).toBe(true)
  })
  it("has a dictionary answer for every word the demo can tap", () => {
    const missing = demoWords().filter(
      (w) => !(glossKey(w.word, w.next) in glosses)
    )
    expect(missing).toEqual([])
  })
})

describe("glossFor", () => {
  const entry = (word: string, tag: string) =>
    ({
      word,
      entries: [{ tag }],
      phrases: [{ tag }],
      version: null,
    }) as never
  const none = { word: "x", entries: [], phrases: [], version: null }

  it("prefers the exact key, then the bare word", () => {
    const all = {
      "give up now": entry("give", "exact"),
      give: entry("give", "bare"),
    }
    expect(glossFor(all, "give", ["up", "now"])).toBe(all["give up now"])
    expect(glossFor(all, "give", ["x"])).toBe(all.give)
  })
  it("falls back to the first key that starts with the word, without phrases", () => {
    const all = { "truth universally acknowledged": entry("truth", "k") }
    const found = glossFor(all, "truth", ["other"])
    expect(found.entries).toEqual([{ tag: "k" }])
    expect(found.phrases).toEqual([])
  })
  it("does not take a longer word for the word", () => {
    expect(
      glossFor({ "truths are": entry("truths", "k") }, "truth", [])
    ).toEqual({ word: "truth", entries: [], phrases: [], version: null })
    expect(none.entries).toEqual([])
  })
  it("says a word it does not know has no meaning yet", () => {
    expect(glossFor({}, "zzz", [])).toEqual({
      word: "zzz",
      entries: [],
      phrases: [],
      version: null,
    })
  })
})

describe("the demo's page and its dictionary", () => {
  it("reach an answer for every word position wordAt can give", () => {
    const drifted = new Set<string>()
    for (const [index, text] of DEMO_PARAGRAPHS.entries()) {
      for (let at = 0; at < text.length; at += 1) {
        const bounds = wordBounds(text, at)
        if (!bounds) continue
        const word = normalizeWord(text.slice(bounds.start, bounds.end))
        if (!isLookupWord(word)) continue
        const key = glossKey(word, nextWords(text, bounds.end))
        const hasAny = Object.keys(glosses).some(
          (k) => k === word || k.startsWith(`${word} `)
        )
        if (!(key in glosses) && !hasAny) drifted.add(`${index}:${key}`)
      }
    }
    expect([...drifted]).toEqual([])
  })
})
