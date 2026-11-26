import { describe, expect, it } from "vitest"
import { DEFAULT_READER_SETTINGS, THEME_COLORS } from "@/lib/reader-settings"
import { BOOK_WORDS, CHAPTER_WORDS } from "./demo-text"
import {
  demoLocation,
  demoTimeLeft,
  pageCountOf,
  pageFromFraction,
  pageStyle,
  segmentsOf,
} from "./demo-layout"

describe("segmentsOf", () => {
  it("returns the plain text without decorations", () => {
    expect(segmentsOf("abc", [])).toEqual([
      { start: 0, end: 3, text: "abc", marks: [] },
    ])
  })
  it("splits at every boundary and stacks overlapping marks", () => {
    const segments = segmentsOf("It is a truth", [
      { start: 0, end: 5, kind: "highlight", id: "h1", color: "yellow" },
      { start: 3, end: 7, kind: "saved" },
    ])
    expect(segments.map((s) => [s.text, s.marks.map((m) => m.kind)])).toEqual([
      ["It ", ["highlight"]],
      ["is", ["highlight", "saved"]],
      [" a", ["saved"]],
      [" truth", []],
    ])
  })
  it("clamps decorations to the text and ignores empty ones", () => {
    expect(
      segmentsOf("ab", [
        { start: 1, end: 9, kind: "active" },
        { start: 1, end: 1, kind: "saved" },
      ])
    ).toEqual([
      { start: 0, end: 1, text: "a", marks: [] },
      {
        start: 1,
        end: 2,
        text: "b",
        marks: [{ start: 1, end: 2, kind: "active" }],
      },
    ])
  })
})

describe("pages", () => {
  it("counts pages of a column layout", () => {
    expect(pageCountOf(1000, 300, 20)).toBe(4) // 1000 / 320, rounded up
    expect(pageCountOf(0, 300, 20)).toBe(1)
  })
  it("maps a page to the book's fraction and back", () => {
    const location = demoLocation(0, 4, {
      chapterWords: 1000,
      bookWords: 100000,
    })
    expect(location.fraction).toBeCloseTo(0.0025) // first page ends 1/4 into chapter 1
    expect(location.chapter).toBe("Bab 1")
    expect(
      pageFromFraction(location.fraction, 4, {
        chapterWords: 1000,
        bookWords: 100000,
      })
    ).toBe(0)
    expect(
      pageFromFraction(0.5, 4, { chapterWords: 1000, bookWords: 100000 })
    ).toBe(3)
  })
  it("returns every page's own number for its footer fraction", () => {
    const real = { chapterWords: CHAPTER_WORDS, bookWords: BOOK_WORDS }
    for (let pages = 1; pages <= 8; pages += 1) {
      for (let page = 0; page < pages; page += 1) {
        const { fraction } = demoLocation(page, pages, real)
        expect(pageFromFraction(fraction, pages, real)).toBe(page)
      }
    }
  })
  it("says the minutes left in the chapter and the book", () => {
    expect(
      demoTimeLeft(1, 4, { chapterWords: 1000, bookWords: 100000, wpm: 200 })
    ).toEqual({
      chapter: 2.5, // half the chapter, 500 words
      book: 497.5,
    })
  })
})

describe("pageStyle", () => {
  it("turns the settings into the page's CSS variables", () => {
    const style = pageStyle({
      ...DEFAULT_READER_SETTINGS,
      theme: "dark",
      fontSize: 120,
    })
    expect(style["--demo-bg"]).toBe(THEME_COLORS.dark.background)
    expect(style["--demo-text"]).toBe(THEME_COLORS.dark.text)
    expect(style["--demo-font-size"]).toBe("120%")
    expect(style["--demo-line-height"]).toBe("1.5")
  })
})
