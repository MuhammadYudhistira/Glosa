import * as THREE from "three"
import type { LightRig } from "./daylight"
import { SMOKE_FROM } from "./exterior"
import { type Kit, mergeStatic } from "./kit"
import { ROOM } from "./layout"

export type Atmosphere = {
  /** True when anything here moves (tinggi, normal, not paused). */
  setOn: (on: boolean) => void
  setLook: (outside: LightRig["outside"], fireflies: number) => void
  /** Moves clouds, birds, fireflies, dust, smoke, pennant; t in seconds. */
  update: (t: number, dt: number) => void
  dispose: () => void
}

/** The mockup's numbers plus this on x and z are the app's. */
const O = 4
const W = ROOM.width / 2

/** The dust rises through this range, as in the mockup (it wraps from the top to the bottom). */
const DUST_FLOOR = 0.3
const DUST_SPAN = 7.1

/**
 * The slow motion around the study (spec 3H §5.4), ported from the mockup's
 * loop: clouds drift, birds circle the turret, fireflies hover over the lawn,
 * dust and smoke rise, the pennant waves. Every position is a function of
 * the time `t`, so "off" is simply `t = 0` and nothing is left half way.
 * The birds live in the shell (seen only in the intro); the smoke and the
 * pennant are the roof's, found by name; the clouds and fireflies are the
 * scene's. Birds and smoke follow the shell's fade (`shell.userData.opacity`)
 * whether the motion is on or not.
 */
export function buildAtmosphere(
  kit: Kit,
  parts: { dust: THREE.Points; roof: THREE.Group; shell: THREE.Group }
): Atmosphere {
  const { scene, rand } = kit
  const { dust, roof, shell } = parts
  const geometries: Array<THREE.BufferGeometry> = []
  const materials: Array<THREE.Material> = []
  const own = <T extends THREE.Material>(material: T): T => {
    materials.push(material)
    return material
  }

  // Clouds around and below the island (always shown).
  const cloudPaint = own(
    new THREE.MeshStandardMaterial({
      color: "#ffffff",
      flatShading: true,
      roughness: 1,
    })
  )
  const clouds = new THREE.Group()
  clouds.name = "clouds"
  scene.add(clouds)
  for (const [x, y, z, s] of [
    [-9, 9.5, -9, 1.3],
    [8, 12, -10, 1.0],
    [-11, -3.2, 5, 1.2],
    [9, -4.2, 9, 1.4],
    [3, -5.5, -8, 1.1],
    [-6, 13.5, 4, 0.8],
  ]) {
    const cloud = new THREE.Group()
    cloud.position.set(x + O, y, z + O)
    cloud.userData.x0 = x + O
    clouds.add(cloud)
    for (const [dx, dy, dz, r] of [
      [0, 0, 0, 1.1],
      [1.1, -0.2, 0.2, 0.85],
      [-1.05, -0.25, -0.1, 0.8],
      [0.4, 0.5, -0.3, 0.75],
      [-0.5, 0.3, 0.4, 0.6],
    ]) {
      kit.mesh(
        new THREE.IcosahedronGeometry(r * s, 1),
        cloudPaint,
        dx * s,
        dy * s,
        dz * s,
        { parent: cloud, cast: false, receive: false }
      ).raycast = () => {}
    }
    mergeStatic(cloud)
  }

  // Birds circling the turret (day and dusk); wings flap.
  const birdPaint = own(
    new THREE.MeshStandardMaterial({
      color: "#2b2622",
      roughness: 0.85,
      side: THREE.DoubleSide,
      transparent: true,
    })
  )
  const birds = new THREE.Group()
  birds.name = "birds"
  shell.add(birds)
  const flock = Array.from({ length: 4 }, (_, i) => {
    const bird = new THREE.Group()
    birds.add(bird)
    const wing = (side: -1 | 1) => {
      const geometry = new THREE.BoxGeometry(0.42, 0.02, 0.12)
      geometry.translate(side * 0.21, 0, 0)
      return kit.mesh(geometry, birdPaint, 0, 0, 0, {
        parent: bird,
        cast: false,
        receive: false,
      })
    }
    return {
      bird,
      left: wing(-1),
      right: wing(1),
      r: 3.2 + i * 0.9,
      y: 11.5 + i * 0.6,
      speed: 0.35 + i * 0.07,
      phase: i * 1.7,
    }
  })

  // Fireflies over the lawn (dusk and night): still when the motion is off.
  const flyBase: Array<readonly [number, number, number]> = []
  for (let i = 0; i < 46; i++) {
    const side = rand() < 0.5
    const a = 0.5 + rand() * 1.8
    const b = rand() * (2 * W + 2)
    const [x, z] = side ? [W + a + O, b] : [b, W + a + O]
    flyBase.push([x, -0.2 + rand() * 1.6, z])
  }
  const flyPaint = own(
    new THREE.PointsMaterial({
      color: "#d8ff8a",
      size: 0.11,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  )
  const flies = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(flyBase.length * 3), 3)
    ),
    flyPaint
  )
  flies.name = "fireflies"
  flies.raycast = () => {}
  flies.frustumCulled = false
  geometries.push(flies.geometry)
  scene.add(flies)

  // The dust of the room, where it began.
  const dustAt = dust.geometry.getAttribute("position")
  const dustStart = Float32Array.from(dustAt.array)

  const puffs = (roof.getObjectByName("smoke")?.children ?? []).filter(
    (child): child is THREE.Sprite => child instanceof THREE.Sprite
  )
  const pennant = roof.getObjectByName("pennant")

  let on = false
  let fliesLevel = 0

  function shellOpacity() {
    return Number(shell.userData.opacity ?? 0)
  }

  /** Smoke rises from the chimney and thins out; its end is as faint as the shell. */
  function smoke(t: number) {
    const opacity = shellOpacity()
    for (const puff of puffs) {
      const k = (t * 0.12 + Number(puff.userData.ph)) % 1
      puff.position.set(
        SMOKE_FROM[0] + k * 1.2,
        SMOKE_FROM[1] + k * 3,
        SMOKE_FROM[2] + k * 0.6
      )
      puff.scale.setScalar(0.4 + k * 1.3)
      puff.material.opacity = (1 - k) * 0.55 * opacity
    }
  }

  /** Everything that moves, at time t (0: where it all began). */
  function place(t: number) {
    clouds.children.forEach((cloud, i) => {
      cloud.position.x =
        Number(cloud.userData.x0) + Math.sin(t * 0.05 + i) * 1.6
    })
    for (const f of flock) {
      const a = t * f.speed + f.phase
      f.bird.position.set(
        -W - 0.15 + O + Math.cos(a) * f.r,
        f.y + Math.sin(t + f.phase) * 0.3,
        W + 0.15 + O + Math.sin(a) * f.r
      )
      f.bird.rotation.y = -a
      const flap = Math.sin(t * 9 + f.phase) * 0.5
      f.left.rotation.z = flap
      f.right.rotation.z = -flap
    }
    if (fliesLevel > 0.001 || t === 0) {
      const p = flies.geometry.getAttribute("position")
      flyBase.forEach(([x, y, z], i) =>
        p.setXYZ(
          i,
          x + Math.sin(t * 0.6 + i) * 0.3,
          y + Math.sin(t * 0.9 + i * 2) * 0.2,
          z + Math.cos(t * 0.5 + i) * 0.3
        )
      )
      p.needsUpdate = true
    }
    if (pennant) pennant.rotation.y = Math.sin(t * 1.6) * 0.25
    // Dust: drifts up and a little aside, and wraps from the top to the floor.
    for (let i = 0; i < dustAt.count; i++) {
      const y0 = dustStart[i * 3 + 1] - DUST_FLOOR
      dustAt.setY(i, DUST_FLOOR + ((y0 + 0.18 * t) % DUST_SPAN))
      dustAt.setX(
        i,
        dustStart[i * 3] + 0.18 * (Math.cos(i) - Math.cos(0.5 * t + i))
      )
    }
    dustAt.needsUpdate = true
    smoke(t)
  }
  place(0)

  return {
    setOn(next) {
      if (next === on) return
      on = next
      if (!on) place(0)
    },
    setLook(outside, fireflies) {
      cloudPaint.color.set(outside.cloud[0])
      cloudPaint.emissive.set(outside.cloud[1])
      fliesLevel = fireflies
      flyPaint.opacity = fireflies
      birds.visible = outside.glow < 0.9
    },
    update(t) {
      birdPaint.opacity = shellOpacity()
      if (!on) {
        smoke(0)
        return
      }
      place(t)
    },
    dispose() {
      clouds.removeFromParent()
      flies.removeFromParent()
      birds.removeFromParent()
      for (const group of [clouds, birds]) {
        group.traverse((object) => {
          if (object instanceof THREE.Mesh) object.geometry.dispose()
        })
      }
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) material.dispose()
    },
  }
}
