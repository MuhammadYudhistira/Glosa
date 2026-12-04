import { describe, expect, it } from "vitest"
import { sherlock } from "@/components/shelf/fixtures"
import type { ShelfBook } from "@/lib/book-types"
import { RECENT_LIMIT, lobbyHotspots, summarizeLobby } from "./lobby-data"
import { GALLERY_SLOTS } from "./scene/layout"

const book = (id: string, changes: Partial<ShelfBook> = {}): ShelfBook => ({
  ...sherlock,
  id,
  title: `Buku ${id}`,
  ...changes,
})

describe("summarizeLobby", () => {
  it("counts the books per zone and lists the trolley", () => {
    const summary = summarizeLobby([
      book("a"),
      book("b", { genre: null }),
      book("c", { genre: "lainnya" }),
    ])
    expect(summary.counts.misteri_thriller).toBe(1)
    expect(summary.counts.lainnya).toBe(1)
    expect(summary.counts.troli).toBe(1)
    expect(summary.trolley.map(({ id }) => id)).toEqual(["b"])
  })

  it("lists the books opened last, newest first, and hands the last one to the reading table", () => {
    const opened = Array.from({ length: 7 }, (_, i) =>
      book(String(i), { lastOpenedAt: `2026-10-1${i}T08:00:00+00:00` })
    )
    const summary = summarizeLobby([...opened, book("never")])
    expect(summary.recent.map(({ id }) => id)).toEqual([
      "6",
      "5",
      "4",
      "3",
      "2",
    ])
    expect(summary.recent).toHaveLength(RECENT_LIMIT)
    expect(summary.lastRead?.id).toBe("6")
  })

  it("has no last book when nothing was opened yet", () => {
    expect(summarizeLobby([book("a")]).lastRead).toBeNull()
    expect(summarizeLobby([]).recent).toEqual([])
  })
})

describe("lobbyHotspots", () => {
  it("names the four places, in tab order, without counts", () => {
    expect(lobbyHotspots()).toEqual([
      { id: "rak", label: "Rak buku" },
      { id: "meja-baca", label: "Kursi baca" },
      { id: "katalog", label: "Meja tulis" },
      { id: "peta-bintang", label: "Peta bintang" },
    ])
  })
})

describe("finished books", () => {
  it("shows the newest finished that fit the gallery, and counts them all", () => {
    const finished = Array.from({ length: 9 }, (_, i) =>
      book(`f${i}`, {
        finishedAt: `2026-10-${String(i + 10).padStart(2, "0")}T08:00:00+00:00`,
      })
    )
    const summary = summarizeLobby([...finished, book("open")])
    expect(summary.finishedCount).toBe(9)
    expect(summary.finished).toHaveLength(GALLERY_SLOTS)
    expect(summary.finished[0].id).toBe("f8")
    expect(summary.finished.at(-1)?.id).toBe("f3")
  })
})
