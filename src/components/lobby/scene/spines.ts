import * as THREE from "three"
import type { BookInstance } from "./shelf-books"

export type Spines = {
  /** Stands these books (room space), at most `capacity`. */
  set: (books: ReadonlyArray<BookInstance>) => void
  /** How many stand now. */
  readonly count: number
  dispose: () => void
}

/**
 * One instanced mesh for a bookcase's books (spec 3H §3.5), coloured by hue,
 * in `anchor`: an empty group in the room's space whose own position is taken
 * off, so `BookInstance` stays in room space.
 */
export function buildSpines(anchor: THREE.Group, capacity: number): Spines {
  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const material = new THREE.MeshStandardMaterial({ roughness: 0.7 })
  const books = new THREE.InstancedMesh(geometry, material, capacity)
  books.castShadow = true
  books.receiveShadow = true
  books.count = 0
  anchor.add(books)

  const matrix = new THREE.Matrix4()
  const position = new THREE.Vector3()
  const scale = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const color = new THREE.Color()

  return {
    set(list) {
      const count = Math.min(list.length, capacity)
      for (let i = 0; i < count; i++) {
        const { position: at, size, hue } = list[i]
        position.set(...at).sub(anchor.position)
        scale.set(...size)
        books.setMatrixAt(i, matrix.compose(position, turn, scale))
        books.setColorAt(
          i,
          color.setHSL(hue / 360, 0.55, 0.48, THREE.SRGBColorSpace)
        )
      }
      books.count = count
      books.instanceMatrix.needsUpdate = true
      if (books.instanceColor) books.instanceColor.needsUpdate = true
      // Books that moved must not be culled by a stale bounding sphere.
      if (count > 0) books.computeBoundingSphere()
    },
    get count() {
      return books.count
    },
    dispose() {
      books.removeFromParent()
      books.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
