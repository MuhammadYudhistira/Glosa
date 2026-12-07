import { ARM_SPLAY, type Figure } from "./people"

export type GestureId =
  "kacamata" | "syal" | "regang" | "sekeliling" | "lambai" | "lompat"
export type Fidget = "kacamata" | "syal" | "regang" | "sekeliling"
export type Reaction = "lambai" | "lompat"

export const FIDGETS: ReadonlyArray<Fidget> = [
  "kacamata",
  "syal",
  "regang",
  "sekeliling",
]

/** Seconds (spec 3H lanjutan §3.2, §3.3). */
export const GESTURE_SECONDS: Record<GestureId, number> = {
  kacamata: 1.6,
  syal: 1.5,
  regang: 2.2,
  sekeliling: 2.6,
  lambai: 1.8,
  lompat: 1.3,
}

/**
 * What a gesture adds to the pose, [left, right] for pairs, in applyPose's
 * signs (positive: arms and thighs ahead, elbows and knees folded, the torso
 * and the head tipped forward). `armsOut`: raised out to the side (negative:
 * in across the body). `forearmsOut`: the forearm turned out at the elbow.
 */
export type GestureDelta = {
  arms: [number, number]
  armsOut: [number, number]
  elbows: [number, number]
  forearmsOut: [number, number]
  hips: [number, number]
  knees: [number, number]
  lean: number
  headPitch: number
  headYaw: number
  headRoll: number
  /** Metres: the body up (negative: a crouch); the chest up. */
  lift: number
  chestLift: number
  /** The left scarf end pulled (its pivot's x, radians). */
  scarfTug: number
  /** How much wider the mouth is (0: as it is). */
  smile: number
  /** The eyes shut in a smile. */
  happy: boolean
}

export const ZERO: GestureDelta = {
  arms: [0, 0],
  armsOut: [0, 0],
  elbows: [0, 0],
  forearmsOut: [0, 0],
  hips: [0, 0],
  knees: [0, 0],
  lean: 0,
  headPitch: 0,
  headYaw: 0,
  headRoll: 0,
  lift: 0,
  chestLift: 0,
  scarfTug: 0,
  smile: 0,
  happy: false,
}

const clamp01 = (u: number) => Math.min(1, Math.max(0, u))
/** 0 → 1 → 0 over u. */
const arc = (u: number) => Math.sin(Math.PI * clamp01(u))
const smooth = (u: number) => {
  const k = clamp01(u)
  return k * k * (3 - 2 * k)
}
/** Up over the first `edge`, held, down over the last `edge`. */
const hold = (u: number, edge: number) =>
  Math.min(smooth(u / edge), smooth((1 - u) / edge))

/** The gesture's addition to the pose at u (0..1 of its length); ZERO outside. */
export function gesturePose(id: GestureId, u: number): GestureDelta {
  if (!(u > 0 && u < 1)) return ZERO
  switch (id) {
    case "kacamata": {
      const k = hold(u, 0.3)
      return {
        ...ZERO,
        arms: [0, 1.75 * k],
        armsOut: [0, -0.45 * k],
        elbows: [0, 1.95 * k],
        headPitch: 0.08 * k,
      }
    }
    case "syal": {
      const k = hold(u, 0.3)
      return {
        ...ZERO,
        arms: [0.45 * k, 0],
        armsOut: [-0.55 * k, 0],
        elbows: [(1.25 + 0.15 * Math.sin(u * 4 * Math.PI)) * k, 0],
        headPitch: 0.15 * k,
        scarfTug: -0.15 * arc(u * 2),
      }
    }
    case "regang": {
      const k = hold(u, 0.35)
      return {
        ...ZERO,
        arms: [2.9 * k, 2.9 * k],
        armsOut: [0.25 * k, 0.25 * k],
        elbows: [0.3 * k, 0.3 * k],
        lean: -0.12 * k,
        headPitch: -0.25 * k,
        chestLift: 0.02 * k,
        happy: k >= 0.5,
      }
    }
    case "sekeliling":
      return {
        ...ZERO,
        headYaw: 0.75 * Math.sin(2 * Math.PI * u) * arc(u),
        headPitch: -0.1 * arc(u),
      }
    case "lambai": {
      const k = hold(u, 0.2)
      return {
        ...ZERO,
        armsOut: [0, 2.5 * k],
        forearmsOut: [0, 0.35 * Math.sin(u * 2 * Math.PI * 3.5) * k],
        headRoll: -0.08 * k,
        smile: 0.4 * k,
      }
    }
    case "lompat": {
      const jump =
        u > 0.2 && u < 0.7 ? Math.sin((Math.PI * (u - 0.2)) / 0.5) : 0
      const crouch = u < 0.2 ? arc(u / 0.4) : u > 0.7 ? arc((u - 0.7) / 0.6) : 0
      const k = hold(u, 0.25)
      return {
        ...ZERO,
        armsOut: [2.3 * k, 2.3 * k],
        forearmsOut: [-0.4 * k, -0.4 * k],
        hips: [0.5 * crouch, 0.5 * crouch],
        knees: [0.9 * crouch, 0.9 * crouch],
        lift: 0.14 * jump - 0.05 * crouch,
        smile: 0.5 * k,
        happy: true,
      }
    }
  }
}

/** What waits for a moment to end: a hop wins over a wave (spec 3H lanjutan §3.3). */
export function holdReaction(waiting: Reaction | null, id: Reaction): Reaction {
  return waiting === "lompat" ? "lompat" : id
}

/**
 * What Anda does once a moment of change ends (spec 3H lanjutan §3.3): a
 * hop for a new star or a finished book, else what waited (or nothing).
 */
export function reactionAfterMoment(
  changes: ReadonlyArray<string>,
  waiting: Reaction | null
): Reaction | null {
  return changes.includes("star") || changes.includes("gallery")
    ? "lompat"
    : waiting
}

/** Outward is −X for the left arm, +X for the right. */
const SIDE = [-1, 1] as const

/**
 * Adds `weight` (0..1) of a gesture to the pose set this frame. The joints'
 * forward angles add to what applyPose or gait set; the side angles, the
 * head's roll, the eyes and the mouth are set outright, as nothing else
 * sets them.
 */
export function applyGesture(
  figure: Figure,
  d: GestureDelta,
  weight: number
): void {
  const w = Math.min(1, Math.max(0, weight))
  figure.arms.forEach((arm, i) => {
    arm.rotation.x -= w * d.arms[i]
    arm.rotation.z = SIDE[i] * (ARM_SPLAY + w * d.armsOut[i])
  })
  figure.elbows.forEach((elbow, i) => {
    elbow.rotation.x -= w * d.elbows[i]
    elbow.rotation.z = SIDE[i] * w * d.forearmsOut[i]
  })
  figure.legs.forEach(({ hip, knee }, i) => {
    hip.rotation.x -= w * d.hips[i]
    knee.rotation.x += w * d.knees[i]
  })
  figure.torso.rotation.x += w * d.lean
  figure.head.rotation.x += w * d.headPitch
  figure.head.rotation.y += w * d.headYaw
  figure.head.rotation.z = w * d.headRoll
  figure.body.position.y += w * d.lift
  figure.chest.position.y += w * d.chestLift
  figure.scarfEnds[0].rotation.x += w * d.scarfTug
  const smile = 1 + w * d.smile
  figure.mouth.scale.set(smile, smile, 1)
  const happy = d.happy && w > 0.5
  for (const eye of figure.eyes) eye.visible = !happy
  for (const happyEye of figure.happyEyes) happyEye.visible = happy
}
