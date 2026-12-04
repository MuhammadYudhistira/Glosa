import * as THREE from "three"
import type { Kit } from "./kit"

/** The small things Anda holds for an activity (spec 3F §4A.1). */
export type Held = "buku"

const PAPER = "#f6efe0"
const COVER = "#c0623a"

/**
 * In the hand's frame, which the pose keeps level (applyPose): +Z is ahead
 * of Anda, +Y up. Things lean back toward Anda's eyes, as held to be read.
 * Sizes follow Anda's chunky build (a 0.4 m head), not real life, so they
 * read from the camera's distance.
 */
const READ_TILT = -0.75

/** A book, closed or open, held up to be read. */
function book(kit: Kit): THREE.Object3D {
  const group = new THREE.Group()
  const tilt = new THREE.Group()
  tilt.rotation.x = READ_TILT
  tilt.position.set(-0.08, 0.02, 0.07)
  group.add(tilt)
  kit.block(0.2, 0.035, 0.15, COVER, 0, -0.018, 0, { parent: tilt, r: 0.01 })
  kit.block(0.18, 0.008, 0.13, PAPER, 0, 0.017, 0, { parent: tilt, r: 0.003 })
  return group
}

/** The activities' small things, hidden; the caller hangs them in Anda's hand. */
export function buildHeld(kit: Kit): Record<Held, THREE.Object3D> {
  const held: Record<Held, THREE.Object3D> = {
    buku: book(kit),
  }
  for (const thing of Object.values(held)) thing.visible = false
  return held
}
