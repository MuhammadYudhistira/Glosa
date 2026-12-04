import { lobbyHotspots } from "@/components/lobby/lobby-data"
import type { HotspotId } from "@/components/lobby/scene/layout"

/** What a visitor sees in the room: names only, nothing opens (spec landing §3.4). */
export const LANDING_HOTSPOTS = lobbyHotspots()

export const LANDING_NOTES: Record<HotspotId, string> = {
  rak: "Rak buku — buku EPUB-mu tersusun di sini.",
  "meja-baca": "Lanjutkan bab terakhirmu.",
  katalog: "Kosakata dan sorotan dari bacaan, siap diulang.",
  "peta-bintang": "Kebiasaan dan kilas balik bacaanmu.",
}
