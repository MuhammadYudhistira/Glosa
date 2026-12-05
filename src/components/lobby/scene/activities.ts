import {
  FURNITURE,
  type HotspotId,
  LADDER_AT,
  type Point2,
  STAR_MAP,
} from "./layout"

export type ActivityId = "ambil-buku" | "duduk-baca" | "menulis" | "menengadah"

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
  "peta-bintang": "menengadah",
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
const turnOf = (id: string): number =>
  FURNITURE.find((f) => f.id === id)?.turn ?? 0
/** The armchair's front, as a direction on the floor. */
const ARMCHAIR_AHEAD: Point2 = [
  Math.sin(turnOf("armchair")),
  Math.cos(turnOf("armchair")),
]
const SEATS: Partial<Record<HotspotId, Point2>> = {
  // A little ahead of the armchair's middle, in line with it.
  "meja-baca": [
    at("armchair")[0] + 0.08 * ARMCHAIR_AHEAD[0],
    at("armchair")[1] + 0.08 * ARMCHAIR_AHEAD[1],
  ],
  // Back from the desk chair's middle, the thighs over the seat to its edge.
  katalog: [at("deskChair")[0] + 0.05, at("deskChair")[1]],
}

export function seatOf(id: HotspotId): Point2 | null {
  return SEATS[id] ?? null
}

export function facingOf(id: HotspotId): Point2 {
  switch (id) {
    case "rak":
      return [LADDER_AT[0], 0]
    case "meja-baca": {
      // Seated in the armchair, looking out into the room the way it faces.
      const [x, z] = SEATS["meja-baca"] ?? at("armchair")
      return [x + ARMCHAIR_AHEAD[0], z + ARMCHAIR_AHEAD[1]]
    }
    case "katalog":
      return at("desk")
    case "peta-bintang":
      return [STAR_MAP.at[0], STAR_MAP.at[2]]
  }
}

/**
 * The joints' angles (radians; [left, right] for pairs). Positive bends
 * forward: the arms and thighs swing ahead, the forearms fold up at the
 * elbows, the knees fold back, the torso and the head tip toward where
 * Anda faces. `drop`: how far the body sinks (metres), to sit.
 */
export type Pose = {
  drop: number
  lean: number
  head: number
  arms: readonly [number, number]
  elbows: readonly [number, number]
  hips: readonly [number, number]
  knees: readonly [number, number]
}

/** Standing at ease: the elbows a little bent, as arms hang. */
export const STAND: Pose = {
  drop: 0,
  lean: 0,
  head: 0,
  arms: [0, 0],
  elbows: [0.15, 0.15],
  hips: [0, 0],
  knees: [0, 0],
}

/**
 * The four activities' poses for the adult figure, tuned by eye in the
 * harness (`acts`): seated, the hips rest on the chair's cushion and the feet
 * on the floor. The working arm is `arms[1]`, the hand that holds things.
 */
export const POSES: Record<ActivityId, Pose> = {
  // In the armchair, the book held up in both hands: the hips sink a little
  // into the cushion (0.52 m), the feet rest on the floor.
  "duduk-baca": {
    drop: 0.3,
    lean: -0.15,
    head: 0.35,
    arms: [0.9, 0.9],
    elbows: [1.2, 1.2],
    hips: [1.35, 1.35],
    knees: [1.35, 1.35],
  },
  // At the rolling ladder, one arm up to the shelf.
  "ambil-buku": {
    drop: 0,
    lean: -0.1,
    head: -0.35,
    arms: [0, 2.6],
    elbows: [0.15, 0.2],
    hips: [0, 0],
    knees: [0, 0],
  },
  // At the desk, on the chair's firm seat (0.54 m): the pen in the right
  // hand, the left on the page.
  menulis: {
    drop: 0.26,
    lean: 0.25,
    head: 0.5,
    arms: [0.7, 1.1],
    elbows: [0.9, 1.3],
    hips: [1.3, 1.3],
    knees: [1.3, 1.3],
  },
  // At the foot of the stairs, chin up to the star map, pointing at it.
  menengadah: {
    drop: 0,
    lean: -0.12,
    head: -0.5,
    arms: [0, 1.5],
    elbows: [0.15, 0.3],
    hips: [0, 0],
    knees: [0, 0],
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
    elbows: pair(STAND.elbows, target.elbows, k),
    hips: pair(STAND.hips, target.hips, k),
    knees: pair(STAND.knees, target.knees, k),
  }
}

/** Breathing while standing idle: the chest rises this much, once every BREATH_SECONDS (spec 3H tambahan §2.2). */
export const BREATH_SECONDS = 4
export const BREATH_LIFT = 0.01

const LOOK_PERIOD = 8
const LOOK_SECONDS = 1.2
const LOOK_ANGLE = 0.35

/** The chest's rise at time t while breathing: 0 (out) up to BREATH_LIFT (in). */
export function breath(t: number): number {
  return (
    BREATH_LIFT * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / BREATH_SECONDS))
  )
}

/** The head's turn about Y while idle: still, except a glance aside every 8 s, alternating sides. */
export function idleLook(t: number): number {
  const cycle = Math.floor(t / LOOK_PERIOD)
  const k = (t - cycle * LOOK_PERIOD) / LOOK_SECONDS
  if (k <= 0 || k >= 1) return 0
  const side = cycle % 2 === 0 ? 1 : -1
  return side * LOOK_ANGLE * Math.sin(Math.PI * k) ** 2
}
