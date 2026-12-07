import * as THREE from "three"
import type { Kit } from "./kit"
import type { AndaLook } from "./people"

/** Where the robe's panels hang from, above the hips, and how long they are (to mid-calf). */
export const ROBE_TOP = 0.09
export const ROBE_LENGTH = 0.62
/** The front stays open this much either side of +Z (radians). */
const OPEN = 0.42
/** The back panel spans this arc about −Z; the front panels take the rest. */
const BACK_FROM = Math.PI * 0.62
const BACK_TO = Math.PI * 1.38

export type OutfitJoints = {
  torso: THREE.Group
  chest: THREE.Group
  head: THREE.Group
  /** [left, right] shoulders and elbows. */
  arms: Array<THREE.Group>
  elbows: Array<THREE.Group>
}

export type Outfit = {
  /** The robe below the waist, each panel pivoting at its top (spec 3H lanjutan §2.4). */
  robe: { left: THREE.Group; right: THREE.Group; back: THREE.Group }
  /** The scarf's ends, pivoting where they leave the neck: [left, right]. */
  scarfEnds: [THREE.Group, THREE.Group]
}

const capsule = (radius: number, length: number) =>
  new THREE.CapsuleGeometry(radius, length, 6, 14)
const egg = (x: number, y: number, z: number) =>
  new THREE.SphereGeometry(1, 22, 16).scale(x, y, z)

/** The robe's top: a lathe from the waist up, wider at the chest, round over the shoulders. */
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

/** A five-pointed star, flat, `r` to its tips. */
function star(r: number): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2
    const k = i % 2 ? r * 0.45 : r
    if (i === 0) shape.moveTo(Math.cos(a) * k, Math.sin(a) * k)
    else shape.lineTo(Math.cos(a) * k, Math.sin(a) * k)
  }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.004, bevelEnabled: false })
}

/**
 * Dresses Anda in the academy robe (spec 3H lanjutan §2.3): the robe in
 * three panels, its top, the vest, shirt and tie in its opening, wide lined
 * sleeves, the hood down the back, the Glosa star, the scarf and the glasses.
 */
export function buildOutfit(
  kit: Kit,
  joints: OutfitJoints,
  look: AndaLook
): Outfit {
  const { torso, chest, head, arms, elbows } = joints
  // A slight self-tint keeps the navy robe readable away from the fire at night
  // without bleaching it in daylight (spec 3H lanjutan §2.1, §6).
  const robeMat = kit.mat(look.robe, {
    emissive: look.robe,
    emissiveIntensity: 0.22,
  })
  const lining = kit.mat(look.lining, { side: THREE.BackSide })

  // Three panels hung at the waist; theta runs from +Z (front) toward +X,
  // the side of `arms[1]`. They take no shadows: the top's rim would draw a
  // ragged line on them.
  const panel = (from: number, to: number) => {
    const pivot = new THREE.Group()
    pivot.position.y = ROBE_TOP
    torso.add(pivot)
    const geometry = new THREE.CylinderGeometry(
      0.15,
      0.24,
      ROBE_LENGTH,
      10,
      1,
      true,
      from,
      to - from
    ).scale(1, 1, 0.72)
    kit.mesh(geometry, robeMat, 0, -ROBE_LENGTH / 2, 0, {
      parent: pivot,
      receive: false,
    })
    kit.mesh(geometry, lining, 0, -ROBE_LENGTH / 2, 0, {
      parent: pivot,
      cast: false,
      receive: false,
    })
    return pivot
  }
  const robe = {
    right: panel(OPEN, BACK_FROM),
    back: panel(BACK_FROM, BACK_TO),
    left: panel(BACK_TO, Math.PI * 2 - OPEN),
  }

  // The top, and in its opening the vest, the shirt's V and the tie.
  kit.mesh(chestShape(), robeMat, 0, 0, 0, { parent: chest })
  kit.block(0.15, 0.4, 0.02, look.vest, 0, 0.0, 0.105, {
    parent: chest,
    r: 0.02,
  })
  kit.mesh(
    new THREE.ConeGeometry(0.07, 0.16, 3)
      .rotateX(Math.PI)
      .rotateY(Math.PI)
      .scale(1, 1, 0.3),
    look.shirt,
    0,
    0.35,
    0.118,
    { parent: chest }
  )
  kit.mesh(
    new THREE.TorusGeometry(0.058, 0.02, 8, 20).rotateX(Math.PI / 2 - 0.25),
    look.shirt,
    0,
    0.44,
    0.012,
    { parent: chest }
  )
  const tieLength = 0.17
  const tie = kit.block(0.03, tieLength, 0.01, look.tie, 0, 0.215, 0.125, {
    parent: chest,
    cast: false,
    r: 0.004,
  })
  // The tie's children sit about its middle (blocks stand on y, centred).
  for (let i = 0; i < 4; i++) {
    const stripe = kit.block(
      0.032,
      0.008,
      0.011,
      look.tieStripe,
      0,
      tieLength / 2 - 0.02 - i * 0.04,
      0,
      { parent: tie, cast: false, r: 0.002 }
    )
    stripe.rotation.z = 0.5
  }
  for (const side of [-1, 1]) {
    const edge = kit.block(
      0.025,
      0.42,
      0.012,
      look.lining,
      side * 0.085,
      -0.01,
      0.108,
      { parent: chest, cast: false, r: 0.006 }
    )
    edge.rotation.z = side * -0.08
  }
  kit.mesh(star(0.022), look.gold, -0.105, 0.29, 0.112, {
    parent: chest,
    cast: false,
  })
  // The hood, folded down the back, its lined rim.
  kit.mesh(egg(0.12, 0.08, 0.055), robeMat, 0, 0.4, -0.12, { parent: chest })
  kit.mesh(
    new THREE.TorusGeometry(0.105, 0.012, 6, 24, Math.PI).rotateX(-0.35),
    look.lining,
    0,
    0.4,
    -0.155,
    { parent: chest, cast: false }
  )

  // Sleeves: the upper arm in the robe, the forearm widening to the wrist, lined, the shirt's cuff inside.
  for (const arm of arms) {
    kit.mesh(capsule(0.05, 0.2), robeMat, 0, -0.15, 0, { parent: arm })
  }
  for (const elbow of elbows) {
    const sleeve = new THREE.CylinderGeometry(0.05, 0.085, 0.27, 16, 1, true)
    kit.mesh(sleeve, robeMat, 0, -0.14, 0, { parent: elbow })
    kit.mesh(sleeve, lining, 0, -0.14, 0, { parent: elbow, cast: false })
    kit.mesh(capsule(0.032, 0.16), look.shirt, 0, -0.14, 0, {
      parent: elbow,
      cast: false,
    })
  }

  // The scarf: round the neck, two striped ends with a fringe, each on its own pivot.
  kit.mesh(
    new THREE.TorusGeometry(0.07, 0.034, 10, 24)
      .rotateX(Math.PI / 2 - 0.15)
      .scale(1, 1, 0.9),
    look.scarf,
    0,
    0.44,
    0.008,
    { parent: chest }
  )
  const ends = (
    [
      [-0.04, 0.125, 0.06, 0.46],
      [0.045, 0.133, -0.1, 0.4],
    ] as const
  ).map(([x, z, turn, length]) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, 0.42, z)
    pivot.rotation.z = turn
    chest.add(pivot)
    // Standing on -length, its top is at the pivot. Its own children sit
    // about its middle: the stripes from the top down, the fringe below.
    const end = kit.block(0.075, length, 0.024, look.scarf, 0, -length, 0, {
      parent: pivot,
      r: 0.008,
    })
    for (let i = 0; i < 5; i++) {
      kit.block(
        0.077,
        0.02,
        0.026,
        look.scarfStripe,
        0,
        length / 2 - 0.06 - i * 0.075,
        0,
        { parent: end, cast: false, r: 0.004 }
      )
    }
    for (let i = 0; i < 4; i++) {
      kit.mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.04, 5),
        look.scarfStripe,
        -0.027 + i * 0.018,
        -length / 2 - 0.02,
        0,
        { parent: end, cast: false }
      )
    }
    return pivot
  })

  if (look.glasses) {
    for (const side of [-1, 1]) {
      kit.mesh(
        new THREE.TorusGeometry(0.027, 0.0045, 8, 24),
        look.gold,
        side * 0.042,
        0.105,
        0.133,
        { parent: head, cast: false }
      )
    }
    kit.mesh(
      new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6).rotateZ(Math.PI / 2),
      look.gold,
      0,
      0.11,
      0.135,
      { parent: head, cast: false }
    )
  }

  return { robe, scarfEnds: [ends[0], ends[1]] }
}
