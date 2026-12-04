import {
  FLOOR2,
  HOTSPOT_SPOTS,
  type HotspotId,
  type Point3,
  spotOf,
} from "./layout"

/** The glow ring on the floor (spec 3G §3.4): thin, so its band is this wide. */
export const RING_INNER = 0.13
export const RING_OUTER = 0.22
/** The picked or hovered place's ring is this much wider than the others. */
export const RING_STRONG_SCALE = 1.2

/**
 * A ring's centre is where Anda stands for that place (`stand`: clear floor,
 * and where the walk ends), except where the piece asks for its own spot. The
 * star map's ring lies on the observatory floor of the balcony (spec 3H §3.4),
 * so a ring has a height of its own.
 */
const RING_AT: Partial<Record<HotspotId, Point3>> = {
  rak: [4.3, 0.02, 1.85],
  "meja-baca": [2.85, 0.02, 3.0],
  katalog: [1.1, 0.02, 6.2],
  "peta-bintang": [0.6, FLOOR2 + 0.02, 2.75],
}

export function ringOf(id: HotspotId): Point3 {
  const at = RING_AT[id]
  if (at) return at
  const [x, z] = spotOf(id).stand
  return [x, 0.02, z]
}

/** One ring per place, in the hotspots' order. */
export const RING_SPOTS: ReadonlyArray<{ id: HotspotId; at: Point3 }> =
  HOTSPOT_SPOTS.map(({ id }) => ({ id, at: ringOf(id) }))
