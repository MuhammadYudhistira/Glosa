import * as THREE from "three"
import { type Pose, STAND } from "./activities"
import type { Kit } from "./kit"
import type { Point2 } from "./layout"
import { type Held, buildHeld } from "./props"

/** Anda's look (spec 3H tambahan §2.1): a long warm cardigan over a pale collared shirt, dark trousers. */
const LOOK = {
  skin: "#e2a982",
  hair: "#4a2e1f",
  cardigan: "#b5654a",
  shirt: "#efe6d4",
  trousers: "#3b3440",
  shoes: "#2a1f1a",
  eyes: "#2a1a12",
} as const

/** Anda's height in metres, from the soles to the top of the hair. */
export const FIGURE_HEIGHT = 1.7

export type Figure = {
  root: THREE.Group
  /** Everything but the ring: it bobs and sways while walking, and drops to sit. */
  body: THREE.Group
  /** The upper body from the hips (cardigan, chest, arms, head), turning about the hips to lean. */
  torso: THREE.Group
  /**
   * The cardigan below the waist, pivoting at its top: seated, the front
   * lies over the lap and the back gathers on the seat.
   */
  hem: { front: THREE.Group; back: THREE.Group }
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
const ARM_SPLAY = 0.07
/** The cardigan's skirt: where its top is, above the hips, and how long it is. */
const SKIRT_TOP = 0.09
const SKIRT = 0.34
/** How much of the skirt's back gathers up when seated. */
const SKIRT_GATHER = 0.7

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
  // Seated, the cardigan's front lies along the thighs (less the lean), and
  // its back gathers up on the seat instead of hanging through it.
  const thighs = Math.max(0, Math.min(...pose.hips))
  const seated = Math.min(1, thighs / 1.3)
  figure.hem.front.rotation.x = -Math.max(0, thighs + pose.lean)
  figure.hem.front.position.y = SKIRT_TOP * (1 - seated)
  figure.hem.back.scale.y = 1 - SKIRT_GATHER * seated
  // The hand stays level, so what it holds keeps upright whatever the arm does.
  figure.hand.rotation.x = pose.arms[1] + pose.elbows[1] - pose.lean
}

const capsule = (radius: number, length: number) =>
  new THREE.CapsuleGeometry(radius, length, 6, 14)
/** A ball stretched to these radii. */
const egg = (x: number, y: number, z: number) =>
  new THREE.SphereGeometry(1, 22, 16).scale(x, y, z)

/** The cardigan's body: a lathe from the waist up, wider at the chest, rounding over the shoulders. */
function chestShape(): THREE.BufferGeometry {
  const profile = [
    [0.0, -0.06],
    [0.152, -0.06],
    [0.153, 0.04],
    [0.163, 0.18],
    [0.172, 0.3],
    [0.168, 0.36],
    [0.14, 0.415],
    [0.075, 0.45],
    [0.0, 0.455],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(profile, 20).scale(1, 1, 0.66)
}

/** Half of the cardigan's skirt, from the waist to mid-thigh: the front (+Z) or the back half. */
function skirtHalf(front: boolean): THREE.BufferGeometry {
  // Lathe angles run from +Z; the front half is centred on it.
  // Its top tucks under the chest, so no rim shows at the waist.
  return new THREE.CylinderGeometry(
    0.13,
    0.185,
    SKIRT,
    14,
    1,
    true,
    front ? -Math.PI / 2 : Math.PI / 2,
    Math.PI
  ).scale(1, 1, 0.68)
}

/**
 * "Anda" as an adult (spec 3H tambahan §2.1), in the room's soft-edged
 * style: 1.70 m tall, the head a seventh of it, jointed at the hips, knees,
 * shoulders and elbows for the walk and the activities, facing +Z.
 */
function anda(kit: Kit): Figure {
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)
  const cloth = kit.mat(LOOK.cardigan, { side: THREE.DoubleSide })

  const legs = [-1, 1].map((side) => {
    const hip = new THREE.Group()
    hip.position.set(side * 0.08, HIP_Y, 0)
    body.add(hip)
    kit.mesh(capsule(0.064, THIGH - 0.12), LOOK.trousers, 0, -0.2, 0, {
      parent: hip,
    })
    const knee = new THREE.Group()
    knee.position.set(0, -THIGH, 0)
    hip.add(knee)
    kit.mesh(capsule(0.054, 0.3), LOOK.trousers, 0, -0.2, 0, { parent: knee })
    kit.block(0.1, 0.08, 0.25, LOOK.shoes, 0, -SHIN, 0.045, {
      parent: knee,
      r: 0.035,
    })
    return { hip, knee }
  })

  // The upper body turns about the hips; its parts are placed from there.
  const torso = new THREE.Group()
  torso.position.y = HIP_Y
  body.add(torso)
  kit.block(0.26, 0.14, 0.16, LOOK.trousers, 0, -0.1, 0, {
    parent: torso,
    r: 0.06,
  })
  // The cardigan's skirt, in two halves hung from its top. It takes no
  // shadows: the chest's rim would draw a ragged line on it.
  const [front, back] = [true, false].map((isFront) => {
    const half = new THREE.Group()
    half.position.y = SKIRT_TOP
    torso.add(half)
    kit.mesh(skirtHalf(isFront), cloth, 0, -SKIRT / 2, 0, {
      parent: half,
      receive: false,
    })
    return half
  })
  const hem = { front, back }

  const chest = new THREE.Group()
  chest.position.y = CHEST_Y
  torso.add(chest)
  kit.mesh(chestShape(), LOOK.cardigan, 0, 0, 0, { parent: chest })
  // The shirt in the cardigan's V, and its collar.
  kit.mesh(
    new THREE.ConeGeometry(0.075, 0.17, 3)
      .rotateX(Math.PI)
      .rotateY(Math.PI)
      .scale(1, 1, 0.3),
    LOOK.shirt,
    0,
    0.345,
    0.108,
    { parent: chest }
  )
  kit.mesh(
    new THREE.TorusGeometry(0.058, 0.02, 8, 20).rotateX(Math.PI / 2 - 0.25),
    LOOK.shirt,
    0,
    0.44,
    0.012,
    { parent: chest }
  )
  kit.mesh(
    new THREE.CylinderGeometry(0.044, 0.048, 0.12, 12),
    LOOK.skin,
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
    kit.mesh(capsule(0.047, UPPER_ARM - 0.08), LOOK.cardigan, 0, -0.15, 0, {
      parent: shoulder,
    })
    return shoulder
  })
  const elbows = arms.map((shoulder) => {
    const elbow = new THREE.Group()
    elbow.position.y = -UPPER_ARM
    shoulder.add(elbow)
    kit.mesh(capsule(0.042, 0.17), LOOK.cardigan, 0, -0.12, 0, {
      parent: elbow,
    })
    kit.block(0.055, 0.1, 0.04, LOOK.skin, 0, -FOREARM - 0.045, 0, {
      parent: elbow,
      r: 0.018,
    })
    return elbow
  })
  const hand = new THREE.Group()
  hand.position.y = -FOREARM
  elbows[1].add(hand)

  // The head turns about the top of the neck.
  const head = new THREE.Group()
  head.position.y = 0.49
  chest.add(head)
  kit.mesh(egg(0.106, 0.122, 0.114), LOOK.skin, 0, 0.115, 0.012, {
    parent: head,
  })
  // Hair with some volume, short to mid-length: over the crown, the back and
  // the sides of the head, a side-swept fringe in front.
  kit.mesh(
    new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)
      .scale(0.116, 0.126, 0.124)
      .rotateX(-0.3),
    LOOK.hair,
    0,
    0.125,
    -0.004,
    { parent: head }
  )
  kit.mesh(egg(0.102, 0.1, 0.085), LOOK.hair, 0, 0.1, -0.05, {
    parent: head,
  })
  for (const side of [-1, 1]) {
    kit.mesh(egg(0.03, 0.07, 0.07), LOOK.hair, side * 0.09, 0.11, -0.01, {
      parent: head,
    })
  }
  const fringe = kit.mesh(
    egg(0.085, 0.032, 0.05),
    LOOK.hair,
    0.012,
    0.2,
    0.075,
    {
      parent: head,
    }
  )
  fringe.rotation.z = -0.2
  // Eyes and brows only: Anda is about 70 px tall on screen.
  for (const side of [-1, 1]) {
    kit.mesh(egg(0.014, 0.016, 0.008), LOOK.eyes, side * 0.04, 0.105, 0.124, {
      parent: head,
      cast: false,
    })
    const brow = kit.block(
      0.042,
      0.009,
      0.012,
      LOOK.hair,
      side * 0.042,
      0.135,
      0.12,
      {
        parent: head,
        cast: false,
        r: 0.004,
      }
    )
    brow.rotation.z = side * -0.12
  }
  kit.scene.add(root)
  return { root, body, torso, hem, chest, legs, arms, elbows, head, hand }
}

/** "Anda", the only person in the study (spec 3F §2, decision 5). */
export function buildPeople(kit: Kit, at: Point2): People {
  const member = anda(kit)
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
