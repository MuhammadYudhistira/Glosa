import {
  BALCONY,
  FLOOR2,
  FURNITURE,
  type Furnishing,
  type HotspotId,
  type Point3,
  footprint,
  pointOf,
} from "./layout"

/**
 * One box that answers a tap (spec 3G §4): the place it belongs to, and
 * whether it is a main box (a small piece is only part of a place's hit
 * area, and never where the button or the dot sits).
 */
export type PickVolume = {
  id: HotspotId
  min: Point3
  max: Point3
  main: boolean
}

/** A piece whose largest side is below this gets TAP_PAD all round: a finger is wider than a mug. */
const SMALL_PIECE = 0.6
const TAP_PAD = 0.15
/** A piece smaller than this in every side is not a main box. */
const MAIN_MIN = 0.35

/** The box of a piece that serves a place; decor and structure have none (spec 3H §3.6). */
function furnishingVolume(
  piece: Furnishing & { serves: HotspotId }
): PickVolume {
  const { x0, x1, z0, z1 } = footprint(piece)
  const base = piece.y ?? 0
  const largest = Math.max(...piece.size)
  const pad = largest < SMALL_PIECE ? TAP_PAD : 0
  return {
    id: piece.serves,
    min: [x0 - pad, Math.max(0, base - pad), z0 - pad],
    max: [x1 + pad, base + piece.size[1] + pad, z1 + pad],
    main: largest >= MAIN_MIN,
  }
}

export const PICK_VOLUMES: ReadonlyArray<PickVolume> = [
  ...FURNITURE.filter(
    (f): f is Furnishing & { serves: HotspotId } => f.serves !== null
  ).map(furnishingVolume),
  // The star map on the chimney breast.
  {
    id: "peta-bintang",
    min: [0.3, 5.0, 0.3],
    max: [1.8, 7.3, 1.8],
    main: true,
  },
  // The observatory's corner on the balcony.
  {
    id: "peta-bintang",
    min: [0, FLOOR2, 2.0],
    max: [BALCONY.left.x1, FLOOR2 + 2.0, 6.0],
    main: true,
  },
]

export function volumesOf(id: HotspotId): Array<PickVolume> {
  return PICK_VOLUMES.filter((volume) => volume.id === id)
}

const sizeOf = (v: PickVolume) =>
  (v.max[0] - v.min[0]) * (v.max[1] - v.min[1]) * (v.max[2] - v.min[2])

/**
 * Where a place's invisible button and its still-image dot sit: the middle of
 * its biggest main box, which always lies inside the place's hit area.
 */
export function anchorOf(id: HotspotId): Point3 {
  const boxes = volumesOf(id).filter((volume) => volume.main)
  const biggest = boxes.reduce((a, b) => (sizeOf(b) > sizeOf(a) ? b : a))
  return pointOf((k) => (biggest.min[k] + biggest.max[k]) / 2)
}
