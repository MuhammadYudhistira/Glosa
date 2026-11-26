import type { HotspotModel } from "@/components/lobby/lobby-data"
import { HOTSPOT_SPOTS, type HotspotId } from "@/components/lobby/scene/layout"
import { GENRE_VALUES } from "@/lib/genre"

/** The first shelf section in the room stands for the whole shelf. */
const SHELF = HOTSPOT_SPOTS.map((spot) => spot.id).find((id) =>
  (GENRE_VALUES as ReadonlyArray<string>).includes(id)
)
if (SHELF === undefined) throw new Error("the room has no shelf section")

/** What a visitor sees in the room: names only, nothing opens (spec landing §3.4). */
export const LANDING_HOTSPOTS: Array<HotspotModel> = [
  { id: SHELF, label: "Rak Saya", count: null },
  { id: "meja-admin", label: "Meja tulis", count: null },
  { id: "meja-baca", label: "Kursi baca", count: null },
  { id: "papan", label: "Papan gabus", count: null },
]

export const LANDING_NOTES: Partial<Record<HotspotId, string>> = {
  [SHELF]: "Rak Saya — buku EPUB-mu tersusun di sini.",
  "meja-admin": "Kosakata dari bacaan, siap diulang.",
  "meja-baca": "Lanjutkan bab terakhirmu.",
  papan: "Sorotan & kartu kutipan.",
}
