import * as THREE from "three"
import type { GalleryBook } from "./stage"
import type { Kit } from "./kit"
import { GALLERY } from "./layout"
import { MOMENT_SECONDS, easeOut } from "./moment"
import { GALLERY_SPINE_CAPACITY, gallerySpines } from "./shelf-books"
import { buildSpines } from "./spines"

const COVER = { width: 0.34, height: 0.46, depth: 0.03 } as const
/** The covers lean back a little against the wall, like the mockup's. */
const LEAN = -0.12
/** How far in front of its place the newest cover starts its arrival, in metres. */
const ARRIVE_FROM = 0.3

export type Gallery = {
  /** Shows these books, the newest first: their covers on the top, their spines on the shelves. */
  set: (books: ReadonlyArray<GalleryBook>) => void
  /**
   * The moment a book was finished (spec 3H §3.9): the newest cover slides in
   * from the front and fades in over a second.
   */
  arrive: () => void
  /** Moves the arrival on by dt seconds; true while it still moves. */
  update: (dt: number) => boolean
  /** Ends the arrival at once, the cover in its place. */
  rest: () => void
  dispose: () => void
}

/**
 * The finished books on the balcony's gallery (spec 3H §3.3). Covers load as
 * textures from their signed URLs, which Storage sends with CORS headers; a
 * book without one, a cover that fails and every cover offline keep a
 * coloured face. onChange asks the stage to draw again.
 */
export function buildGallery(
  _kit: Kit,
  anchors: { covers: THREE.Group; spines: THREE.Group },
  onChange: () => void
): Gallery {
  const { covers } = anchors
  const spines = buildSpines(anchors.spines, GALLERY_SPINE_CAPACITY)
  const loader = new THREE.TextureLoader()
  loader.setCrossOrigin("anonymous")
  const places = GALLERY.covers.map(
    (x) => new THREE.Vector3(x, GALLERY.coverY, GALLERY.coverZ)
  )
  let shownIds = ""
  let disposed = false
  /** The newest cover, and where it stands. */
  let first: { mesh: THREE.Mesh; home: THREE.Vector3 } | null = null
  /** How far the arrival is, 0..1; 1 when nothing arrives. */
  let arrival = 1
  // Out of the wall: the covers face +Z.
  const front = new THREE.Vector3(0, 0, ARRIVE_FROM)

  const materialsOf = (mesh: THREE.Mesh) =>
    new Set(mesh.material as Array<THREE.MeshStandardMaterial>)
  /** The newest cover at k (0..1) of its arrival. */
  const pose = (k: number) => {
    if (!first) return
    first.mesh.position.copy(first.home).addScaledVector(front, 1 - k)
    for (const material of materialsOf(first.mesh)) material.opacity = k
  }
  /** Fading needs blending; a cover at rest is drawn opaque. */
  const fading = (on: boolean) => {
    if (!first) return
    for (const material of materialsOf(first.mesh)) {
      material.transparent = on
      material.needsUpdate = true
    }
  }
  const settle = () => {
    arrival = 1
    pose(1)
    fading(false)
  }

  const clear = () => {
    for (const child of [...covers.children]) {
      if (!(child instanceof THREE.Mesh)) continue
      child.geometry.dispose()
      for (const material of materialsOf(child)) {
        material.map?.dispose()
        material.dispose()
      }
      child.removeFromParent()
    }
  }

  return {
    set(books) {
      const shown = books.slice(0, places.length)
      const ids = shown.map((book) => book.id).join(" ")
      if (disposed || ids === shownIds) return
      shownIds = ids
      clear()
      // New covers stand in their places, also in the middle of an arrival.
      first = null
      arrival = 1
      spines.set(gallerySpines(shown.map((book) => book.hue)))
      shown.forEach((book, i) => {
        const face = new THREE.MeshStandardMaterial({
          color: new THREE.Color().setHSL(book.hue / 360, 0.45, 0.42),
          roughness: 0.7,
        })
        const edge = new THREE.MeshStandardMaterial({ color: "#2a1a10" })
        // BoxGeometry faces: +Z is the fifth, which looks out of the wall.
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(COVER.width, COVER.height, COVER.depth),
          [edge, edge, edge, edge, face, edge]
        )
        mesh.position.copy(places[i])
        mesh.rotation.x = LEAN
        mesh.castShadow = true
        covers.add(mesh)
        if (i === 0) first = { mesh, home: mesh.position.clone() }
        if (!book.coverUrl) return
        loader.load(
          book.coverUrl,
          (texture) => {
            // Replaced or disposed while it loaded.
            if (disposed || mesh.parent !== covers) {
              texture.dispose()
              return
            }
            texture.colorSpace = THREE.SRGBColorSpace
            face.map = texture
            face.color.set("#ffffff")
            face.needsUpdate = true
            onChange()
          },
          undefined,
          () => {
            // Offline or refused: the coloured face stays.
          }
        )
      })
      onChange()
    },
    arrive() {
      if (!first) return
      arrival = 0
      fading(true)
      pose(0)
      onChange()
    },
    update(dt) {
      if (arrival >= 1) return false
      arrival = Math.min(1, arrival + dt / MOMENT_SECONDS)
      if (arrival < 1) pose(easeOut(arrival))
      else settle()
      onChange()
      return arrival < 1
    },
    rest() {
      if (arrival >= 1) return
      settle()
      onChange()
    },
    dispose() {
      disposed = true
      first = null
      clear()
      spines.dispose()
    },
  }
}
