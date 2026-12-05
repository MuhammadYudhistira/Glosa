import { type Box2 } from "./walk"

/**
 * The study room, in metres (spec 3H §3). X runs along the back wall
 * (Z = 0), Z along the left wall (X = 0), Y up. The camera looks from +X +Z,
 * so those two walls are the back of a diorama with no front walls and no
 * roof; the second floor is a balcony along both. The numbers follow the
 * approved mockup (docs/superpowers/specs/mockups/ruang-studi-gotik.html)
 * plus 4 on x and z: the mockup's floor runs -4..4, the app's 0..8. Pure
 * data: no three.js, so tests and the hotspot layer can use it. The tests
 * decide the positions.
 */
export type Point2 = readonly [number, number]
export type Point3 = readonly [number, number, number]

/** A point from one value per axis (0: x, 1: y, 2: z). */
export const pointOf = (at: (axis: 0 | 1 | 2) => number): Point3 => [
  at(0),
  at(1),
  at(2),
]

/** The floor is width × depth; `pad` is the margin the camera keeps around the room. */
export const ROOM = { width: 8, depth: 8, height: 8.4, pad: 1.2 } as const

/** The height of the second floor (the balcony). */
export const FLOOR2 = 4

/** The balcony: a strip along the back wall and one along the left wall. */
export const BALCONY = {
  back: { x0: 1.15, x1: 8, z0: 0, z1: 1.4 },
  left: { x0: 0, x1: 1.15, z0: 0, z1: 7.4 },
} as const

/** The stairs up to the balcony, along the right edge of the back strip. */
export const STAIRS = {
  x0: 6.75,
  x1: 7.8,
  zTop: 1.4,
  zBottom: 6.6,
  steps: 16,
} as const

/** The two tall windows in the left wall (x = 0), at these z. */
export const WINDOWS = {
  width: 1.4,
  sill: 0.75,
  straight: 2.2,
  point: 0.75,
  zs: [3.3, 6.2],
} as const

/** The rose window in the left wall, and the round window (oculus) in the back wall. */
export const ROSE = { y: 6.35, z: 4.55, r: 1.45 } as const
export const OCULUS = { x: 7.05, y: 6.7, r: 0.62 } as const

/** The fireplace in the corner, turned to face the room. */
export const FIRE_AT: Point2 = [0.75, 0.75]
export const FIRE_TURN = Math.PI / 4

/** The star map on the chimney breast, and the turn it faces the room with. */
export const STAR_MAP = {
  at: [1.054, 6.15, 1.054] as Point3,
  r: 0.95,
  turn: Math.PI / 4,
}

/** The bookcase along the back wall: `rows` are the tops of the shelves. */
export const RAK = {
  x0: 1.8,
  x1: 7.95,
  depth: 0.5,
  height: 3.6,
  rows: [0.12, 0.8, 1.48, 2.16, 2.84],
  rowHeight: 0.6,
} as const

/** The rolling ladder against the bookcase. */
export const LADDER_AT: Point2 = [3.9, 0.75]

/** The gallery of finished books, on the balcony's wall. */
export const GALLERY = {
  x0: 2.0,
  x1: 6.35,
  depth: 0.4,
  height: 1.3,
  rows: [0.1, 0.52, 0.94],
  rowHeight: 0.38,
  covers: [2.25, 2.75, 3.65, 4.15, 5.05, 5.55],
  coverY: 5.67,
  coverZ: 0.2,
} as const
export const GALLERY_SLOTS = 6

/** The four places of the study, in tab order. */
export type HotspotId = "rak" | "meja-baca" | "katalog" | "peta-bintang"
export const HOTSPOT_IDS: ReadonlyArray<HotspotId> = [
  "rak",
  "meja-baca",
  "katalog",
  "peta-bintang",
]
export const isHotspotId = (value: unknown): value is HotspotId =>
  HOTSPOT_IDS.includes(value as HotspotId)

/**
 * One piece of furniture. `at`: centre of its footprint; `y`: what it stands
 * on (0 = the floor); `size`: width (X), height, depth (Z) before its `turn`
 * about Y; `solid`: whether Anda walks around it; `serves`: the place a tap on
 * it opens (null: decor or structure, never picked).
 */
export type Furnishing = {
  id: string
  at: Point2
  size: Point3
  turn: number
  y?: number
  solid: boolean
  serves: HotspotId | null
}

const ARMCHAIR_AT: Point2 = [2.85, 3.0]
const ARMCHAIR_TURN = Math.PI / 4 + 0.25
const DESK_AT: Point2 = [0.55, 6.2]

/** Everything Anda walks around, and what each piece serves (null: decor or structure). */
export const FURNITURE: ReadonlyArray<Furnishing> = [
  {
    id: "fireplace",
    at: FIRE_AT,
    size: [2.4, 1.7, 1.4],
    turn: FIRE_TURN,
    solid: true,
    serves: null,
  },
  {
    id: "rak",
    at: [(RAK.x0 + RAK.x1) / 2, RAK.depth / 2],
    size: [RAK.x1 - RAK.x0, RAK.height, RAK.depth],
    turn: 0,
    solid: true,
    serves: "rak",
  },
  {
    id: "ladder",
    at: LADDER_AT,
    size: [0.6, 3.75, 0.5],
    turn: 0,
    solid: false,
    serves: "rak",
  },
  {
    id: "armchair",
    at: ARMCHAIR_AT,
    size: [1.0, 1.3, 1.0],
    turn: ARMCHAIR_TURN,
    solid: true,
    serves: "meja-baca",
  },
  {
    id: "sideTable",
    at: [3.37, 2.32],
    size: [0.5, 0.65, 0.5],
    turn: 0,
    solid: true,
    serves: "meja-baca",
  },
  {
    id: "desk",
    at: DESK_AT,
    size: [1.8, 0.85, 0.85],
    turn: Math.PI / 2,
    solid: true,
    serves: "katalog",
  },
  {
    id: "deskChair",
    at: [1.27, 6.2],
    size: [0.55, 1.4, 0.55],
    turn: Math.PI / 2,
    solid: true,
    serves: "katalog",
  },
  {
    id: "stairs",
    at: [(STAIRS.x0 + STAIRS.x1) / 2, (STAIRS.zTop + STAIRS.zBottom) / 2],
    size: [STAIRS.x1 - STAIRS.x0 + 0.1, FLOOR2, STAIRS.zBottom - STAIRS.zTop],
    turn: 0,
    solid: true,
    serves: null,
  },
  ...(
    [
      [3.0, 1.48],
      [5.1, 1.48],
      [1.23, 1.5],
      [1.23, 4.9],
      [1.23, 7.3],
    ] as const
  ).map((at, i): Furnishing => ({
    id: `post${i}`,
    at,
    size: [0.22, FLOOR2, 0.22],
    turn: 0,
    solid: true,
    serves: null,
  })),
  {
    id: "globe",
    at: [5.9, 5.9],
    size: [0.7, 1.4, 0.7],
    turn: 0,
    solid: true,
    serves: null,
  },
  {
    id: "cat",
    at: [4.9, 5.0],
    size: [0.7, 0.4, 0.5],
    turn: 0.6,
    solid: true,
    serves: null,
  },
  {
    id: "plant",
    at: [0.45, 4.75],
    size: [0.6, 0.9, 0.6],
    turn: 0,
    solid: true,
    serves: null,
  },
]

/** A footprint on the floor, from the centre, size and quarter turn. */
export function footprint(f: { at: Point2; size: Point3; turn: number }): Box2 {
  const odd = Math.round(f.turn / (Math.PI / 2)) % 2 !== 0
  const width = odd ? f.size[2] : f.size[0]
  const depth = odd ? f.size[0] : f.size[2]
  return {
    x0: f.at[0] - width / 2,
    x1: f.at[0] + width / 2,
    z0: f.at[1] - depth / 2,
    z1: f.at[1] + depth / 2,
  }
}

/** Where "Anda" stands on a first visit, and how much room they take. */
export const ANDA_START: Point2 = [4.6, 6.2]
export const ANDA_RADIUS = 0.3

/** Where the sign-in pages zoom the still image: the writing desk. */
export const ADMIN_DESK: Point2 = DESK_AT

/** Where Anda may walk: the ground floor, clear of the walls. */
export const WALK_BOUNDS: Box2 = { x0: 0.3, x1: 7.9, z0: 0.6, z1: 7.9 }

export function walkBlockers(): Array<Box2> {
  return FURNITURE.filter((f) => f.solid).map(footprint)
}

/** `label`: where the place's label floats; `stand`: where "Anda" walks to. */
export type HotspotSpot = { id: HotspotId; label: Point3; stand: Point2 }

/** In tab order (spec 3H §3.4). */
export const HOTSPOT_SPOTS: ReadonlyArray<HotspotSpot> = [
  { id: "rak", label: [LADDER_AT[0], 2.2, 0.3], stand: [4.2, 1.25] },
  {
    id: "meja-baca",
    label: [ARMCHAIR_AT[0], 1.5, ARMCHAIR_AT[1]],
    stand: [3.75, 3.85],
  },
  {
    id: "katalog",
    label: [DESK_AT[0], 1.3, DESK_AT[1]],
    stand: [1.85, 5.5],
  },
  {
    id: "peta-bintang",
    label: [STAR_MAP.at[0], STAR_MAP.at[1], STAR_MAP.at[2]],
    stand: [6.2, 7.0],
  },
]

export function spotOf(id: HotspotId): HotspotSpot {
  const spot = HOTSPOT_SPOTS.find((candidate) => candidate.id === id)
  if (!spot) throw new Error(`No hotspot ${id}`)
  return spot
}
