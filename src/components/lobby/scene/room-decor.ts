import * as THREE from "three"
import { FLOOR2, FURNITURE, type Point2, ROOM } from "./layout"
import {
  BOOK_COLORS,
  type Builder,
  type Glow,
  strandMatrices,
} from "./room-builder"

/** Where a piece of FURNITURE stands. */
function placeOf(id: string): Point2 {
  const piece = FURNITURE.find((f) => f.id === id)
  if (!piece) throw new Error(`No furnishing ${id}`)
  return piece.at
}
const turnOf = (id: string) => FURNITURE.find((f) => f.id === id)?.turn ?? 0

/** The reading armchair with its little table (no figure: Anda is people.ts), and the rug. */
export function buildArmchair(b: Builder) {
  const { kit, root } = b
  const [x, z] = placeOf("armchair")
  const K = b.group(root, x, 0, z, turnOf("armchair"))
  const velvet = kit.mat("#7d2a2a")
  const wood = b.wood
  b.slab(K, velvet, [0.95, 0.4, 0.85], 0, 0.32, 0)
  b.slab(K, velvet, [0.95, 1.25, 0.2], 0, 0.85, -0.42)
  for (const side of [-0.48, 0.48]) {
    b.slab(K, velvet, [0.16, 0.36, 0.85], side, 0.6, 0)
    b.slab(K, velvet, [0.14, 0.55, 0.45], side * 0.98, 1.1, -0.25)
  }
  for (const [lx, lz] of [
    [-0.4, -0.35],
    [0.4, -0.35],
    [-0.4, 0.35],
    [0.4, 0.35],
  ] as const) {
    b.slab(K, wood, [0.07, 0.14, 0.07], lx, 0.07, lz)
  }
  // The side table, with a cup and a stack of books.
  const T = b.group(K, 0.85, 0, 0.1)
  b.put(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 24), wood, T, 0, 0.62, 0)
  b.put(new THREE.CylinderGeometry(0.04, 0.06, 0.6, 10), wood, T, 0, 0.3, 0)
  b.put(
    new THREE.CylinderGeometry(0.06, 0.05, 0.08, 12),
    kit.mat("#e8e0d0"),
    T,
    0.1,
    0.68,
    0.05
  )
  for (let i = 0; i < 3; i++) {
    const book = b.slab(
      T,
      kit.mat(kit.pick(BOOK_COLORS)),
      [0.28, 0.06, 0.2],
      -0.06,
      0.68 + i * 0.06,
      -0.05
    )
    book.rotation.y = kit.rand() * 0.5
  }
  const rug = b.put(
    new THREE.PlaneGeometry(3.8, 2.8),
    b.keep(
      new THREE.MeshStandardMaterial({ map: b.textures.rug, roughness: 1 })
    ),
    root,
    4.1,
    0.006,
    4.4,
    { cast: false }
  )
  rug.rotation.x = -Math.PI / 2
}

export type Desk = { glows: Array<Glow>; light: THREE.PointLight }

/** The writing desk by the window: open book, inkwell, quill, small globe, candles, chair. */
export function buildDesk(b: Builder, candlePaint: THREE.SpriteMaterial): Desk {
  const { kit, root } = b
  const [x, z] = placeOf("desk")
  const D = b.group(root, x, 0, z, turnOf("desk"))
  const deskWood = kit.mat("#4a2c1c")
  b.slab(D, deskWood, [1.8, 0.08, 0.85], 0, 0.8, 0)
  for (const [lx, lz] of [
    [-0.82, -0.36],
    [0.82, -0.36],
    [-0.82, 0.36],
    [0.82, 0.36],
  ] as const) {
    b.slab(D, deskWood, [0.09, 0.78, 0.09], lx, 0.39, lz)
  }
  b.slab(D, deskWood, [0.55, 0.18, 0.75], -0.55, 0.68, 0)
  const page = kit.mat("#efe4c8")
  b.slab(D, page, [0.32, 0.03, 0.44], -0.16, 0.86, 0.05).rotation.z = 0.08
  b.slab(D, page, [0.32, 0.03, 0.44], 0.16, 0.86, 0.05).rotation.z = -0.08
  b.put(
    new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12),
    "#1d1a22",
    D,
    0.55,
    0.88,
    -0.2
  )
  const quill = b.put(
    new THREE.ConeGeometry(0.025, 0.38, 6),
    "#f2efe6",
    D,
    0.55,
    1.04,
    -0.18
  )
  quill.rotation.z = -0.4
  b.put(new THREE.SphereGeometry(0.15, 24, 16), "#3d6a8a", D, 0.7, 1.1, 0.2)
  b.put(
    new THREE.CylinderGeometry(0.02, 0.06, 0.16, 8),
    b.brass,
    D,
    0.7,
    0.92,
    0.2
  )
  const glows = [
    b.candle(candlePaint, D, -0.7, 0.84, -0.25),
    b.candle(candlePaint, D, -0.58, 0.84, -0.3, 0.3),
    b.candle(candlePaint, D, -0.76, 0.84, -0.1, 0.16),
  ]
  const light = new THREE.PointLight("#ffbe72", 3, 0, 2)
  light.position.set(-0.6, 1.3, 0)
  D.add(light)
  const cushion = kit.mat("#7a2626")
  b.slab(D, cushion, [0.55, 0.08, 0.5], 0, 0.5, 0.72)
  b.slab(D, cushion, [0.55, 1.35, 0.08], 0, 1.15, 0.98)
  for (const [lx, lz] of [
    [-0.24, 0.52],
    [0.24, 0.52],
    [-0.24, 0.94],
    [0.24, 0.94],
  ] as const) {
    b.slab(D, deskWood, [0.05, 0.48, 0.05], lx, 0.24, lz)
  }
  return { glows, light }
}

/** The chandelier: two brass rings, eight candles, a rod to the ceiling and its point light. */
export function buildChandelier(b: Builder, candlePaint: THREE.SpriteMaterial) {
  const C = b.group(b.root, ROOM.width / 2 + 0.2, 6.1, ROOM.depth / 2 + 0.4)
  b.put(
    new THREE.CylinderGeometry(0.015, 0.015, 3, 6),
    b.brassDark,
    C,
    0,
    1.5,
    0
  )
  b.put(
    new THREE.TorusGeometry(0.95, 0.04, 8, 48),
    b.brassDark,
    C,
    0,
    0,
    0
  ).rotation.x = Math.PI / 2
  b.put(
    new THREE.TorusGeometry(0.95, 0.025, 8, 48),
    b.brassDark,
    C,
    0,
    0,
    0
  ).rotation.y = Math.PI / 2
  const glows: Array<Glow> = []
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    glows.push(
      b.candle(
        candlePaint,
        C,
        Math.cos(a) * 0.95,
        0.02,
        Math.sin(a) * 0.95,
        0.22
      )
    )
  }
  const light = new THREE.PointLight("#ffc07a", 26, 0, 2)
  light.position.y = -0.2
  C.add(light)
  return { glows, light }
}

/** A potted plant: a pot and six leaf clumps. */
function plant(
  b: Builder,
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  scale: number
) {
  const { kit } = b
  b.put(
    new THREE.CylinderGeometry(0.16 * scale, 0.12 * scale, 0.26 * scale, 14),
    "#9a5a3a",
    parent,
    x,
    y + 0.13 * scale,
    z
  )
  for (let i = 0; i < 6; i++) {
    b.put(
      new THREE.IcosahedronGeometry(0.17 * scale, 0),
      kit.mat(i % 2 ? "#4f7f45" : "#6a9a52", { flatShading: true }),
      parent,
      x + (kit.rand() - 0.5) * 0.28 * scale,
      y + (0.36 + kit.rand() * 0.3) * scale,
      z + (kit.rand() - 0.5) * 0.28 * scale
    )
  }
}

/** The big globe, the cat, the plants and the ivy: decor, never picked. */
export function buildDecor(b: Builder) {
  const { kit, root } = b
  const [gx, gz] = placeOf("globe")
  const G = b.group(root, gx, 0, gz)
  b.put(new THREE.CylinderGeometry(0.05, 0.2, 0.75, 12), b.wood, G, 0, 0.37, 0)
  b.put(new THREE.TorusGeometry(0.36, 0.025, 8, 32), b.brass, G, 0, 1.08, 0)
  b.put(new THREE.SphereGeometry(0.32, 28, 20), "#3d6a8a", G, 0, 1.08, 0)
  // The cat, curled up.
  const [cx, cz] = placeOf("cat")
  const cat = b.group(root, cx, 0, cz, turnOf("cat"))
  const fur = kit.mat("#2b2522")
  const body = b.put(
    new THREE.SphereGeometry(0.24, 18, 12),
    fur,
    cat,
    0,
    0.16,
    0
  )
  body.scale.set(1.3, 0.7, 1)
  b.put(new THREE.SphereGeometry(0.14, 16, 12), fur, cat, 0.3, 0.2, 0.08)
  for (const ez of [0.0, 0.14])
    b.put(new THREE.ConeGeometry(0.05, 0.1, 6), fur, cat, 0.32, 0.33, ez + 0.01)
  const tail = b.put(
    new THREE.TorusGeometry(0.22, 0.04, 8, 20, Math.PI * 1.1),
    fur,
    cat,
    -0.05,
    0.05,
    0
  )
  tail.rotation.x = -Math.PI / 2
  const [px, pz] = placeOf("plant")
  plant(b, root, px, 0, pz, 1.5)
  plant(b, root, 0.4, FLOOR2, 2.75, 1.0)
  plant(b, root, 6.3, FLOOR2 + 1.45, 0.25, 0.8)
  buildIvy(b)
}

/** Strands of ivy hanging from the balcony's rails and the top of the walls: one instanced mesh. */
function buildIvy(b: Builder) {
  const { kit, root } = b
  const r = kit.rand
  const matrices: Array<THREE.Matrix4> = []
  const strand = (x: number, y: number, z: number, length: number) =>
    matrices.push(...strandMatrices(r, x, y, z, length))
  for (let i = 0; i < 11; i++)
    strand(1.8 + r() * 4.6, FLOOR2 - 0.05, 1.48, 0.5 + r() * 1.6)
  for (let i = 0; i < 8; i++)
    strand(1.23, FLOOR2 - 0.05, 2 + r() * 5.2, 0.5 + r() * 1.4)
  for (let i = 0; i < 5; i++)
    strand(0.08, ROOM.height - 0.1, 1 + r() * 6.5, 0.6 + r() * 1.8)
  for (let i = 0; i < 4; i++)
    strand(2 + r() * 5, ROOM.height - 0.1, 0.08, 0.5 + r() * 1.2)
  const leaves = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.15, 0.1),
    kit.mat("#5f8f4e", { side: THREE.DoubleSide }),
    matrices.length
  )
  matrices.forEach((matrix, i) => leaves.setMatrixAt(i, matrix))
  leaves.raycast = () => {}
  root.add(leaves)
}

/** The motes of dust: points in the room's air; Task 7 moves them. */
export function buildDust(b: Builder): THREE.Points {
  const { kit } = b
  const count = 200
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions.set(
      [0.4 + kit.rand() * 7, 0.3 + kit.rand() * 7, 0.4 + kit.rand() * 7],
      i * 3
    )
  }
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    ),
    b.keep(
      new THREE.PointsMaterial({
        color: "#ffe2a8",
        size: 0.045,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  )
  dust.raycast = () => {}
  b.root.add(dust)
  return dust
}
