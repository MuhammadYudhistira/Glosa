import * as THREE from "three"
import { type Kit, mergeStatic } from "./kit"
import { GALLERY, FLOOR2, RAK, STAR_MAP } from "./layout"
import { createBuilder } from "./room-builder"
import {
  buildArmchair,
  buildChandelier,
  buildDecor,
  buildDesk,
  buildDust,
} from "./room-decor"
import {
  buildBalcony,
  buildBookcase,
  buildGallery,
  buildObservatory,
  buildStarFrame,
} from "./room-furniture"
import { buildFireplace, buildShell, buildWindows } from "./room-shell"
import type { Textures } from "./textures"

export type Room = {
  root: THREE.Group
  /** Lit by the fire signal: the flames (scaled), glows and the fire's point light. */
  fire: {
    flames: Array<THREE.Object3D>
    glows: Array<THREE.Sprite>
    light: THREE.PointLight
  }
  /** Lit by the desk signal: candles' glows and the desk's light. */
  desk: { glows: Array<THREE.Sprite>; light: THREE.PointLight }
  /** Follow the mood: chandelier and other candles. */
  candles: { glows: Array<THREE.Sprite>; light: THREE.PointLight }
  /**
   * Where Task 9 puts the data parts, all in the room's own space, empty:
   * `rakBooks` at the bookcase's left-front-centre (RAK.x0, 0, RAK.depth / 2),
   * `galleryBooks` likewise on the gallery, `galleryCovers` at the origin,
   * `starMap` on the chimney breast, 0.05 in front of the map's face and
   * turned to face the room (x, y across the map from its centre, z out of
   * it), and `pile` in front of the bookcase's foot.
   */
  anchors: {
    rakBooks: THREE.Group
    galleryBooks: THREE.Group
    galleryCovers: THREE.Group
    starMap: THREE.Group
    pile: THREE.Group
  }
  dust: THREE.Points
  dispose: () => void
}

/** In front of the bookcase's foot (spec 3H §3.6): where the book pile stands. */
const PILE_AT = [2.3, 0, 0.85] as const

/**
 * The study from inside (spec 3H §3.2): floor, walls, windows, fireplace,
 * bookcase (without books), balcony and stairs, gallery, observatory, armchair,
 * desk and decor, ported from the approved mockup. Three point lights: the
 * fire, the desk and the chandelier. The static meshes are merged per material
 * at the end. Nothing here is picked (`PICK_VOLUMES` does that).
 */
export function buildRoom(kit: Kit, textures: Textures): Room {
  const root = new THREE.Group()
  kit.scene.add(root)
  const b = createBuilder(kit, textures, root)
  const firePaint = b.glowPaint("#ff8a3c")
  const deskPaint = b.glowPaint("#ffb24a")
  const candlePaint = b.glowPaint("#ffb24a")

  const { stone } = buildShell(b)
  buildWindows(b)
  const fireplace = buildFireplace(b, stone, firePaint, candlePaint)
  buildBookcase(b)
  buildBalcony(b)
  const galleryGlows = buildGallery(b, candlePaint)
  buildStarFrame(b)
  const observatoryGlows = buildObservatory(b, candlePaint)
  buildArmchair(b)
  const desk = buildDesk(b, deskPaint)
  const chandelier = buildChandelier(b, candlePaint)
  buildDecor(b)
  const dust = buildDust(b)

  const anchor = (x: number, y: number, z: number, turn = 0) => {
    const group = b.group(root, x, y, z, turn)
    group.userData.animated = true
    return group
  }
  const forward = 0.05
  const anchors = {
    rakBooks: anchor(RAK.x0, 0, RAK.depth / 2),
    galleryBooks: anchor(GALLERY.x0, FLOOR2, GALLERY.depth / 2),
    galleryCovers: anchor(0, 0, 0),
    starMap: anchor(
      STAR_MAP.at[0] + Math.sin(STAR_MAP.turn) * forward,
      STAR_MAP.at[1],
      STAR_MAP.at[2] + Math.cos(STAR_MAP.turn) * forward,
      STAR_MAP.turn
    ),
    pile: anchor(...PILE_AT),
  }

  mergeStatic(root)

  return {
    root,
    fire: {
      flames: fireplace.flames,
      glows: [fireplace.glow],
      light: fireplace.light,
    },
    desk,
    candles: {
      glows: [
        ...chandelier.glows,
        ...fireplace.candleGlows,
        ...galleryGlows,
        ...observatoryGlows,
      ],
      light: chandelier.light,
    },
    anchors,
    dust,
    dispose() {
      root.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
        }
        if (object instanceof THREE.Light) object.dispose()
      })
      for (const item of b.owned) item.dispose()
      root.removeFromParent()
    },
  }
}
