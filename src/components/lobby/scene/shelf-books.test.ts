import { describe, expect, it } from "vitest"
import { FLOOR2, GALLERY, RAK } from "./layout"
import {
  GALLERY_SPINE_CAPACITY,
  RAK_CAPACITY,
  gallerySpines,
  rakBooks,
} from "./shelf-books"

describe("the shelf's books (spec 3H §3.5)", () => {
  it("stands one spine per book, newest first, up to what fits", () => {
    const hues = Array.from({ length: 10 }, (_, i) => i * 30)
    const books = rakBooks(hues)
    expect(books).toHaveLength(10)
    expect(books[0].hue).toBe(0)
    expect(
      rakBooks(Array.from({ length: RAK_CAPACITY + 50 }, () => 1))
    ).toHaveLength(RAK_CAPACITY)
  })
  it("keeps every spine on the bookcase", () => {
    for (const { position } of rakBooks(
      Array.from({ length: RAK_CAPACITY }, () => 1)
    )) {
      expect(position[0]).toBeGreaterThan(RAK.x0)
      expect(position[0]).toBeLessThan(RAK.x1)
      expect(position[1]).toBeLessThan(RAK.height)
    }
  })
  it("leaves the shelf empty without books", () => {
    expect(rakBooks([])).toEqual([])
  })
  it("holds a useful number of books", () => {
    expect(RAK_CAPACITY).toBeGreaterThan(200)
  })
})

describe("the gallery's spines", () => {
  it("stand on the balcony's gallery, inside its width", () => {
    const books = gallerySpines(Array.from({ length: 6 }, (_, i) => i * 40))
    expect(books).toHaveLength(6)
    for (const { position } of books) {
      expect(position[0]).toBeGreaterThan(GALLERY.x0)
      expect(position[0]).toBeLessThan(GALLERY.x1)
      expect(position[1]).toBeGreaterThan(FLOOR2)
      expect(position[1]).toBeLessThan(FLOOR2 + GALLERY.height)
    }
  })
  it("stop at what the rows hold", () => {
    expect(gallerySpines(Array.from({ length: 999 }, () => 1))).toHaveLength(
      GALLERY_SPINE_CAPACITY
    )
  })
})
