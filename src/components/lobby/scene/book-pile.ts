import type * as THREE from "three"
import type { Kit } from "./kit"

export type BookPile = {
  /** 0..1: hidden..full (the signal, or its moment of change). */
  set: (level: number) => void
  dispose: () => void
}

const COLORS = ["#8a3a2a", "#2f5f6a", "#c8a060", "#6b3550", "#3f6a45"]

/**
 * The book pile in front of the bookcase's foot (spec 3H §3.6): a few books
 * lying stacked and a little askew. `anchor` stands on the floor.
 */
export function buildBookPile(kit: Kit, anchor: THREE.Group): BookPile {
  const parts = [
    { size: [0.46, 0.09, 0.32], turn: 0.1, x: 0, z: 0 },
    { size: [0.4, 0.08, 0.3], turn: -0.22, x: 0.02, z: 0.01 },
    { size: [0.36, 0.08, 0.26], turn: 0.3, x: -0.02, z: 0 },
    { size: [0.3, 0.07, 0.22], turn: -0.12, x: 0.01, z: -0.01 },
  ] as const
  let y = 0
  parts.forEach(({ size, turn, x, z }, i) => {
    const book = kit.block(
      size[0],
      size[1],
      size[2],
      kit.pick(COLORS),
      x,
      y,
      z,
      {
        r: 0.02,
        parent: anchor,
      }
    )
    book.rotation.y = turn
    book.rotation.z = i % 2 === 0 ? 0.03 : -0.03
    y += size[1]
  })
  anchor.visible = false

  return {
    set(level) {
      anchor.visible = level > 0.02
      anchor.scale.setScalar(0.6 + 0.4 * level)
    },
    dispose() {
      anchor.clear()
    },
  }
}
