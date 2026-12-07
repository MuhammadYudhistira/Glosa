import * as THREE from "three"
import { type Pose, STAND } from "./activities"
import type { Kit } from "./kit"
import type { Point2 } from "./layout"
import { type Outfit, ROBE_LENGTH, ROBE_TOP, buildOutfit } from "./outfit"
import { type Held, buildHeld } from "./props"

/** Anda's colours and options (spec 3H lanjutan §2.1): what a shop item will one day swap. */
export type AndaLook = {
  skin: string
  hair: string
  eyes: string
  robe: string
  lining: string
  vest: string
  shirt: string
  tie: string
  tieStripe: string
  scarf: string
  scarfStripe: string
  trousers: string
  shoes: string
  sole: string
  gold: string
  glasses: boolean
}

/** The academy robe in Glosa's colours: night blue, mustard lining and scarf. */
export const DEFAULT_LOOK: AndaLook = {
  skin: "#e2a982",
  hair: "#4a2e1f",
  eyes: "#2a1a12",
  robe: "#263864",
  lining: "#d29a2e",
  vest: "#5b5a66",
  shirt: "#efe6d4",
  tie: "#263864",
  tieStripe: "#e0a93a",
  scarf: "#e0a93a",
  scarfStripe: "#263864",
  trousers: "#2e2f3a",
  shoes: "#2a1f1a",
  sole: "#6a5442",
  gold: "#d8b45a",
  glasses: true,
}

/** Anda's height in metres, from the soles to the top of the hair. */
export const FIGURE_HEIGHT = 1.7

export type Figure = {
  root: THREE.Group
  /** Everything but the ring: it bobs and sways while walking, and drops to sit. */
  body: THREE.Group
  /** The upper body from the hips (robe, chest, arms, head), turning about the hips to lean. */
  torso: THREE.Group
  /** The robe below the waist, in three panels that follow the thighs (spec 3H lanjutan §2.4). */
  robe: Outfit["robe"]
  /** The scarf's ends, pivoting where they leave the neck: [left, right]. */
  scarfEnds: Outfit["scarfEnds"]
  /** The chest with the shoulders, arms and head: it rises and falls with the breath, and keeps level as the hips sway. */
  chest: THREE.Group
  legs: Array<{ hip: THREE.Group; knee: THREE.Group }>
  /** The shoulders: [left, right]. */
  arms: Array<THREE.Group>
  /** The elbows, in `arms[i]`. */
  elbows: Array<THREE.Group>
  head: THREE.Group
  /** At the end of `elbows[1]`: what Anda holds hangs here. */
  hand: THREE.Group
  /** The open eyes: [left, right]; their `scale.y` shuts them to blink. */
  eyes: Array<THREE.Group>
  /** The eyes shut in a smile: [left, right], hidden until Anda is happy. */
  happyEyes: Array<THREE.Mesh>
  /** The mouth, a small arc: its `scale` widens the smile. */
  mouth: THREE.Mesh
}
export type People = {
  anda: Figure
  /** The mint ring on the floor around "Anda". */
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
  /** The small things the activities hold, hidden until one starts (spec 3F §4A.1). */
  held: Record<Held, THREE.Object3D>
}

/** Where the legs meet the body, above the floor. */
const HIP_Y = 0.88
/** The hip to the knee, the knee to the sole. */
const THIGH = 0.41
const SHIN = 0.47
/** The waist, above the hips: where the chest sits on the torso. */
const CHEST_Y = 0.08
/** The shoulders, above the waist, and how far out. */
const SHOULDER_Y = 0.4
const SHOULDER_X = 0.18
/** The shoulder to the elbow, the elbow to the middle of the hand. */
const UPPER_ARM = 0.28
const FOREARM = 0.3
/** The arms hang a little away from the body. */
export const ARM_SPLAY = 0.07
/** From here (thighs ahead, radians) Anda counts as seated: the "menulis" hips. */
const SEATED_THIGHS = 1.3
/** Seated, the front panels reach the knees: this share of their length. */
const LAP = (THIGH + 0.04) / ROBE_LENGTH
/** Seated, this much of the back panel gathers up on the seat. */
const ROBE_GATHER = 0.7

/**
 * Turns the joints to a pose (spec 3F §4A.1). Positive values bend forward:
 * the arms and thighs swing ahead, the forearms fold up, the knees fold back,
 * the torso and the head tip toward where Anda faces (+Z).
 */
export function applyPose(figure: Figure, pose: Pose) {
  figure.body.position.y = -pose.drop
  figure.body.rotation.z = 0
  figure.chest.rotation.z = 0
  figure.torso.rotation.x = pose.lean
  figure.head.rotation.x = pose.head
  figure.arms.forEach((arm, i) => {
    arm.rotation.x = -pose.arms[i]
  })
  figure.elbows.forEach((elbow, i) => {
    elbow.rotation.x = -pose.elbows[i]
  })
  figure.legs.forEach(({ hip, knee }, i) => {
    hip.rotation.x = -pose.hips[i]
    knee.rotation.x = pose.knees[i]
  })
  // The robe follows the thighs just set.
  drapeRobe(figure)
  // The hand stays level, so what it holds keeps upright whatever the arm does.
  figure.hand.rotation.x = pose.arms[1] + pose.elbows[1] - pose.lean
}

/**
 * Hangs the robe's panels from the legs as they are now (spec 3H lanjutan
 * §2.4): a front panel swings ahead with its thigh, the back one back with
 * the thigh furthest behind; seated, the front lies over the lap to the
 * knees and the back gathers on the seat. The angles are in the torso's
 * frame, so the lean is taken off.
 */
export function drapeRobe(figure: Figure) {
  const ahead = figure.legs.map(({ hip }) => Math.max(0, -hip.rotation.x))
  const behind = Math.max(0, ...figure.legs.map(({ hip }) => hip.rotation.x))
  const lean = figure.torso.rotation.x
  const seated = Math.min(1, Math.min(...ahead) / SEATED_THIGHS)
  ;[figure.robe.left, figure.robe.right].forEach((panel, i) => {
    panel.rotation.x = -Math.max(0, ahead[i] + lean)
    panel.position.y = ROBE_TOP * (1 - seated)
    panel.scale.y = 1 - (1 - LAP) * seated
  })
  figure.robe.back.rotation.x = Math.max(0, behind - lean)
  figure.robe.back.scale.y = 1 - ROBE_GATHER * seated
}

const capsule = (radius: number, length: number) =>
  new THREE.CapsuleGeometry(radius, length, 6, 14)
/** A ball stretched to these radii. */
const egg = (x: number, y: number, z: number) =>
  new THREE.SphereGeometry(1, 22, 16).scale(x, y, z)

/**
 * "Anda" as an adult (spec 3H tambahan §2.1), in the room's soft-edged
 * style: 1.70 m tall, the head a seventh of it, jointed at the hips, knees,
 * shoulders and elbows for the walk and the activities, facing +Z.
 */
function anda(kit: Kit, look: AndaLook): Figure {
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)

  const legs = [-1, 1].map((side) => {
    const hip = new THREE.Group()
    hip.position.set(side * 0.08, HIP_Y, 0)
    body.add(hip)
    kit.mesh(capsule(0.064, THIGH - 0.12), look.trousers, 0, -0.2, 0, {
      parent: hip,
    })
    const knee = new THREE.Group()
    knee.position.set(0, -THIGH, 0)
    hip.add(knee)
    kit.mesh(capsule(0.054, 0.3), look.trousers, 0, -0.2, 0, { parent: knee })
    kit.block(0.1, 0.08, 0.25, look.shoes, 0, -SHIN, 0.045, {
      parent: knee,
      r: 0.035,
    })
    // The sole: a little wider than the shoe, on the floor (blocks stand on y).
    kit.block(0.106, 0.025, 0.26, look.sole, 0, -SHIN, 0.045, {
      parent: knee,
      r: 0.01,
    })
    return { hip, knee }
  })

  // The upper body turns about the hips; its parts are placed from there.
  const torso = new THREE.Group()
  torso.position.y = HIP_Y
  body.add(torso)
  kit.block(0.26, 0.14, 0.16, look.trousers, 0, -0.1, 0, {
    parent: torso,
    r: 0.06,
  })

  const chest = new THREE.Group()
  chest.position.y = CHEST_Y
  torso.add(chest)
  kit.mesh(
    new THREE.CylinderGeometry(0.044, 0.048, 0.12, 12),
    look.skin,
    0,
    0.48,
    0,
    { parent: chest }
  )

  const arms = [-1, 1].map((side) => {
    const shoulder = new THREE.Group()
    shoulder.position.set(side * SHOULDER_X, SHOULDER_Y, 0)
    shoulder.rotation.z = side * ARM_SPLAY
    chest.add(shoulder)
    return shoulder
  })
  const elbows = arms.map((shoulder, i) => {
    const side = i === 0 ? -1 : 1
    const elbow = new THREE.Group()
    elbow.position.y = -UPPER_ARM
    shoulder.add(elbow)
    kit.block(0.055, 0.1, 0.04, look.skin, 0, -FOREARM - 0.045, 0, {
      parent: elbow,
      r: 0.018,
    })
    // The thumb, on the hand's inner side.
    kit.mesh(
      capsule(0.012, 0.03).rotateZ(side * -0.5),
      look.skin,
      side * -0.03,
      -FOREARM - 0.03,
      0.012,
      { parent: elbow, cast: false }
    )
    return elbow
  })
  const hand = new THREE.Group()
  hand.position.y = -FOREARM
  elbows[1].add(hand)

  // The head turns about the top of the neck.
  const head = new THREE.Group()
  head.position.y = 0.49
  chest.add(head)
  kit.mesh(egg(0.106, 0.122, 0.114), look.skin, 0, 0.115, 0.012, {
    parent: head,
  })
  // Hair with some volume, short to mid-length: over the crown, the back and
  // the sides of the head, a side-swept fringe in front.
  kit.mesh(
    new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)
      .scale(0.116, 0.126, 0.124)
      .rotateX(-0.3),
    look.hair,
    0,
    0.125,
    -0.004,
    { parent: head }
  )
  kit.mesh(egg(0.102, 0.1, 0.085), look.hair, 0, 0.1, -0.05, {
    parent: head,
  })
  for (const side of [-1, 1]) {
    kit.mesh(egg(0.03, 0.07, 0.07), look.hair, side * 0.09, 0.11, -0.01, {
      parent: head,
    })
  }
  const fringe = kit.mesh(
    egg(0.085, 0.032, 0.05),
    look.hair,
    0.012,
    0.2,
    0.075,
    {
      parent: head,
    }
  )
  fringe.rotation.z = -0.2
  // Three locks over the fringe and a tuft at the crown, small enough to keep
  // the top of the hair at 1.70 m.
  for (const [x, y, rz] of [
    [-0.05, 0.19, 0.5],
    [0.0, 0.2, 0.15],
    [0.05, 0.185, -0.35],
  ] as const) {
    const lock = kit.mesh(egg(0.03, 0.05, 0.03), look.hair, x, y, 0.1, {
      parent: head,
    })
    lock.rotation.set(0.5, 0, rz)
  }
  const tuft = kit.mesh(
    new THREE.ConeGeometry(0.016, 0.06, 8).translate(0, 0.03, 0),
    look.hair,
    0.01,
    0.23,
    0,
    { parent: head }
  )
  tuft.rotation.set(-0.3, 0, -0.5)

  // The face (spec 3H lanjutan §2.2): eyes with a glint, that blink and can
  // shut in a smile, rosy cheeks, brows, a nose and a small smiling mouth.
  // One glint material for both eyes; the stage frees it with the scene.
  const glint = new THREE.MeshBasicMaterial({ color: "#ffffff" })
  const eyes: Array<THREE.Group> = []
  const happyEyes: Array<THREE.Mesh> = []
  for (const side of [-1, 1]) {
    const eye = new THREE.Group()
    eye.position.set(side * 0.04, 0.105, 0.124)
    head.add(eye)
    kit.mesh(egg(0.016, 0.019, 0.008), look.eyes, 0, 0, 0, {
      parent: eye,
      cast: false,
    })
    kit.mesh(
      new THREE.SphereGeometry(0.0055, 8, 6),
      glint,
      0.005,
      0.006,
      0.007,
      { parent: eye, cast: false }
    )
    eyes.push(eye)
    // Shut in a smile: shown only when happy (spec 3H lanjutan §3.2, §3.3).
    const arc = kit.mesh(
      new THREE.TorusGeometry(0.014, 0.004, 6, 12, Math.PI),
      look.eyes,
      side * 0.04,
      0.1,
      0.127,
      { parent: head, cast: false }
    )
    arc.visible = false
    happyEyes.push(arc)
    kit.mesh(
      egg(0.02, 0.011, 0.006),
      kit.mat("#e77f6f", { transparent: true, opacity: 0.55, roughness: 1 }),
      side * 0.062,
      0.082,
      0.112,
      { parent: head, cast: false }
    )
    const brow = kit.block(
      0.042,
      0.009,
      0.012,
      look.hair,
      side * 0.042,
      0.135,
      0.12,
      { parent: head, cast: false, r: 0.004 }
    )
    brow.rotation.z = side * -0.12
  }
  kit.mesh(egg(0.012, 0.016, 0.012), "#d59472", 0, 0.088, 0.128, {
    parent: head,
    cast: false,
  })
  const mouth = kit.mesh(
    new THREE.TorusGeometry(0.014, 0.0035, 6, 12, Math.PI),
    "#8a4a3a",
    0,
    0.065,
    0.118,
    { parent: head, cast: false }
  )
  mouth.rotation.z = Math.PI
  const outfit = buildOutfit(kit, { torso, chest, head, arms, elbows }, look)
  kit.scene.add(root)
  return {
    root,
    body,
    torso,
    robe: outfit.robe,
    scarfEnds: outfit.scarfEnds,
    chest,
    legs,
    arms,
    elbows,
    head,
    hand,
    eyes,
    happyEyes,
    mouth,
  }
}

/** "Anda", the only person in the study (spec 3F §2, decision 5). */
export function buildPeople(
  kit: Kit,
  at: Point2,
  look: AndaLook = DEFAULT_LOOK
): People {
  const member = anda(kit, look)
  applyPose(member, STAND)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.52, 40),
    new THREE.MeshBasicMaterial({
      color: "#4fd8ff",
      transparent: true,
      opacity: 0.8,
    })
  )
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.02
  member.root.add(ring)
  member.root.position.set(at[0], 0, at[1])
  const held = buildHeld(kit)
  for (const thing of Object.values(held)) member.hand.add(thing)
  return { anda: member, ring, held }
}
