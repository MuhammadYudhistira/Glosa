import { describe, expect, it } from "vitest"
import glosses from "./landing-glosses.json"
import { demoWords, glossKey } from "./demo-words"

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
