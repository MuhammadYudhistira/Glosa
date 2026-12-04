import * as THREE from "three"
import {
  BALCONY,
  FLOOR2,
  GALLERY,
  LADDER_AT,
  RAK,
  STAIRS,
  STAR_MAP,
} from "./layout"
import { BOOK_COLORS, type Builder, type Glow } from "./room-builder"

/** The wood of one bookcase: bays of back, shelves, top and sides. The books are Task 9's. */
function bookcase(
  b: Builder,
  x0: number,
  x1: number,
  base: number,
  height: number,
  rows: ReadonlyArray<number>,
  depth: number
) {
  const bays = Math.max(1, Math.round((x1 - x0) / 1.0))
  const step = (x1 - x0) / bays
  for (let i = 0; i < bays; i++) {
    const g = b.group(b.root, x0 + step * (i + 0.5), base, depth / 2)
    b.slab(g, b.wood, [step, height, 0.04], 0, height / 2, -depth / 2 + 0.02)
    b.slab(g, b.wood, [step, 0.1, depth], 0, 0.05, 0)
    for (const y of rows) b.slab(g, b.wood, [step, 0.04, depth], 0, y - 0.02, 0)
    b.slab(g, b.wood, [step + 0.02, 0.14, depth + 0.1], 0, height + 0.07, 0.03)
    b.slab(
      g,
      b.wood,
      [0.06, height, depth + 0.02],
      -step / 2 + 0.03,
      height / 2,
      0.01
    )
    if (i === bays - 1) {
      b.slab(
        g,
        b.wood,
        [0.06, height, depth + 0.02],
        step / 2 - 0.03,
        height / 2,
        0.01
      )
    }
  }
}

/** The big bookcase on the back wall, and the rolling ladder with its brass rail. */
export function buildBookcase(b: Builder) {
  bookcase(b, RAK.x0, RAK.x1, 0, RAK.height, RAK.rows, RAK.depth)
  const ladder = b.group(b.root, LADDER_AT[0], 0, LADDER_AT[1] - 0.25)
  const tilt = -0.16
  const wood = b.kit.mat("#5a3520")
  for (const x of [-0.25, 0.25]) {
    const rail = b.slab(ladder, wood, [0.06, 3.75, 0.06], x, 1.87, 0.32)
    rail.rotation.x = tilt
  }
  for (let y = 0.3; y < 3.5; y += 0.33) {
    b.slab(
      ladder,
      wood,
      [0.5, 0.04, 0.04],
      0,
      y,
      0.32 + (1.87 - y) * Math.tan(-tilt)
    )
  }
  // The rail the ladder rolls on runs the length of the bookcase.
  const rail = b.put(
    new THREE.CylinderGeometry(0.02, 0.02, RAK.x1 - RAK.x0, 6),
    b.brass,
    b.root,
    (RAK.x0 + RAK.x1) / 2,
    3.62,
    RAK.depth + 0.04
  )
  rail.rotation.z = Math.PI / 2
}

/** The L-shaped balcony with its columns, railing and the stairs up to it. */
export function buildBalcony(b: Builder) {
  const { root, textures } = b
  const deckBoards = b.surface(textures.planks, [1.2, 0.3], { roughness: 0.8 })
  const wood = b.wood
  const deck = (x0: number, x1: number, z0: number, z1: number): THREE.Mesh => {
    const mesh = b.put(
      b.box(x1 - x0, 0.3, z1 - z0),
      wood,
      root,
      (x0 + x1) / 2,
      FLOOR2 - 0.15,
      (z0 + z1) / 2
    )
    mesh.material = [wood, wood, deckBoards, wood, wood, wood]
    return mesh
  }
  const { back, left } = BALCONY
  deck(back.x0, back.x1, back.z0, back.z1)
  deck(left.x0, left.x1, left.z0, left.z1)
  const backDepth = back.z1 - back.z0
  const leftWidth = left.x1 - left.x0
  for (let x = back.x0 + 0.3; x < back.x1; x += 1.1) {
    b.slab(root, wood, [0.12, 0.2, backDepth], x, FLOOR2 - 0.38, backDepth / 2)
  }
  for (let z = back.z1 + 0.4; z < left.z1; z += 1.1) {
    b.slab(root, wood, [leftWidth, 0.2, 0.12], leftWidth / 2, FLOOR2 - 0.38, z)
  }
  // The columns: along the back wing's front edge and the left wing's.
  const column = () => new THREE.CylinderGeometry(0.09, 0.11, FLOOR2 - 0.3, 12)
  for (const x of [3.0, 5.1]) {
    b.put(column(), wood, root, x, (FLOOR2 - 0.3) / 2, back.z1 + 0.08)
  }
  for (const z of [1.5, 4.9, 7.3]) {
    b.put(column(), wood, root, left.x1 + 0.08, (FLOOR2 - 0.3) / 2, z)
  }
  // The railing: balusters and a handrail along the two open edges, and the left wing's end.
  const iron = b.kit.mat("#6e5634", { metalness: 0.5, roughness: 0.5 })
  const baluster = (x: number, z: number) =>
    b.put(
      new THREE.CylinderGeometry(0.022, 0.022, 0.85, 6),
      iron,
      root,
      x,
      FLOOR2 + 0.425,
      z
    )
  const railEnd = STAIRS.x0 - 0.15
  for (let x = back.x0 + 0.05; x <= railEnd; x += 0.17)
    baluster(x, back.z1 + 0.05)
  b.slab(
    root,
    b.woodLight,
    [railEnd - back.x0, 0.07, 0.1],
    (back.x0 + railEnd) / 2,
    FLOOR2 + 0.88,
    back.z1 + 0.05
  )
  for (let z = back.z1 + 0.05; z <= left.z1; z += 0.17)
    baluster(left.x1 + 0.05, z)
  b.slab(
    root,
    b.woodLight,
    [0.1, 0.07, left.z1 - back.z1],
    left.x1 + 0.05,
    FLOOR2 + 0.88,
    (left.z1 + back.z1) / 2
  )
  for (let x = 0.1; x <= left.x1; x += 0.17) baluster(x, left.z1 - 0.05)
  b.slab(
    root,
    b.woodLight,
    [leftWidth, 0.07, 0.1],
    leftWidth / 2,
    FLOOR2 + 0.88,
    left.z1 - 0.05
  )
  buildStairs(b, iron)
}

/** Sixteen treads between two stringers, with a handrail on the room side. */
function buildStairs(b: Builder, iron: THREE.Material) {
  const { x0, x1, zTop, zBottom, steps } = STAIRS
  const run = (zBottom - zTop) / steps
  const rise = FLOOR2 / steps
  for (let i = 0; i < steps; i++) {
    b.slab(
      b.root,
      b.woodLight,
      [x1 - x0, 0.07, run + 0.04],
      (x0 + x1) / 2,
      rise * (i + 1) - 0.035,
      zBottom - run * (i + 0.5)
    )
  }
  const length = Math.hypot(zBottom - zTop, FLOOR2)
  const angle = Math.atan2(FLOOR2, zBottom - zTop)
  for (const x of [x0 - 0.04, x1 + 0.04]) {
    const stringer = b.slab(
      b.root,
      b.wood,
      [0.08, 0.32, length],
      x,
      FLOOR2 / 2 - 0.1,
      (zTop + zBottom) / 2
    )
    stringer.rotation.x = angle
  }
  const handrail = b.slab(
    b.root,
    b.woodLight,
    [0.07, 0.07, length],
    x0 - 0.04,
    FLOOR2 / 2 + 0.85,
    (zTop + zBottom) / 2
  )
  handrail.rotation.x = angle
  for (let i = 0; i < steps; i++) {
    b.put(
      new THREE.CylinderGeometry(0.018, 0.018, 0.85, 6),
      iron,
      b.root,
      x0 - 0.04,
      rise * (i + 1) + 0.42,
      zBottom - run * (i + 0.5)
    )
  }
}

/** The wood of the finished books' gallery on the balcony wall; the books and covers are Task 9's. */
export function buildGallery(b: Builder, candlePaint: THREE.SpriteMaterial) {
  bookcase(
    b,
    GALLERY.x0,
    GALLERY.x1,
    FLOOR2,
    GALLERY.height,
    GALLERY.rows,
    GALLERY.depth
  )
  const top = FLOOR2 + 1.44
  const glows: Array<Glow> = [
    b.candle(candlePaint, b.root, 3.2, top, 0.25, 0.2),
    b.candle(candlePaint, b.root, 4.6, top, 0.25, 0.24),
  ]
  // The reading bench under the round window, with cushions and a few books.
  const { kit } = b
  b.slab(b.root, b.wood, [1.3, 0.42, 0.55], 7.25, FLOOR2 + 0.21, 0.3)
  b.slab(
    b.root,
    kit.mat("#2f6f6a"),
    [1.25, 0.12, 0.5],
    7.25,
    FLOOR2 + 0.48,
    0.3
  )
  const p1 = b.slab(
    b.root,
    kit.mat("#c8a060"),
    [0.42, 0.34, 0.12],
    6.8,
    FLOOR2 + 0.7,
    0.12
  )
  p1.rotation.set(-0.25, 0.2, 0.1)
  const p2 = b.slab(
    b.root,
    kit.mat("#6b3550"),
    [0.42, 0.34, 0.12],
    7.65,
    FLOOR2 + 0.7,
    0.12
  )
  p2.rotation.set(-0.25, -0.2, -0.1)
  for (let i = 0; i < 3; i++) {
    const book = b.slab(
      b.root,
      kit.mat(kit.pick(BOOK_COLORS)),
      [0.3, 0.06, 0.22],
      7.4,
      FLOOR2 + 0.57 + i * 0.06,
      0.35
    )
    book.rotation.y = kit.rand() * 0.6
  }
  // A lantern at the bench's end.
  const lantern = b.group(b.root, 6.45, FLOOR2, 0.45)
  b.slab(
    lantern,
    kit.mat("#2a2522", { metalness: 0.4 }),
    [0.2, 0.3, 0.2],
    0,
    0.15,
    0
  )
  glows.push(b.glow(candlePaint, 0.6, lantern, 0, 0.17, 0))
  return glows
}

/** The star map's frame on the chimney: dark disc, brass ring and eight rays. The stars are Task 9's. */
export function buildStarFrame(b: Builder) {
  const frame = b.group(
    b.root,
    STAR_MAP.at[0],
    STAR_MAP.at[1],
    STAR_MAP.at[2],
    STAR_MAP.turn
  )
  b.put(
    new THREE.CircleGeometry(STAR_MAP.r, 64),
    b.kit.mat("#0f1636", { roughness: 0.6 }),
    frame,
    0,
    0,
    0,
    { cast: false }
  )
  const brass = b.brass
  b.put(
    new THREE.TorusGeometry(STAR_MAP.r + 0.05, 0.07, 10, 64),
    brass,
    frame,
    0,
    0,
    0.03
  )
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const ray = b.put(
      new THREE.ConeGeometry(0.06, 0.22, 4),
      brass,
      frame,
      Math.cos(a) * (STAR_MAP.r + 0.2),
      Math.sin(a) * (STAR_MAP.r + 0.2),
      0.03
    )
    ray.rotation.z = a - Math.PI / 2
  }
}

/** The observatory corner on the balcony's left wing: telescope, armillary sphere, the map table. */
export function buildObservatory(
  b: Builder,
  candlePaint: THREE.SpriteMaterial
) {
  const { root, kit } = b
  const metal = kit.mat("#c49a4e", { metalness: 0.7, roughness: 0.35 })
  const darkWood = kit.mat("#4a2c1c")
  const telescope = b.group(root, 0.65, FLOOR2, 2.75)
  const top = new THREE.Vector3(0, 1.05, 0)
  for (let k = 0; k < 3; k++) {
    const angle = (k * 2 * Math.PI) / 3 + 0.5
    const foot = new THREE.Vector3(
      Math.cos(angle) * 0.34,
      0,
      Math.sin(angle) * 0.34
    )
    const dir = top.clone().sub(foot)
    const leg = b.put(
      new THREE.CylinderGeometry(0.025, 0.03, dir.length(), 8),
      darkWood,
      telescope,
      0,
      0,
      0
    )
    leg.position.copy(foot.clone().add(top).multiplyScalar(0.5))
    leg.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize()
    )
  }
  const aim = new THREE.Vector3(-0.35, 0.62, 0.7).normalize()
  const tube = b.put(
    new THREE.CylinderGeometry(0.07, 0.1, 1.35, 20),
    metal,
    telescope,
    0,
    0,
    0
  )
  tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim)
  tube.position.copy(top.clone().add(aim.clone().multiplyScalar(0.25)))
  const sphere = b.group(root, 0.55, FLOOR2, 5.7)
  b.put(
    new THREE.CylinderGeometry(0.05, 0.18, 0.75, 10),
    darkWood,
    sphere,
    0,
    0.37,
    0
  )
  for (const [rx, ry] of [
    [Math.PI / 2, 0],
    [0, 0],
    [0.5, 0.9],
  ] as const) {
    const hoop = b.put(
      new THREE.TorusGeometry(0.32, 0.02, 8, 40),
      metal,
      sphere,
      0,
      1.08,
      0
    )
    hoop.rotation.set(rx, ry, 0)
  }
  b.put(new THREE.SphereGeometry(0.08, 16, 12), metal, sphere, 0, 1.08, 0)
  // The map table.
  b.slab(root, darkWood, [0.5, 0.05, 0.7], 0.45, FLOOR2 + 0.7, 4.35)
  for (const [x, z] of [
    [0.28, 4.06],
    [0.62, 4.06],
    [0.28, 4.64],
    [0.62, 4.64],
  ] as const) {
    b.slab(root, darkWood, [0.04, 0.68, 0.04], x, FLOOR2 + 0.34, z)
  }
  b.slab(root, kit.mat("#1d2a4f"), [0.36, 0.01, 0.5], 0.45, FLOOR2 + 0.73, 4.35)
  return [b.candle(candlePaint, root, 0.3, FLOOR2 + 0.73, 4.62, 0.16)]
}
