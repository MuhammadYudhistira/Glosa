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
  /** The window's and the rose window's point lights (tinggi only), and the beams. */
  setLook: (look: WindowLook) => void
  setTier: (quality: Quality) => void
  dispose: () => void
}

/** The two triangles of one face, from corner to corner. */
const QUAD_UV = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]

/** The rose window's light is this much of the windows'. */
const ROSE_SHARE = 0.8

/**
 * The light that comes in through the glass (mockup: `light beams`, `winLight`
 * and `roseLight`): a beam from each tall window to the floor or the far wall,
 * and a point light for the windows and one for the rose window. The beams are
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

  const windowLight = new THREE.PointLight("#cfe0ff", 6, 0, 2)
  windowLight.position.set(1.2, 2.2, 4.6)
  const roseLight = new THREE.PointLight("#cfe0ff", 6, 0, 2)
  roseLight.position.set(1.4, 6.3, 4.55)
  scene.add(windowLight, roseLight)

  return {
    setLook(look) {
      const dir = new THREE.Vector3(...look.beam).normalize()
      material.color.set(look.beamColor).multiplyScalar(look.beamStrength)
      for (const { z, beam, geometry } of beams) {
        beam.visible = look.beamStrength > 0
        fillBeam(geometry, z, dir)
      }
      windowLight.color.set(look.color)
      windowLight.intensity = look.window
      roseLight.color.set(look.color)
      roseLight.intensity = look.window * ROSE_SHARE
    },
    setTier(quality) {
      windowLight.visible = quality !== "rendah"
      roseLight.visible = quality !== "rendah"
    },
    dispose() {
      for (const { beam, geometry } of beams) {
        beam.removeFromParent()
        geometry.dispose()
      }
      material.dispose()
      windowLight.removeFromParent()
      roseLight.removeFromParent()
      windowLight.dispose()
      roseLight.dispose()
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
