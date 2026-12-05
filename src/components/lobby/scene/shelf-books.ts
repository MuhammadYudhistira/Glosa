import { FLOOR2, GALLERY, type Point3, RAK } from "./layout"

/**
 * The books on the shelves, as data (spec 3H §3.5). Pure: no three.js, so
 * React and the tests can use it; spines.ts draws it.
 */

/**
 * One book standing on a shelf, in room space: its centre, its size (X thick,
 * Y tall, Z deep) and its hue.
 */
export type BookInstance = { position: Point3; size: Point3; hue: number }

/** The back panel's thickness: books lean on it. */
const BACK = 0.04
/** Room left at each end of a bookcase, clear of the side panels. */
const END = 0.08
/** The divider between two bays of the bookcase: books do not stand on it. */
const DIVIDER = 0.06
/** A fixed pseudo-random value in [0, 1) for book `i` (Knuth's multiplicative hash). */
const h = (i: number) => ((i * 2654435761) >>> 0) / 2 ** 32

type Case = {
  x0: number
  x1: number
  /** The floor the case stands on. */
  base: number
  /** The tops of the shelves, from `base`. */
  rows: ReadonlyArray<number>
  depth: number
  /** The tallest a book may be. */
  rowHeight: number
}

/** The bays the bookcase is built in (room-furniture.ts: one per metre). */
const baysOf = (x0: number, x1: number) => Math.max(1, Math.round(x1 - x0))

/**
 * Where up to `count` books stand in a case: the lowest shelf first, left to
 * right, each as thick and tall as its index says. Stops when the top shelf
 * is full. Never on a divider between bays.
 */
function fill(
  c: Case,
  count: number
): Array<{ position: Point3; size: Point3 }> {
  const bays = baysOf(c.x0, c.x1)
  const step = (c.x1 - c.x0) / bays
  const left = c.x0 + END
  const right = c.x1 - END
  const spots: Array<{ position: Point3; size: Point3 }> = []
  let row = 0
  let x = left
  for (let i = 0; i < count; i++) {
    const thick = 0.04 + 0.03 * h(i)
    const tall = Math.min(c.rowHeight - 0.08, 0.22 + 0.2 * h(i + 7))
    for (;;) {
      // Past a divider (and the room it takes) when the book would touch one.
      const bay = Math.round((x - c.x0) / step)
      const divider = c.x0 + bay * step
      if (
        bay > 0 &&
        bay < bays &&
        x < divider + DIVIDER / 2 &&
        x + thick > divider - DIVIDER / 2
      ) {
        x = divider + DIVIDER / 2
        continue
      }
      break
    }
    if (x + thick > right) {
      row++
      x = left
    }
    if (row >= c.rows.length) break
    const deep = c.depth - 0.2
    spots.push({
      position: [
        x + thick / 2,
        c.base + c.rows[row] + tall / 2,
        BACK + deep / 2,
      ],
      size: [thick, tall, deep],
    })
    x += thick
  }
  return spots
}

const RAK_CASE: Case = {
  x0: RAK.x0,
  x1: RAK.x1,
  base: 0,
  rows: RAK.rows,
  depth: RAK.depth,
  rowHeight: RAK.rowHeight,
}
const GALLERY_CASE: Case = {
  x0: GALLERY.x0,
  x1: GALLERY.x1,
  base: FLOOR2,
  rows: GALLERY.rows,
  depth: GALLERY.depth,
  rowHeight: GALLERY.rowHeight,
}

/** The most spines the bookcase holds, counted by filling it to the top. */
export const RAK_CAPACITY: number = fill(RAK_CASE, 100_000).length
/** The most spines the gallery holds. */
export const GALLERY_SPINE_CAPACITY: number = fill(GALLERY_CASE, 100_000).length

const stand = (c: Case, hues: ReadonlyArray<number>, capacity: number) =>
  fill(c, Math.min(hues.length, capacity)).map((spot, i): BookInstance => ({
    ...spot,
    hue: hues[i],
  }))

/** One spine per book of the bookcase, the newest (first) at the bottom left; hues past the capacity are left out. */
export const rakBooks = (hues: ReadonlyArray<number>): Array<BookInstance> =>
  stand(RAK_CASE, hues, RAK_CAPACITY)

/** The finished books' spines on the gallery's shelves, in the same order. */
export const gallerySpines = (
  hues: ReadonlyArray<number>
): Array<BookInstance> => stand(GALLERY_CASE, hues, GALLERY_SPINE_CAPACITY)
