import { describe, expect, it } from "vitest"
import {
  asAnnotation,
  highlightDecorations,
  offsetIn,
  partsOfRange,
  snapToWords,
} from "./demo-highlights"

function paragraphs(...texts: Array<string>) {
  const root = document.createElement("div")
  for (const [i, text] of texts.entries()) {
    const p = document.createElement("p")
    p.dataset.paragraph = String(i)
    const a = document.createElement("span")
    a.textContent = text.slice(0, 3)
    p.append(a, document.createTextNode(text.slice(3)))
    root.append(p)
  }
  document.body.append(root)
  return [...root.querySelectorAll("p")]
}

describe("demo highlights", () => {
  it("measures offsets across the spans of a paragraph", () => {
    const [p] = paragraphs("It is a truth")
    expect(offsetIn(p, p.lastChild!, 2)).toBe(5)
  })
  it("cuts a selection into a part per paragraph", () => {
    const ps = paragraphs("It is a truth", "However little known")
    const range = document.createRange()
    range.setStart(ps[0].lastChild!, 3) // "It is| a truth"
    range.setEnd(ps[1].firstChild!.firstChild!, 3) // "How|ever"
    expect(partsOfRange(ps, range)).toEqual([
      { paragraph: 0, start: 6, end: 13 },
      { paragraph: 1, start: 0, end: 3 },
    ])
  })
  it("draws a highlight only in its paragraphs", () => {
    const h = {
      id: "h1",
      color: "pink" as const,
      note: "",
      text: "x",
      parts: [{ paragraph: 1, start: 0, end: 3 }],
    }
    expect(highlightDecorations([h], 0)).toEqual([])
    expect(highlightDecorations([h], 1)).toEqual([
      { start: 0, end: 3, kind: "highlight", id: "h1", color: "pink" },
    ])
  })
  it("passes for an annotation in the reader's popups", () => {
    const a = asAnnotation({
      id: "h1",
      color: "green",
      note: "catatan",
      text: "truth",
      parts: [],
    })
    expect(a).toMatchObject({
      id: "h1",
      kind: "highlight",
      color: "green",
      note: "catatan",
      excerpt: "truth",
      deletedAt: null,
    })
  })
})

describe("snapToWords", () => {
  const text = "It is a truth universally acknowledged"
  it("widens a part that starts or ends inside a word", () => {
    // "It is a t|ru|th"
    expect(snapToWords(text, { start: 9, end: 11 })).toEqual({
      start: 8,
      end: 13,
    })
  })
  it("keeps a part that already holds whole words", () => {
    expect(snapToWords(text, { start: 8, end: 13 })).toEqual({
      start: 8,
      end: 13,
    })
  })
  it("does not reach into the word before a space or after one", () => {
    // " truth " with its spaces: the words beside it stay out.
    expect(snapToWords(text, { start: 7, end: 14 })).toEqual({
      start: 7,
      end: 14,
    })
  })
})
