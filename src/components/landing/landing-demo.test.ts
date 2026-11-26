import { describe, expect, it } from "vitest"
import { DICT_SOURCES } from "@/lib/words/types"
import { DEMO_GLOSSES, DEMO_LEFT, DEMO_RIGHT, FIRST_WORD } from "./landing-demo"

const words = [...DEMO_LEFT, ...DEMO_RIGHT].filter(
  (piece) => typeof piece !== "string"
)

describe("landing demo", () => {
  it("gives every tappable word a meaning with a known source", () => {
    expect(words.length).toBeGreaterThanOrEqual(3)
    for (const word of words) {
      const gloss = DEMO_GLOSSES[word.id]
      expect(gloss.senses.length).toBeGreaterThan(0)
      expect(gloss.sources.length).toBeGreaterThan(0)
      for (const source of gloss.sources) expect(DICT_SOURCES).toContain(source)
    }
  })

  it("starts on a word that is on the first page", () => {
    expect(
      DEMO_LEFT.some(
        (piece) => typeof piece !== "string" && piece.id === FIRST_WORD
      )
    ).toBe(true)
  })
})
