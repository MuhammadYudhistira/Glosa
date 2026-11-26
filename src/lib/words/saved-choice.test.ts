import { describe, expect, it } from "vitest"
import { savedChoice } from "./saved-choice"
import type { LookupResult } from "./types"

const ran: LookupResult = {
  word: "ran",
  entries: [
    { headword: "run", pos: "verb", meanings: ["berlari", "menjalankan"] },
    { headword: "run", pos: "noun", meanings: ["lari", "berlari"] },
    { headword: "ran", pos: "noun", meanings: ["nama"] },
  ],
  phrases: [],
  version: null,
}
const empty: LookupResult = {
  word: "zzz",
  entries: [],
  phrases: [],
  version: null,
}

describe("savedChoice", () => {
  it("saves the phrase shown first", () => {
    const withPhrase = {
      ...ran,
      phrases: [{ headword: "run up", meanings: ["menaikkan"] }],
    }
    expect(savedChoice(withPhrase, "ran")).toEqual({
      headword: "run up",
      pos: "phrase",
      meanings: ["menaikkan"],
    })
  })

  it("otherwise saves the base form with its meanings, without repeats", () => {
    expect(savedChoice(ran, "ran")).toEqual({
      headword: "run",
      pos: "verb",
      meanings: ["berlari", "menjalankan", "lari"],
    })
  })

  it("otherwise saves the word as tapped", () => {
    expect(savedChoice(empty, "zzz")).toEqual({
      headword: "zzz",
      pos: null,
      meanings: [],
    })
    expect(savedChoice(null, "took")).toEqual({
      headword: "took",
      pos: null,
      meanings: [],
    })
  })
})
