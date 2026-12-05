import * as THREE from "three"
import type { Kit } from "./kit"
import { ROOM, WINDOWS } from "./layout"
import type { Quality } from "./quality"
import type { Textures } from "./textures"

export type WindowLook = {
  color: string
  window: number
  beam: readonly [number, number, number]
  beamColor: string
  beamStrength: number
}

export type WindowLights = {
  /** The one window point light (not at rendah), and the beams. */
  setLook: (look: WindowLook) => void
  setTier: (quality: Quality) => void
  /** The light stays out while the building is seen from outside (spec 3H ง4.1: the budget of four). */
  hold: (held: boolean) => void
  dispose: () => void
}

/** The one light stands for both windows' lights (10 and 8 before). */
const WINDOW_GAIN = 1.2

/** The two triangles of one face, from corner to corner. */
const QUAD_UV = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]

/**
 * The light that comes in through the glass (mockup: `light beams`, `winLight`
 * and `roseLight`, merged into one for the light budget): a beam from each tall window to the floor or the far wall,
 * and one point light between the tall windows and the rose window. The beams are
 * only additive meshes, so they stay at every quality; the point lights are
 * for "tinggi".
 */
export function buildWindowLights(kit: Kit, textures: Textures): WindowLights {
  const { scene } = kit
  const material = new THREE.MeshBasicMaterial({
    map: textures.fade,
    color: "#fff0c8",
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
  const beams = WINDOWS.zs.map((z) => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(new Float32Array(24 * 3), 3)
    )
    geometry.setAttribute(
      "uv",
      new THREE.Float32BufferAttribute(
        Array.from({ length: 4 }, () => QUAD_UV).flat(),
        2
      )
    )
    const beam = new THREE.Mesh(geometry, material)
    beam.raycast = () => {}
    beam.frustumCulled = false
    scene.add(beam)
    return { z, beam, geometry }
  })

  // One light for the windows and the rose window both (spec 3H ยง5.3: at most
  // four point lights), between them on the left wall.
  const windowLight = new THREE.PointLight("#cfe0ff", 6, 0, 2)
  windowLight.position.set(1.3, 4.2, 4.6)
  scene.add(windowLight)
  let tier: Quality = "tinggi"
  let held = false
  const refresh = () => {
    windowLight.visible = tier !== "rendah" && !held
  }

  return {
    setLook(look) {
      const dir = new THREE.Vector3(...look.beam).normalize()
      material.color.set(look.beamColor).multiplyScalar(look.beamStrength)
      for (const { z, beam, geometry } of beams) {
        beam.visible = look.beamStrength > 0
        fillBeam(geometry, z, dir)
      }
      windowLight.color.set(look.color)
      windowLight.intensity = look.window * WINDOW_GAIN
    },
    setTier(quality) {
      tier = quality
      refresh()
    },
    hold(next) {
      held = next
      refresh()
    },
    dispose() {
      for (const { beam, geometry } of beams) {
        beam.removeFromParent()
        geometry.dispose()
      }
      material.dispose()
      windowLight.removeFromParent()
      windowLight.dispose()
    },
  }
}

/** The four faces of the shaft a window pours along `dir`, until it meets the floor or the far wall. */
function fillBeam(
  geometry: THREE.BufferGeometry,
  z: number,
  dir: THREE.Vector3
) {
  const { width, sill, straight } = WINDOWS
  const x = 0.02
  const a = new THREE.Vector3(x, sill, z - width / 2)
  const b = new THREE.Vector3(x, sill, z + width / 2)
  const c = new THREE.Vector3(x, sill + straight, z + width / 2)
  const d = new THREE.Vector3(x, sill + straight, z - width / 2)
  const project = (p: THREE.Vector3) => {
    const t = Math.min(p.y / -dir.y, (ROOM.width + 0.2 - p.x) / dir.x)
    return p.clone().addScaledVector(dir, t)
  }
  const [a2, b2, c2, d2] = [a, b, c, d].map(project)
  const quads = [
    [d, c, c2, d2],
    [a, d, d2, a2],
    [b, c, c2, b2],
    [a, b, b2, a2],
  ]
  const position = geometry.getAttribute("position")
  let n = 0
  for (const [p, q, q2, p2] of quads) {
    for (const v of [p, q, q2, p, q2, p2]) position.setXYZ(n++, v.x, v.y, v.z)
  }
  position.needsUpdate = true
  geometry.computeBoundingSphere()
}
