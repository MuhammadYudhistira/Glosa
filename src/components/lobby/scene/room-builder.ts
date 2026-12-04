import * as THREE from "three"
import type { Kit, MeshOptions } from "./kit"
import { type Textures, repeated } from "./textures"

/** The book spines and covers of the study. */
export const BOOK_COLORS = [
  "#7a2e2e",
  "#2f5d50",
  "#a8742f",
  "#3b4f7a",
  "#6b4a7a",
  "#8c8a6a",
  "#9c4f2f",
  "#c9a35a",
  "#2d4a3e",
  "#5a2a3a",
  "#b8a27a",
]

/** A warm, additive glow sprite that remembers its size (`userData.base`). */
export type Glow = THREE.Sprite

/**
 * The little helpers the parts of the study share (room-shell.ts,
 * room-furniture.ts and room.ts): shapes, shared materials from the kit, and
 * the materials and textures the room makes itself, which it frees.
 */
export type Builder = {
  kit: Kit
  textures: Textures
  root: THREE.Group
  /** Made by the room, not shared through the kit: freed with the room. */
  owned: Array<THREE.Material | THREE.Texture>
  wood: THREE.MeshStandardMaterial
  woodLight: THREE.MeshStandardMaterial
  brass: THREE.MeshStandardMaterial
  brassDark: THREE.MeshStandardMaterial
  box: (w: number, h: number, d: number) => THREE.BoxGeometry
  /** A mesh centred on (x, y, z) in `parent`. */
  put: (
    geometry: THREE.BufferGeometry,
    paint: THREE.Material | string,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    options?: MeshOptions
  ) => THREE.Mesh
  /** A box centred on (x, y, z) in `parent`. */
  slab: (
    parent: THREE.Object3D,
    paint: THREE.Material | string,
    size: readonly [number, number, number],
    x: number,
    y: number,
    z: number
  ) => THREE.Mesh
  group: (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    turn?: number
  ) => THREE.Group
  /** A material that the room frees with itself. */
  keep: <T extends THREE.Material | THREE.Texture>(item: T) => T
  /** A textured surface: its own material, with the texture repeated as asked. */
  surface: (
    map: THREE.Texture,
    repeat: readonly [number, number],
    extra?: THREE.MeshStandardMaterialParameters
  ) => THREE.MeshStandardMaterial
  /** One material for a kind of glow: its opacity follows the mood or the signal. */
  glowPaint: (color: string) => THREE.SpriteMaterial
  glow: (
    paint: THREE.SpriteMaterial,
    size: number,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number
  ) => Glow
  /** A candle with its flame's glow on top. */
  candle: (
    paint: THREE.SpriteMaterial,
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    height?: number
  ) => Glow
}

export function createBuilder(
  kit: Kit,
  textures: Textures,
  root: THREE.Group
): Builder {
  const owned: Builder["owned"] = []
  const keep = <T extends THREE.Material | THREE.Texture>(item: T): T => {
    owned.push(item)
    return item
  }
  const put: Builder["put"] = (geometry, paint, parent, x, y, z, options) =>
    kit.mesh(geometry, paint, x, y, z, { ...options, parent })
  const box = (w: number, h: number, d: number) =>
    new THREE.BoxGeometry(w, h, d)
  const glow: Builder["glow"] = (paint, size, parent, x, y, z) => {
    const sprite = new THREE.Sprite(paint)
    sprite.scale.setScalar(size)
    sprite.userData.base = size
    sprite.position.set(x, y, z)
    sprite.raycast = () => {}
    parent.add(sprite)
    return sprite
  }
  return {
    kit,
    textures,
    root,
    owned,
    wood: kit.mat("#3a2316"),
    woodLight: kit.mat("#5e3a24"),
    brass: kit.mat("#b08a4a", { metalness: 0.7, roughness: 0.35 }),
    brassDark: kit.mat("#6e5634", { metalness: 0.6, roughness: 0.45 }),
    box,
    put,
    slab: (parent, paint, size, x, y, z) =>
      put(box(...size), paint, parent, x, y, z),
    group: (parent, x, y, z, turn = 0) => {
      const group = new THREE.Group()
      group.position.set(x, y, z)
      group.rotation.y = turn
      parent.add(group)
      return group
    },
    keep,
    surface: (map, repeat, extra) => {
      const texture = keep(repeated(map, repeat[0], repeat[1]))
      return keep(
        new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.9,
          ...extra,
        })
      )
    },
    glowPaint: (color) =>
      keep(
        new THREE.SpriteMaterial({
          map: textures.glow,
          color,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      ),
    glow,
    candle: (paint, parent, x, y, z, height = 0.22) => {
      put(
        new THREE.CylinderGeometry(0.035, 0.035, height, 10),
        "#efe4cc",
        parent,
        x,
        y + height / 2,
        z
      )
      return glow(paint, 0.32, parent, x, y + height + 0.05, z)
    },
  }
}

/** A hanging leaf strand's matrices, from the mockup's ivy: a wavy line of leaves. */
export function strandMatrices(
  rand: () => number,
  x0: number,
  y0: number,
  z0: number,
  length: number
): Array<THREE.Matrix4> {
  const matrices: Array<THREE.Matrix4> = []
  const euler = new THREE.Euler()
  for (let y = 0; y < length; y += 0.07) {
    matrices.push(
      new THREE.Matrix4().compose(
        new THREE.Vector3(
          x0 + Math.sin(y * 4) * 0.06,
          y0 - y,
          z0 + rand() * 0.06
        ),
        new THREE.Quaternion().setFromEuler(
          euler.set(rand() * 6, rand() * 6, rand() * 6)
        ),
        new THREE.Vector3(1, 1, 1)
      )
    )
  }
  return matrices
}
