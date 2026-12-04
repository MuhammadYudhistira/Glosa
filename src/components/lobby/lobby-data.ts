import type { ShelfBook } from "@/lib/book-types"
import { type ShelfFilter, countBooks } from "@/lib/shelf"
import { GALLERY_SLOTS, type HotspotId } from "./scene/layout"

export const RECENT_LIMIT = 5

/** What the lobby shows from the shelf (spec 1D §3.2). */
export type LobbySummary = {
  counts: Record<ShelfFilter, number>
  trolley: Array<ShelfBook>
  /** Books opened before, last opened first. */
  recent: Array<ShelfBook>
  /** The book the reading table opens: the one opened last on the server. */
  lastRead: ShelfBook | null
  /** The newest finished books for the gallery, the last finished first. */
  finished: Array<ShelfBook>
  finishedCount: number
}

export function summarizeLobby(books: ReadonlyArray<ShelfBook>): LobbySummary {
  const opened = books
    .filter((book) => book.lastOpenedAt !== null)
    .sort((a, b) => (b.lastOpenedAt ?? "").localeCompare(a.lastOpenedAt ?? ""))
  const finished = books
    .filter((book) => book.finishedAt !== null)
    .sort((a, b) => (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""))
  return {
    counts: countBooks(books),
    trolley: books.filter((book) => book.genre === null),
    recent: opened.slice(0, RECENT_LIMIT),
    lastRead: opened.length > 0 ? opened[0] : null,
    finished: finished.slice(0, GALLERY_SLOTS),
    finishedCount: finished.length,
  }
}

/** What a hotspot says (spec 1D §5.1). */
export type HotspotModel = {
  id: HotspotId
  label: string
}

/** The study's four places, in tab order (spec 3H §3.4). */
export function lobbyHotspots(): Array<HotspotModel> {
  return [
    { id: "rak", label: "Rak buku" },
    { id: "meja-baca", label: "Kursi baca" },
    { id: "katalog", label: "Meja tulis" },
    { id: "peta-bintang", label: "Peta bintang" },
  ]
}
