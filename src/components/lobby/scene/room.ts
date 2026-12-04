import * as THREE from "three"
import type { Kit } from "./kit"
import { BALCONY, FLOOR2, ROOM, STAIRS } from "./layout"

export type Room = { root: THREE.Group }

/** A plain frame of the study (walls, floor, balcony, stairs) until Task 6 builds the real one. */
export function buildRoom(kit: Kit): Room {
  const root = new THREE.Group()
  kit.scene.add(root)
  const wall = kit.mat("#3c5a54")
  const floor = kit.mat("#4a2e1d")
  kit.block(
    ROOM.width,
    0.2,
    ROOM.depth,
    floor,
    ROOM.width / 2,
    -0.2,
    ROOM.depth / 2,
    { parent: root }
  )
  kit.block(ROOM.width, ROOM.height, 0.3, wall, ROOM.width / 2, 0, -0.15, {
    parent: root,
  })
  kit.block(0.3, ROOM.height, ROOM.depth, wall, -0.15, 0, ROOM.depth / 2, {
    parent: root,
  })
  for (const part of [BALCONY.back, BALCONY.left]) {
    kit.block(
      part.x1 - part.x0,
      0.3,
      part.z1 - part.z0,
      floor,
      (part.x0 + part.x1) / 2,
      FLOOR2 - 0.3,
      (part.z0 + part.z1) / 2,
      { parent: root }
    )
  }
  kit.block(
    STAIRS.x1 - STAIRS.x0,
    FLOOR2,
    STAIRS.zBottom - STAIRS.zTop,
    floor,
    (STAIRS.x0 + STAIRS.x1) / 2,
    0,
    (STAIRS.zTop + STAIRS.zBottom) / 2,
    { parent: root }
  )
  return { root }
}
