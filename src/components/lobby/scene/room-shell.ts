import * as THREE from "three"
import { FIRE_AT, FIRE_TURN, OCULUS, ROOM, ROSE, WINDOWS } from "./layout"
import { type Builder, type Glow } from "./room-builder"

/** The wall and floor shell of the study: floor block, two walls, pillars and cornices. */
export function buildShell(b: Builder) {
  const { root, textures } = b
  const stoneSide = b.surface(textures.stones, [1, 2], { roughness: 0.95 })
  const planks = b.surface(textures.planks, [3, 3], { roughness: 0.8 })
  // Right, left, top, bottom, front, back: only the top is boards.
  const floor = b.put(
    b.box(ROOM.width + 0.6, 0.6, ROOM.depth + 0.6),
    // `put` takes one paint; the faces need several, so the mesh is made here.
    stoneSide,
    root,
    ROOM.width / 2 - 0.15,
    -0.3,
    ROOM.depth / 2 - 0.15
  )
  floor.material = [
    stoneSide,
    stoneSide,
    planks,
    stoneSide,
    stoneSide,
    stoneSide,
  ]
  const foundation = b.surface(textures.stones, [4, 1], {
    roughness: 0.95,
    color: "#a89c94",
  })
  b.put(
    b.box(ROOM.width + 0.3, 1.6, ROOM.depth + 0.3),
    foundation,
    root,
    ROOM.width / 2 - 0.15,
    -1.4,
    ROOM.depth / 2 - 0.15
  )
  const wall = b.keep(
    new THREE.MeshStandardMaterial({ map: textures.wall, roughness: 0.95 })
  )
  b.put(
    b.box(0.3, ROOM.height, ROOM.depth + 0.3),
    wall,
    root,
    -0.15,
    ROOM.height / 2,
    ROOM.depth / 2 - 0.15
  )
  b.put(
    b.box(ROOM.width + 0.3, ROOM.height, 0.3),
    wall,
    root,
    ROOM.width / 2 - 0.15,
    ROOM.height / 2,
    -0.15
  )
  const pillar = b.surface(textures.stones, [0.6, 4], { roughness: 0.95 })
  for (const [x, z] of [
    [-0.1, -0.1],
    [-0.1, ROOM.depth],
    [ROOM.width, -0.1],
  ]) {
    b.put(
      b.box(0.6, ROOM.height + 0.4, 0.6),
      pillar,
      root,
      x,
      (ROOM.height + 0.4) / 2,
      z
    )
  }
  const cornice = b.kit.mat("#4e4540")
  b.put(
    b.box(0.7, 0.35, ROOM.depth + 0.6),
    cornice,
    root,
    -0.1,
    ROOM.height + 0.1,
    ROOM.depth / 2 - 0.15
  )
  b.put(
    b.box(ROOM.width + 0.6, 0.35, 0.7),
    cornice,
    root,
    ROOM.width / 2 - 0.15,
    ROOM.height + 0.1,
    -0.1
  )
  return { stone: stoneSide }
}

/** A pointed (gothic) window's outline: straight up to `hs`, then a pointed arch of height `hp`. */
function gothic(width: number, hs: number, hp: number): THREE.Shape {
  const shape = new THREE.Shape()
  shape.moveTo(-width / 2, 0)
  shape.lineTo(-width / 2, hs)
  shape.quadraticCurveTo(-width / 2, hs + hp * 0.8, 0, hs + hp)
  shape.quadraticCurveTo(width / 2, hs + hp * 0.8, width / 2, hs)
  shape.lineTo(width / 2, 0)
  shape.closePath()
  return shape
}

/** The glass of a window in the glass material: no tone mapping, so the sky keeps its colours. */
const glassPaint = (b: Builder, map: THREE.Texture) =>
  b.keep(new THREE.MeshBasicMaterial({ map, toneMapped: false }))

/** An un-lit glass pane, drawn with a texture that changes by mood (`userData.animated`: never merged). */
function pane(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number
) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.userData.animated = true
  mesh.raycast = () => {}
  parent.add(mesh)
  return mesh
}

/** The two tall windows, the round window in the back wall and the rose window. */
export function buildWindows(b: Builder) {
  const { root, textures } = b
  const frame = b.kit.mat("#6d625a")
  const { width, straight: hs, point: hp, sill } = WINDOWS
  const shape = gothic(width, hs, hp)
  const glassGeometry = new THREE.ShapeGeometry(shape, 16)
  const uv = glassGeometry.attributes.uv
  const position = glassGeometry.attributes.position
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(
      i,
      (position.getX(i) + width / 2) / width,
      position.getY(i) / (hs + hp)
    )
  }
  const glass = glassPaint(b, textures.lead)
  const outline = new THREE.CatmullRomCurve3(
    shape.getPoints(36).map((p) => new THREE.Vector3(p.x, p.y, 0.04)),
    true
  )
  for (const z of WINDOWS.zs) {
    const g = b.group(root, 0.01, sill, z, Math.PI / 2)
    pane(glassGeometry, glass, g, 0, 0, 0).castShadow = false
    b.put(new THREE.TubeGeometry(outline, 90, 0.07, 6, true), frame, g, 0, 0, 0)
    b.slab(
      g,
      frame,
      [0.06, hs + hp - 0.12, 0.06],
      0,
      (hs + hp) / 2 - 0.06,
      0.04
    )
    b.slab(g, frame, [width, 0.05, 0.05], 0, 1.1, 0.04)
    b.put(
      new THREE.TorusGeometry(0.2, 0.035, 8, 32),
      frame,
      g,
      0,
      hs + 0.3,
      0.05
    )
    b.slab(g, frame, [width + 0.3, 0.1, 0.28], 0, -0.04, 0.12)
  }
  // The small round window high in the back wall, for the telescope.
  const sky = glassPaint(b, textures.sky)
  pane(
    new THREE.CircleGeometry(OCULUS.r, 48),
    sky,
    root,
    OCULUS.x,
    OCULUS.y,
    0.01
  )
  b.put(
    new THREE.TorusGeometry(OCULUS.r + 0.04, 0.08, 10, 48),
    frame,
    root,
    OCULUS.x,
    OCULUS.y,
    0.05
  )
  // The rose window in the left wall, the observatory's.
  const g = b.group(root, 0.01, ROSE.y, ROSE.z, Math.PI / 2)
  pane(
    new THREE.CircleGeometry(ROSE.r, 72),
    glassPaint(b, textures.rose),
    g,
    0,
    0,
    0
  )
  b.put(
    new THREE.TorusGeometry(ROSE.r + 0.06, 0.12, 12, 72),
    frame,
    g,
    0,
    0,
    0.04
  )
  b.put(
    new THREE.TorusGeometry(ROSE.r + 0.22, 0.05, 8, 72),
    b.kit.mat("#5b524c"),
    g,
    0,
    0,
    0.03
  )
}

export type Fireplace = {
  flames: Array<THREE.Mesh>
  glow: Glow
  light: THREE.PointLight
  /** The mantel's candles' glows, which follow the mood. */
  candleGlows: Array<Glow>
}

/** The stone fireplace in the corner, with its chimney to the roof, the clock, the potions and the fire. */
export function buildFireplace(
  b: Builder,
  stone: THREE.Material,
  firePaint: THREE.SpriteMaterial,
  candlePaint: THREE.SpriteMaterial
): Fireplace {
  const { kit, textures } = b
  const F = b.group(b.root, FIRE_AT[0], 0, FIRE_AT[1], FIRE_TURN)
  const H = ROOM.height
  b.slab(F, stone, [2.3, H, 1.2], 0, H / 2, -0.2)
  b.slab(F, "#0f0a08", [1.15, 1.0, 0.1], 0, 0.62, 0.42)
  b.slab(F, "#5b524c", [1.6, 0.18, 0.24], 0, 1.2, 0.45)
  b.slab(F, b.woodLight, [2.5, 0.14, 0.55], 0, 1.5, 0.45)
  b.slab(F, "#34302d", [2.4, 0.08, 0.7], 0, 0.04, 0.75)
  for (const lean of [-0.2, 0.18]) {
    const log = b.put(
      new THREE.CylinderGeometry(0.07, 0.07, 0.75, 10),
      "#4a2e1f",
      F,
      0,
      0.16,
      0.52
    )
    log.rotation.z = Math.PI / 2 + lean
  }
  const flameColors = [
    b.keep(new THREE.MeshBasicMaterial({ color: "#ff7a24" })),
    b.keep(new THREE.MeshBasicMaterial({ color: "#ffc45c" })),
  ]
  const flames: Array<THREE.Mesh> = []
  for (let i = 0; i < 4; i++) {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.1 + (i % 2) * 0.04, 0.44 - (i % 2) * 0.1, 8),
      flameColors[i % 2]
    )
    flame.position.set(-0.26 + i * 0.17, 0.4, 0.52)
    flame.userData.animated = true
    flame.raycast = () => {}
    F.add(flame)
    flames.push(flame)
  }
  const glow = b.glow(firePaint, 1.5, F, 0, 0.45, 0.65)
  const light = new THREE.PointLight("#ff8a3c", 20, 0, 2)
  light.position.set(0, 0.8, 1.3)
  F.add(light)
  // The tall case clock on the chimney.
  b.slab(F, "#5a3520", [0.75, 1.5, 0.3], 0, 2.55, 0.52)
  const clock = b.put(
    new THREE.CylinderGeometry(0.28, 0.28, 0.05, 40),
    b.brass,
    F,
    0,
    2.85,
    0.69
  )
  clock.material = [
    b.brass,
    b.keep(
      new THREE.MeshStandardMaterial({ map: textures.clock, roughness: 0.6 })
    ),
    b.brass,
  ]
  clock.rotation.x = Math.PI / 2
  b.put(
    new THREE.CylinderGeometry(0.1, 0.1, 0.03, 20),
    b.brass,
    F,
    0,
    2.2,
    0.69
  )
  const candleGlows = [
    b.candle(candlePaint, F, -1.0, 1.57, 0.45),
    b.candle(candlePaint, F, -0.85, 1.57, 0.5, 0.32),
    b.candle(candlePaint, F, 1.0, 1.57, 0.45),
  ]
  for (const [x, h, color] of [
    [0.5, 0.36, "#3f7a52"],
    [0.68, 0.24, "#7a5a8f"],
    [0.82, 0.3, "#6a8f5a"],
  ] as const) {
    b.put(
      new THREE.CylinderGeometry(0.06, 0.09, h, 12),
      kit.mat(color, {
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.85,
      }),
      F,
      x,
      1.57 + h / 2,
      0.45
    )
  }
  // Alchemy flasks on the floor beside it.
  for (const [x, z, r, color] of [
    [1.45, 0.9, 0.2, "#4f8a5e"],
    [1.75, 0.6, 0.14, "#9a4a6a"],
    [1.2, 1.2, 0.12, "#5a7aa8"],
  ] as const) {
    const glass = kit.mat(color, {
      roughness: 0.1,
      transparent: true,
      opacity: 0.75,
    })
    b.put(new THREE.SphereGeometry(r, 16, 12), glass, F, x, r, z)
    b.put(
      new THREE.CylinderGeometry(r * 0.3, r * 0.3, r * 1.2, 10),
      glass,
      F,
      x,
      r * 2.3,
      z
    )
  }
  return { flames, glow, light, candleGlows }
}
