import {
  FURNITURE,
  type HotspotId,
  LADDER_AT,
  type Point2,
  STAR_MAP,
} from "./layout"

export type ActivityId = "duduk-baca" | "ambil-buku" | "menulis"

export const WALK_SPEED = 1.4
export const WALK_MAX_SECONDS = 0.9
export const ACTIVITY_SECONDS = 0.6

/** Long paths speed up so the walk ends within 0.9 s (spec 3F §4A.1). */
export function walkSpeed(length: number): number {
  return Math.max(WALK_SPEED, length / WALK_MAX_SECONDS)
}

export const ACTIVITY_OF: Record<HotspotId, ActivityId> = {
  rak: "ambil-buku",
  "meja-baca": "duduk-baca",
  katalog: "menulis",
  "peta-bintang": "ambil-buku", // Task 11: "menengadah"
}

const at = (id: string): Point2 => {
  const piece = FURNITURE.find((f) => f.id === id)
  if (!piece) throw new Error(`No furniture ${id}`)
  return piece.at
}

/**
 * The activities done sitting: where Anda sits, in the chair (spec 3F
 * §4A.1). Anda slides there from the stand point as the pose sits down,
 * and back to the stand point before walking on.
 */
const SEATS: Partial<Record<HotspotId, Point2>> = {
  "meja-baca": [at("armchair")[0], at("armchair")[1] + 0.12],
  katalog: [at("deskChair")[0], at("deskChair")[1]],
}

export function seatOf(id: HotspotId): Point2 | null {
  return SEATS[id] ?? null
}

export function facingOf(id: HotspotId): Point2 {
  switch (id) {
    case "rak":
      return [LADDER_AT[0], 0]
    case "meja-baca":
      // Seated in the armchair, looking out into the room.
      return [at("armchair")[0] + 1, at("armchair")[1] + 1]
    case "katalog":
      return at("desk")
    case "peta-bintang":
      return [STAR_MAP.at[0], STAR_MAP.at[2]]
  }
}

export type Pose = {
  drop: number
  lean: number
  head: number
  arms: readonly [number, number]
  hips: readonly [number, number]
  knees: readonly [number, number]
}

export const STAND: Pose = {
  drop: 0,
  lean: 0,
  head: 0,
  arms: [0, 0],
  hips: [0, 0],
  knees: [0, 0],
}

/** Starting values; tune by eye in the harness (Task 2), the tests only check the shape. */
export const POSES: Record<ActivityId, Pose> = {
  "duduk-baca": {
    drop: 0.31,
    lean: -0.15,
    head: 0.35,
    arms: [0.9, 0.9],
    hips: [1.5, 1.5],
    knees: [1.5, 1.5],
  },
  "ambil-buku": {
    drop: 0,
    lean: -0.1,
    head: -0.35,
    arms: [0, 2.6],
    hips: [0, 0],
    knees: [0, 0],
  },
  menulis: {
    drop: 0.31,
    lean: 0.25,
    head: 0.5,
    arms: [0.7, 1.1],
    hips: [1.5, 1.5],
    knees: [1.5, 1.5],
  },
}

export const HELD: Partial<Record<ActivityId, "buku">> = {
  "duduk-baca": "buku",
  "ambil-buku": "buku",
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const pair = (
  a: readonly [number, number],
  b: readonly [number, number],
  k: number
) => [mix(a[0], b[0], k), mix(a[1], b[1], k)] as const

export function poseAt(activity: ActivityId, t: number): Pose {
  const target = POSES[activity]
  if (t <= 0) return STAND
  if (t >= 1) return target
  const k = ease(t)
  return {
    drop: mix(STAND.drop, target.drop, k),
    lean: mix(STAND.lean, target.lean, k),
    head: mix(STAND.head, target.head, k),
    arms: pair(STAND.arms, target.arms, k),
    hips: pair(STAND.hips, target.hips, k),
    knees: pair(STAND.knees, target.knees, k),
  }
}
