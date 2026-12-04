import type { Point3 } from "./layout"

/**
 * The books on the shelves, as data (spec 3H §3.5). Pure: no three.js, so
 * React and the tests can use it. The packing of the bookcase's rows is
 * written in Task 9; only the shape of a book stays from the genre shelves.
 */

/** One book standing on a shelf: its centre, its size (X deep, Y tall, Z thick) and its hue. */
export type BookInstance = { position: Point3; size: Point3; hue: number }
