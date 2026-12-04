import { formatPercent } from "@/lib/progress"
import type { HotspotId } from "./scene/layout"

/**
 * What the lobby already knows about each place (spec 3G §3.5), gathered by
 * LobbyStage from data it has loaded anyway. `null` is "not known yet".
 */
export type PlaceFacts = {
  lastRead: { title: string; percent: number } | null
  books: number
  /** Books without a genre yet. */
  trolley: number
  savedWords: number
  /** This month's reading days; null while the habit is not known. */
  monthDays: number | null
  /** The highlights loaded (at most one page: `more` when it was full); null while not loaded. */
  highlights: { count: number; more: boolean } | null
}

/** The one line a place's card shows under its name. */
export function placeStatus(id: HotspotId, facts: PlaceFacts): string {
  switch (id) {
    case "rak":
      if (facts.books === 0) return "Rakmu masih kosong"
      return facts.trolley > 0
        ? `${facts.books} buku · ${facts.trolley} belum diberi genre`
        : `${facts.books} buku`
    case "meja-baca":
      return facts.lastRead
        ? `${facts.lastRead.title} · ${formatPercent(facts.lastRead.percent)}`
        : "Belum ada buku yang dibaca"
    case "katalog": {
      const { highlights, savedWords } = facts
      const found = highlights !== null && highlights.count > 0
      if (savedWords === 0 && !found) return "Kata dan sorotan dari bacaanmu"
      return found
        ? `${savedWords} kata · ${highlights.count}${highlights.more ? "+" : ""} sorotan`
        : `${savedWords} kata`
    }
    case "peta-bintang":
      return facts.monthDays
        ? `${facts.monthDays} hari membaca bulan ini`
        : "Kebiasaan dan kilas balik bacaanmu"
  }
}
