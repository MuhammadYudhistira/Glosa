import * as THREE from "three"
import type { LightRig } from "./daylight"
import { type Kit, mergeStatic } from "./kit"
import { coarse, paintGlass, paintSky } from "./exterior-paint"
import { FLOOR2, ROOM } from "./layout"
import { type Textures, repeated } from "./textures"

export type Exterior = {
  /** The island, trees, path and lamp: always shown. */
  island: THREE.Group
  /** Front walls, roof, turret, chimney: only during the intro. */
  shell: THREE.Group
  roof: THREE.Group
  /** 0..1: the shell's opacity, and how far the roof has lifted (0..1 of ROOF_LIFT). */
  setShell: (opacity: number, lift: number) => void
  setLook: (outside: LightRig["outside"]) => void
  /** The sky behind everything, painted for the viewport's aspect. */
  background: THREE.CanvasTexture
  resizeBackground: (aspect: number) => void
  dispose: () => void
}

export const ROOF_LIFT = 9

type Outside = LightRig["outside"]

const PI = Math.PI
/** The mockup's numbers plus this on x and z are the app's (the room runs 0..8 here, -4..4 there). */
const O = 4
const W = ROOM.width / 2
const HT = ROOM.height
const H1 = FLOOR2
/** The front wall (z) and the right wall (x), just outside the room. */
const FZ = ROOM.depth + 0.15
const RX = ROOM.width + 0.15
/** The roof's base, its height and half width. */
const RB = HT + 0.28
const RH = 3.6
const RW = W + 0.6
/** Where the chimney stands, over the fireplace's corner. */
const CHIMNEY: readonly [number, number] = [1.1, 1.1]
/** Where the chimney's smoke starts (the roof's own space). */
export const SMOKE_FROM: readonly [number, number, number] = [
  CHIMNEY[0],
  RB + 3.7,
  CHIMNEY[1],
]
/** The sky's canvas is never larger than this on either side. */
const SKY_MAX = 1024

/** A pointed (gothic) window's outline, like the room's own windows. */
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

/**
 * The building seen from outside and the island it floats on (spec 3H §3.1,
 * §4.1), from the approved mockup: the island, its trees, path and lamp stay;
 * the shell (front and right walls, roof, turret, chimney) is only there during
 * the intro. The lamp is a mesh and a glow, not a point light (spec 3H §5.3).
 * Nothing here is picked.
 */
export function buildExterior(kit: Kit, textures: Textures): Exterior {
  const { scene, rand, pick, mat, canvasTexture } = kit
  const owned: Array<THREE.Material | THREE.Texture> = []
  const keep = <T extends THREE.Material | THREE.Texture>(item: T): T => {
    owned.push(item)
    return item
  }
  const put = (
    geometry: THREE.BufferGeometry,
    paint: THREE.Material | string,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    options: { cast?: boolean; receive?: boolean } = {}
  ) => kit.mesh(geometry, paint, x, y, z, { ...options, parent })
  const slab = (
    parent: THREE.Object3D,
    paint: THREE.Material | string,
    size: readonly [number, number, number],
    x: number,
    y: number,
    z: number
  ) => put(new THREE.BoxGeometry(...size), paint, parent, x, y, z)

  const island = new THREE.Group()
  island.name = "island"
  const shell = new THREE.Group()
  shell.name = "shell"
  const roof = new THREE.Group()
  roof.name = "roof"
  // The roof moves on its own (merged apart from the shell).
  roof.userData.animated = true
  shell.add(roof)
  scene.add(island, shell)

  // Every material of the shell fades with it (`setShell`).
  const faded = new Set<THREE.Material>()
  const fade = <T extends THREE.Material>(material: T): T => {
    material.transparent = true
    faded.add(material)
    return material
  }
  const plain = (
    color: string,
    extra: THREE.MeshStandardMaterialParameters = {}
  ) => fade(mat(color, { ...extra, transparent: true }))

  // ---------- the island: lawn, earth, trees, path, lamp (always shown) ----------
  const grass = keep(
    canvasTexture(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = "#4d7a3c"
        g.fillRect(0, 0, w, h)
        for (let i = 0; i < 2600; i++) {
          g.fillStyle = `hsl(${90 + rand() * 30},${35 + rand() * 20}%,${24 + rand() * 16}%)`
          g.fillRect(rand() * w, rand() * h, 2, 3 + rand() * 3)
        }
      },
      [4, 4]
    )
  )
  const dirt = keep(
    canvasTexture(
      256,
      256,
      (g, w, h) => {
        const gradient = g.createLinearGradient(0, 0, 0, h)
        gradient.addColorStop(0, "#5a3b24")
        gradient.addColorStop(1, "#2e1d12")
        g.fillStyle = gradient
        g.fillRect(0, 0, w, h)
        for (let y = 30; y < h; y += 40 + rand() * 20) {
          g.fillStyle = "rgba(0,0,0,.18)"
          g.fillRect(0, y, w, 3)
        }
        for (let i = 0; i < 40; i++) {
          g.fillStyle = `hsl(25,${6 + rand() * 8}%,${30 + rand() * 18}%)`
          g.beginPath()
          g.ellipse(
            rand() * w,
            rand() * h,
            6 + rand() * 10,
            4 + rand() * 6,
            0,
            0,
            7
          )
          g.fill()
        }
      },
      [3, 1]
    )
  )
  const ix0 = -W - 1.1 + O
  const ix1 = W + 2.6 + O
  const centre = (ix0 + ix1) / 2
  const size = ix1 - ix0
  const grassSide = mat("#3f6a30")
  const lawn = keep(
    new THREE.MeshStandardMaterial({ map: grass, roughness: 1 })
  )
  const earth = keep(
    new THREE.MeshStandardMaterial({ map: dirt, roughness: 1 })
  )
  put(
    new THREE.BoxGeometry(size, 0.3, size),
    grassSide,
    island,
    centre,
    -0.75,
    centre
  ).material = [grassSide, grassSide, lawn, grassSide, grassSide, grassSide]
  slab(island, earth, [size - 0.2, 1.3, size - 0.2], centre, -1.55, centre)

  const leaves = ["#3f7a3a", "#4f8c3f", "#2f6a34"].map((color) =>
    mat(color, { flatShading: true })
  )
  const tree = (x: number, z: number, s: number) => {
    put(
      new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 1.4 * s, 7),
      "#4a2e1c",
      island,
      x,
      -0.6 + 0.7 * s,
      z
    )
    for (const [dx, dy, dz, r] of [
      [0, 1.7, 0, 0.85],
      [0.35, 2.3, -0.1, 0.6],
      [-0.3, 2.2, 0.25, 0.55],
      [0, 2.75, 0, 0.42],
    ]) {
      put(
        new THREE.IcosahedronGeometry(r * s, 0),
        pick(leaves),
        island,
        x + dx * s,
        -0.6 + dy * s,
        z + dz * s
      )
    }
  }
  tree(W + 1.7 + O, -3.3 + O, 1)
  tree(-3.3 + O, W + 1.75 + O, 0.9)
  for (const [x, z, r] of [
    [W + 0.75, 2.9, 0.42],
    [W + 0.7, -1.2, 0.36],
    [2.9, W + 0.75, 0.4],
    [-2.1, W + 0.7, 0.34],
  ]) {
    put(
      new THREE.IcosahedronGeometry(r, 0),
      pick(leaves),
      island,
      x + O,
      -0.6 + r * 0.6,
      z + O
    )
  }
  for (const [dx, z] of [
    [0.05, W + 1.45],
    [-0.12, W + 1.9],
    [0.1, W + 2.35],
  ]) {
    put(
      new THREE.CylinderGeometry(0.34, 0.36, 0.06, 9),
      "#8d857c",
      island,
      -0.55 + dx + O,
      -0.58,
      z + O
    )
  }
  const lawnPetals = ["#ff7aa8", "#ffd34d", "#c38bff", "#ffffff"].map((color) =>
    mat(color)
  )
  for (let i = 0; i < 70; i++) {
    const side = rand() < 0.5
    const a = 0.55 + rand() * 1.6
    const b = rand() * (2 * W + 1.6)
    const [x, z] = side ? [W + a + O, b] : [b, W + a + O]
    if (Math.abs(x - O + 0.55) < 0.6 && z > W + O) continue // keep the path clear
    put(
      new THREE.IcosahedronGeometry(0.06, 0),
      pick(lawnPetals),
      island,
      x,
      -0.56,
      z,
      { cast: false, receive: false }
    )
  }
  // The lamppost by the path: a lantern that glows with the mood, and a glow
  // sprite (no point light: the room needs the budget, spec 3H §5.3).
  const lampAt = [-1.75 + O, W + 1.35 + O] as const
  put(
    new THREE.CylinderGeometry(0.04, 0.06, 1.7, 8),
    mat("#1f1a18", { metalness: 0.5 }),
    island,
    lampAt[0],
    0.25,
    lampAt[1]
  )
  const lantern = keep(
    new THREE.MeshStandardMaterial({
      color: "#2a2320",
      metalness: 0.5,
      emissive: "#ffb060",
      emissiveIntensity: 0,
    })
  )
  slab(island, lantern, [0.22, 0.28, 0.22], lampAt[0], 1.2, lampAt[1])
  const glowSprite = (
    paint: THREE.SpriteMaterial,
    name: string,
    parent: THREE.Object3D,
    glowSize: number,
    x: number,
    y: number,
    z: number
  ) => {
    const sprite = new THREE.Sprite(paint)
    sprite.name = name
    sprite.scale.setScalar(glowSize)
    sprite.position.set(x, y, z)
    sprite.raycast = () => {}
    parent.add(sprite)
    return sprite
  }
  const glowPaint = (color: string) =>
    keep(
      new THREE.SpriteMaterial({
        map: textures.glow,
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0,
      })
    )
  const lampPaint = glowPaint("#ffc070")
  glowSprite(lampPaint, "lamp-glow", island, 1.1, lampAt[0], 1.2, lampAt[1])

  // ---------- the shell: front and right walls, roof, turret ----------
  const sandstone = keep(
    canvasTexture(512, 512, (g, w, h) => {
      g.fillStyle = "#5b4d42"
      g.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 42) {
        for (let x = (y / 42) % 2 ? -32 : 0; x < w; x += 64) {
          g.fillStyle = `hsl(${26 + rand() * 14},${16 + rand() * 12}%,${50 + rand() * 16}%)`
          g.beginPath()
          g.roundRect(x + 3, y + 3, 56 + rand() * 4, 36, 8)
          g.fill()
          g.fillStyle = "rgba(255,255,255,.12)"
          g.fillRect(x + 6, y + 5, 50, 3)
        }
      }
    })
  )
  const stone = (x: number, y: number) =>
    fade(
      keep(
        new THREE.MeshStandardMaterial({
          map: keep(repeated(sandstone, x, y)),
          roughness: 0.95,
        })
      )
    )
  const wall = stone(5, 5)
  const gableStone = stone(0.58, 0.6)
  const towerStone = stone(3, 5)
  const trim = plain("#7d6a5a")
  const pillar = fade(
    keep(
      new THREE.MeshStandardMaterial({
        map: keep(repeated(textures.stones, 0.6, 4)),
        roughness: 0.95,
      })
    )
  )
  const dark = plain("#2a2320", { metalness: 0.4 })
  const brass = plain("#b08a4a", { metalness: 0.7, roughness: 0.35 })
  const slate = fade(
    keep(
      new THREE.MeshStandardMaterial({
        roughness: 0.8,
        map: keep(
          canvasTexture(
            512,
            512,
            (g, w, h) => {
              g.fillStyle = "#1e2028"
              g.fillRect(0, 0, w, h)
              for (let y = 0; y < h; y += 32) {
                for (let x = (y / 32) % 2 ? -24 : 0; x < w; x += 48) {
                  g.fillStyle = `hsl(${196 + rand() * 18},${26 + rand() * 14}%,${26 + rand() * 14}%)`
                  g.beginPath()
                  g.roundRect(x + 2, y + 2, 44, 30, [0, 0, 14, 14])
                  g.fill()
                }
              }
            },
            [3, 3]
          )
        ),
      })
    )
  )
  const glassCanvas = document.createElement("canvas")
  glassCanvas.width = 128
  glassCanvas.height = 384
  const glassTexture = keep(new THREE.CanvasTexture(glassCanvas))
  glassTexture.colorSpace = THREE.SRGBColorSpace
  const glass = fade(
    keep(new THREE.MeshBasicMaterial({ map: glassTexture, toneMapped: false }))
  )
  const windowPaints = new Map<string, THREE.SpriteMaterial>()
  const windowGlow = (
    color: string,
    parent: THREE.Object3D,
    glowSize: number,
    x: number,
    y: number,
    z: number
  ) => {
    let paint = windowPaints.get(color)
    if (!paint) {
      paint = glowPaint(color)
      windowPaints.set(color, paint)
    }
    return glowSprite(paint, "window-glow", parent, glowSize, x, y, z)
  }
  const glassOf = (geometry: THREE.BufferGeometry, parent: THREE.Object3D) =>
    put(geometry, glass, parent, 0, 0, 0, { cast: false, receive: false })

  function gothicWindow(
    x: number,
    y: number,
    z: number,
    turn: number,
    w: number,
    hs: number,
    hp: number
  ) {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    g.rotation.y = turn
    shell.add(g)
    const shape = gothic(w, hs, hp)
    const geometry = new THREE.ShapeGeometry(shape, 12)
    const uv = geometry.attributes.uv
    const position = geometry.attributes.position
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (position.getX(i) + w / 2) / w, position.getY(i) / (hs + hp))
    }
    glassOf(geometry, g)
    const outline = new THREE.CatmullRomCurve3(
      shape.getPoints(30).map((p) => new THREE.Vector3(p.x, p.y, 0.04)),
      true
    )
    put(new THREE.TubeGeometry(outline, 70, 0.08, 6, true), trim, g, 0, 0, 0)
    slab(g, trim, [0.06, hs + hp - 0.1, 0.06], 0, (hs + hp) / 2, 0.04)
    slab(g, trim, [w + 0.35, 0.12, 0.3], 0, -0.05, 0.1)
    windowGlow("#ffb45a", g, w * 2.4, 0, hs * 0.55, 0.35)
  }

  // Walls, plinth, bands, corner pillar.
  slab(shell, wall, [2 * W + 0.6, HT, 0.3], O, HT / 2, FZ)
  slab(shell, wall, [0.3, HT, 2 * W + 0.6], RX, HT / 2, O)
  slab(shell, trim, [2 * W + 1, 0.6, 0.5], O, -0.3, FZ + 0.1)
  slab(shell, trim, [0.5, 0.6, 2 * W + 1], RX + 0.1, -0.3, O)
  for (const [y, h] of [
    [H1, 0.18],
    [HT + 0.1, 0.35],
  ]) {
    slab(shell, trim, [2 * W + 1, h, 0.5], O, y, FZ + 0.1)
    slab(shell, trim, [0.5, h, 2 * W + 1], RX + 0.1, y, O)
  }
  slab(shell, pillar, [0.75, HT + 0.4, 0.75], RX, (HT + 0.4) / 2, FZ)
  // Buttresses between the windows.
  for (const x of [-1.75, 0.55, 2.95].map((m) => m + O)) {
    slab(shell, wall, [0.38, H1, 0.5], x, H1 / 2, FZ + 0.38)
    slab(shell, wall, [0.3, HT - H1, 0.3], x, H1 + (HT - H1) / 2, FZ + 0.28)
  }
  for (const z of [-3.25, -1.0, 0.45].map((m) => m + O)) {
    slab(shell, wall, [0.5, H1, 0.38], RX + 0.38, H1 / 2, z)
    slab(shell, wall, [0.3, HT - H1, 0.3], RX + 0.28, H1 + (HT - H1) / 2, z)
  }
  // Windows: the front wall (z+) and the right wall (x+).
  for (const x of [-2.75, 1.75])
    gothicWindow(x + O, 0.85, FZ + 0.16, 0, 1.1, 1.9, 0.6)
  for (const x of [-2.75, -0.6, 1.75]) {
    gothicWindow(x + O, H1 + 0.75, FZ + 0.16, 0, 1.0, 1.9, 0.6)
  }
  for (const z of [-2.1, 2.5]) {
    gothicWindow(RX + 0.16, 0.85, z + O, PI / 2, 1.1, 1.9, 0.6)
  }
  for (const z of [-2.1, 1.45, 2.95]) {
    gothicWindow(RX + 0.16, H1 + 0.75, z + O, PI / 2, 0.9, 1.9, 0.6)
  }

  // The arched door, with steps and two lanterns.
  {
    const doorX = -0.6 + O
    const g = new THREE.Group()
    g.position.set(doorX, 0, FZ + 0.16)
    shell.add(g)
    const shape = gothic(1.3, 1.75, 0.6)
    put(new THREE.ShapeGeometry(shape, 12), plain("#4a2a18"), g, 0, 0, 0)
    const planks = plain("#2e1a0e")
    for (const x of [-0.33, 0, 0.33])
      slab(g, planks, [0.04, 2.15, 0.03], x, 1.07, 0.02)
    for (const y of [0.5, 1.5]) slab(g, dark, [1.1, 0.08, 0.04], 0, y, 0.04)
    put(new THREE.TorusGeometry(0.09, 0.02, 6, 16), brass, g, 0.38, 1.0, 0.06)
    const outline = new THREE.CatmullRomCurve3(
      shape.getPoints(30).map((p) => new THREE.Vector3(p.x, p.y, 0.05)),
      true
    )
    put(new THREE.TubeGeometry(outline, 70, 0.12, 6, true), trim, g, 0, 0, 0)
    for (const x of [-1.0, 1.0]) {
      slab(g, dark, [0.18, 0.26, 0.18], x, 2.0, 0.2)
      windowGlow("#ffc070", g, 0.75, x, 2.0, 0.3)
    }
    slab(shell, trim, [1.9, 0.2, 0.45], doorX, -0.1, FZ + 0.5)
    slab(shell, trim, [2.2, 0.2, 0.45], doorX, -0.3, FZ + 0.85)
  }

  // The roof: two slate slopes, a stone gable with a round window, the ridge, the chimney.
  {
    const length = Math.hypot(RW, RH) + 0.15
    const angle = Math.atan2(RH, RW)
    for (const s of [-1, 1]) {
      const slope = slab(
        roof,
        slate,
        [length, 0.22, 2 * W + 1.4],
        O + (s * RW) / 2,
        RB + RH / 2,
        O
      )
      slope.rotation.z = -s * angle
    }
    const outline = new THREE.Shape()
    outline.moveTo(-RW + 0.3, 0)
    outline.lineTo(RW - 0.3, 0)
    outline.lineTo(0, RH - 0.25)
    outline.closePath()
    put(new THREE.ShapeGeometry(outline), gableStone, roof, O, RB, FZ + 0.1)
    glassOf(new THREE.CircleGeometry(0.62, 36), roof).position.set(
      O,
      RB + 1.25,
      FZ + 0.12
    )
    put(
      new THREE.TorusGeometry(0.66, 0.09, 8, 36),
      trim,
      roof,
      O,
      RB + 1.25,
      FZ + 0.14
    )
    windowGlow("#ffb45a", roof, 1.8, O, RB + 1.25, FZ + 0.4)
    slab(roof, dark, [0.22, 0.22, 2 * W + 1.5], O, RB + RH + 0.05, O)
    put(
      new THREE.ConeGeometry(0.12, 0.9, 6),
      brass,
      roof,
      O,
      RB + RH + 0.5,
      W + 0.6 + O
    )
    slab(roof, towerStone, [0.9, 3.4, 0.9], CHIMNEY[0], RB + 1.7, CHIMNEY[1])
    slab(roof, trim, [1.15, 0.22, 1.15], CHIMNEY[0], RB + 3.45, CHIMNEY[1])
  }
  // The pennant on the front gable (it waves: kept apart from the merge).
  {
    const pennant = new THREE.Group()
    pennant.name = "pennant"
    pennant.userData.animated = true
    pennant.position.set(O, RB + RH + 0.9, W + 0.6 + O)
    roof.add(pennant)
    put(
      new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6),
      dark,
      pennant,
      0,
      0.2,
      0
    )
    const flag = new THREE.Shape()
    flag.moveTo(0, 0)
    flag.lineTo(1.1, -0.18)
    flag.lineTo(0, -0.42)
    flag.closePath()
    put(
      new THREE.ShapeGeometry(flag),
      plain("#9b2335", { side: THREE.DoubleSide }),
      pennant,
      0,
      0.82,
      0
    )
  }
  // The chimney's smoke: sprites that the ambient motion lifts (their opacity follows the shell too).
  {
    const smokeTexture = keep(
      canvasTexture(64, 64, (g) => {
        const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32)
        gradient.addColorStop(0, "rgba(220,220,225,.8)")
        gradient.addColorStop(1, "rgba(220,220,225,0)")
        g.fillStyle = gradient
        g.fillRect(0, 0, 64, 64)
      })
    )
    const smoke = new THREE.Group()
    smoke.name = "smoke"
    roof.add(smoke)
    for (let i = 0; i < 7; i++) {
      const puff = new THREE.Sprite(
        keep(
          new THREE.SpriteMaterial({
            map: smokeTexture,
            depthWrite: false,
            transparent: true,
          })
        )
      )
      puff.userData.ph = i / 7
      puff.raycast = () => {}
      smoke.add(puff)
    }
  }
  // The turret at the front-left corner (the observatory's tower), with a star finial.
  {
    const tx = -W - 0.15 + O
    const tz = W + 0.15 + O
    const th = HT + 1.6
    put(
      new THREE.CylinderGeometry(1.05, 1.12, th, 20),
      towerStone,
      shell,
      tx,
      th / 2,
      tz
    )
    for (const y of [H1, th]) {
      const ring = put(
        new THREE.TorusGeometry(1.12, 0.1, 6, 24),
        trim,
        shell,
        tx,
        y,
        tz
      )
      ring.rotation.x = PI / 2
    }
    for (const y of [1.6, 5.6, 8.2]) {
      const a = PI / 4
      const slit = glassOf(new THREE.BoxGeometry(0.22, 0.95, 0.06), shell)
      slit.position.set(tx + Math.sin(a) * 1.09, y, tz + Math.cos(a) * 1.09)
      slit.rotation.y = a
      windowGlow(
        "#ffb45a",
        shell,
        0.9,
        tx + Math.sin(a) * 1.3,
        y,
        tz + Math.cos(a) * 1.3
      )
    }
    put(new THREE.ConeGeometry(1.4, 3.3, 20), slate, roof, tx, th + 1.65, tz)
    put(new THREE.OctahedronGeometry(0.2), brass, roof, tx, th + 3.55, tz)
    windowGlow("#ffe7a0", roof, 0.9, tx, th + 3.55, tz)
  }

  // Ivy and flower boxes on the walls.
  const ivy = keep(
    canvasTexture(256, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      for (let v = 0; v < 5; v++) {
        let x = w * (0.15 + rand() * 0.7)
        let y = h
        const top = h * (0.05 + rand() * 0.25)
        while (y > top) {
          const nx = x + (rand() - 0.5) * 40
          const ny = y - 14 - rand() * 10
          g.strokeStyle = "#3d2a18"
          g.lineWidth = 2
          g.beginPath()
          g.moveTo(x, y)
          g.lineTo(nx, ny)
          g.stroke()
          for (let k = 0; k < 3; k++) {
            g.fillStyle = `hsl(${95 + rand() * 35},${40 + rand() * 20}%,${26 + rand() * 18}%)`
            g.beginPath()
            g.ellipse(
              nx + (rand() - 0.5) * 34,
              ny + (rand() - 0.5) * 20,
              9,
              6,
              rand() * 3,
              0,
              7
            )
            g.fill()
          }
          x = nx
          y = ny
        }
      }
    })
  )
  const ivyPaint = fade(
    keep(
      new THREE.MeshStandardMaterial({
        map: ivy,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.9,
      })
    )
  )
  const strand = (x: number, z: number, turn: number, w: number, h: number) => {
    const plane = put(
      new THREE.PlaneGeometry(w, h),
      ivyPaint,
      shell,
      x,
      h / 2 - 0.05,
      z,
      {
        cast: false,
      }
    )
    plane.rotation.y = turn
  }
  strand(3.45 + O, FZ + 0.18, 0, 1.3, 6.2)
  strand(-2.15 + O, FZ + 0.18, 0, 1.9, 3.6)
  strand(RX + 0.18, 3.5 + O, PI / 2, 1.5, 7.6)
  strand(RX + 0.18, -3.7 + O, PI / 2, 1.2, 5)
  const petals = ["#ff7aa8", "#ffd34d", "#c38bff", "#ffffff", "#ff9a4d"].map(
    (c) => plain(c)
  )
  const flowerBox = (x: number, z: number, turn: number) => {
    const g = new THREE.Group()
    g.position.set(x, 0.66, z)
    g.rotation.y = turn
    shell.add(g)
    slab(g, plain("#5a3520"), [1.25, 0.24, 0.3], 0, 0, 0)
    for (let i = 0; i < 11; i++) {
      put(
        new THREE.IcosahedronGeometry(0.1, 0),
        plain("#3f7a3a"),
        g,
        -0.52 + i * 0.105,
        0.17,
        (rand() - 0.5) * 0.12
      )
      put(
        new THREE.IcosahedronGeometry(0.065, 0),
        pick(petals),
        g,
        -0.52 + i * 0.105 + 0.03,
        0.27 + rand() * 0.06,
        (rand() - 0.5) * 0.14
      )
    }
  }
  for (const x of [-2.75, 1.75]) flowerBox(x + O, FZ + 0.4, 0)
  for (const z of [-2.1, 2.5]) flowerBox(RX + 0.4, z + O, PI / 2)

  mergeStatic(island)
  mergeStatic(roof)
  mergeStatic(shell)
  shell.visible = false
  shell.userData.opacity = 0

  // ---------- the look: sky, glass, lamp and the glows ----------
  const bgCanvas = document.createElement("canvas")
  bgCanvas.width = 512
  bgCanvas.height = 1024
  const background = new THREE.CanvasTexture(bgCanvas)
  background.colorSpace = THREE.SRGBColorSpace
  let look: Outside | null = null
  let painted: { sky: string; glass: string } = { sky: "", glass: "" }
  let shellOpacity = 0
  let glow = 0

  function lightGlows() {
    for (const paint of windowPaints.values())
      paint.opacity = glow * shellOpacity
    lampPaint.opacity = glow
    lantern.emissiveIntensity = 1.2 * glow
  }

  return {
    island,
    shell,
    roof,
    background,
    setShell(opacity, lift) {
      shellOpacity = opacity
      shell.visible = opacity > 0.001
      shell.userData.opacity = opacity
      for (const material of faded) material.opacity = opacity
      roof.position.y = ROOF_LIFT * lift
      lightGlows()
    },
    setLook(outside) {
      look = outside
      glow = outside.glow
      lightGlows()
      // A repaint is a canvas drawn and sent to the card: only when a colour moved a step.
      const sky = [
        ...outside.bgSky.map(coarse),
        ...outside.bgOrb.slice(0, 3).map((n) => Math.round(Number(n) * 50)),
        outside.bgOrb[3],
        outside.stars > 0.5,
      ].join()
      if (sky !== painted.sky) {
        painted = { ...painted, sky }
        paintSky(bgCanvas, outside)
        background.needsUpdate = true
      }
      const glassKey = [
        ...outside.glass.map(coarse),
        outside.glow < 0.05,
      ].join()
      if (glassKey !== painted.glass) {
        painted = { ...painted, glass: glassKey }
        paintGlass(glassCanvas, outside)
        glassTexture.needsUpdate = true
      }
    },
    resizeBackground(aspect) {
      // Never beyond 1024 px: a tall phone gets a narrower picture, not a longer one.
      const width = Math.min(512, Math.round(SKY_MAX * aspect))
      const height = Math.min(SKY_MAX, Math.round(width / aspect))
      if (width === bgCanvas.width && height === bgCanvas.height) return
      bgCanvas.width = width
      bgCanvas.height = height
      // A texture of another size is a new one for the card.
      background.dispose()
      if (look) {
        paintSky(bgCanvas, look)
        background.needsUpdate = true
      }
    },
    dispose() {
      for (const root of [island, shell]) {
        root.traverse((object) => {
          if (object instanceof THREE.Mesh) object.geometry.dispose()
        })
        root.removeFromParent()
      }
      for (const item of owned) item.dispose()
      for (const material of faded) material.dispose()
      background.dispose()
    },
  }
}
