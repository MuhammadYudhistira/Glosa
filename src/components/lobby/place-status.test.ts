import { describe, expect, it } from "vitest"
import { formatPercent } from "@/lib/progress"
import { type PlaceFacts, placeStatus } from "./place-status"

const none: PlaceFacts = {
  lastRead: null,
  books: 0,
  trolley: 0,
  savedWords: 0,
  monthDays: null,
  highlights: null,
}
const some = (more: Partial<PlaceFacts>): PlaceFacts => ({ ...none, ...more })

describe("placeStatus", () => {
  it("says the last book and how far for the reading chair", () => {
    expect(placeStatus("meja-baca", none)).toBe("Belum ada buku yang dibaca")
    expect(
      placeStatus(
        "meja-baca",
        some({ lastRead: { title: "Emma", percent: 42.9 } })
      )
    ).toBe(`Emma · ${formatPercent(42.9)}`)
  })

  it("counts the books on the shelf, and those still without a genre", () => {
    expect(placeStatus("rak", none)).toBe("Rakmu masih kosong")
    expect(placeStatus("rak", some({ books: 12 }))).toBe("12 buku")
    expect(placeStatus("rak", some({ books: 12, trolley: 2 }))).toBe(
      "12 buku · 2 belum diberi genre"
    )
  })

  it("counts the saved words and the highlights for the writing desk", () => {
    expect(placeStatus("katalog", none)).toBe("Kata dan sorotan dari bacaanmu")
    expect(placeStatus("katalog", some({ savedWords: 12 }))).toBe("12 kata")
    expect(
      placeStatus(
        "katalog",
        some({ savedWords: 12, highlights: { count: 7, more: false } })
      )
    ).toBe("12 kata · 7 sorotan")
    expect(
      placeStatus(
        "katalog",
        some({ savedWords: 0, highlights: { count: 20, more: true } })
      )
    ).toBe("0 kata · 20+ sorotan")
    expect(
      placeStatus("katalog", some({ highlights: { count: 0, more: false } }))
    ).toBe("Kata dan sorotan dari bacaanmu")
  })

  it("counts the reading days of the month for the star map, with a short line while unknown or zero", () => {
    expect(placeStatus("peta-bintang", none)).toBe(
      "Kebiasaan dan kilas balik bacaanmu"
    )
    expect(placeStatus("peta-bintang", some({ monthDays: 0 }))).toBe(
      "Kebiasaan dan kilas balik bacaanmu"
    )
    expect(placeStatus("peta-bintang", some({ monthDays: 9 }))).toBe(
      "9 hari membaca bulan ini"
    )
  })
})
