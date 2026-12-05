import * as THREE from "three"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { RIGS } from "./daylight"
import { buildExterior } from "./exterior"
import { createKit } from "./kit"
import { buildWindowLights } from "./lights"
import { activePointLights, buildOutsideLights } from "./outside-lights"
import type { Quality } from "./quality"
import { buildRoom } from "./room"
import { buildTextures } from "./textures"

beforeEach(() => {
  stubCanvas()
})
afterEach(() => {
  vi.restoreAllMocks()
})

function build() {
  const scene = new THREE.Scene()
  const kit = createKit(scene)
  const textures = buildTextures(kit)
  const room = buildRoom(kit, textures)
  const windows = buildWindowLights(kit, textures)
  const exterior = buildExterior(kit, textures)
  const lights = buildOutsideLights(kit, { desk: room.desk.light, windows })
  /** What a frame would light: visible point lights, under visible parents. */
  const lit = () => {
    let n = 0
    scene.traverse((o) => {
      if (!(o instanceof THREE.PointLight)) return
      for (let up: THREE.Object3D | null = o; up; up = up.parent) {
        if (!up.visible) return
      }
      n += 1
    })
    return n
  }
  const showShell = (opacity: number, lift = 0) => {
    exterior.setShell(opacity, lift)
    lights.setShell(opacity)
  }
  const tier = (quality: Quality) => lights.setTier(quality)
  return { scene, lights, exterior, lit, showShell, tier, room }
}

describe("the lights outside, and the budget of point lights (spec 3H §5.3)", () => {
  it("lights at most four point lights at the high tier, in the intro and after it", () => {
    const { lit, showShell, tier } = build()
    tier("tinggi")
    showShell(0)
    // The fire, the desk, the chandelier and the window.
    expect(lit()).toBe(4)
    showShell(1)
    // The fire, the chandelier and the two lights spilling from the windows.
    expect(lit()).toBe(4)
    showShell(0.4, 0.5)
    expect(lit()).toBeLessThanOrEqual(4)
    showShell(0)
    expect(lit()).toBe(4)
  })
  it("lights at most two at the low tier, with the shell or without", () => {
    const { lit, showShell, tier } = build()
    tier("rendah")
    showShell(0)
    expect(lit()).toBeLessThanOrEqual(2)
    showShell(1)
    expect(lit()).toBeLessThanOrEqual(2)
    showShell(0)
    expect(lit()).toBeLessThanOrEqual(2)
  })
  it("keeps the desk's light for after the intro, and the tier's choice", () => {
    const { room, showShell, tier } = build()
    tier("tinggi")
    showShell(1)
    expect(room.desk.light.visible).toBe(false)
    showShell(0)
    expect(room.desk.light.visible).toBe(true)
    tier("rendah")
    expect(room.desk.light.visible).toBe(false)
  })
  it("has a moon without shadows, at the high tier only", () => {
    const { scene, lights, tier } = build()
    const moons: Array<THREE.DirectionalLight> = []
    scene.traverse((o) => {
      if (o instanceof THREE.DirectionalLight) moons.push(o)
    })
    expect(moons).toHaveLength(1)
    expect(moons[0].castShadow).toBe(false)
    lights.setLook(RIGS.night.outside)
    tier("tinggi")
    expect(moons[0].visible).toBe(true)
    expect(moons[0].intensity).toBeCloseTo(RIGS.night.outside.moon * 0.3)
    tier("rendah")
    expect(moons[0].visible).toBe(false)
  })
  it("pours light from the windows only at night, as the shell shows", () => {
    const { scene, lights, showShell, tier } = build()
    const spills: Array<THREE.PointLight> = []
    scene.traverse((o) => {
      if (o instanceof THREE.PointLight && o.name === "spill") spills.push(o)
    })
    expect(spills).toHaveLength(2)
    tier("tinggi")
    lights.setLook(RIGS.night.outside)
    showShell(1)
    for (const spill of spills) expect(spill.intensity).toBeGreaterThan(0)
    showShell(0.5)
    expect(spills[0].intensity).toBeCloseTo(7)
    lights.setLook(RIGS.day.outside)
    expect(spills[0].intensity).toBe(0)
  })
  it("frees what it made", () => {
    const { lights, scene } = build()
    const before = scene.children.length
    expect(() => lights.dispose()).not.toThrow()
    expect(scene.children.length).toBeLessThan(before)
  })
})

describe("activePointLights (spec 3H §5.3)", () => {
  it("keeps to the point-light budget", () => {
    expect(activePointLights("tinggi", false)).toBeLessThanOrEqual(4)
    expect(activePointLights("tinggi", true)).toBeLessThanOrEqual(4)
    expect(activePointLights("rendah", false)).toBeLessThanOrEqual(2)
    expect(activePointLights("rendah", true)).toBeLessThanOrEqual(2)
    // The still frame the stage keeps at "diam" is lit like the low tier.
    expect(activePointLights("diam", false)).toBeLessThanOrEqual(2)
    expect(activePointLights("diam", true)).toBeLessThanOrEqual(2)
  })
  it("is what the scene lights, at every tier, in the intro and out of it", () => {
    const { lit, showShell, tier } = build()
    for (const quality of ["tinggi", "rendah", "diam"] as const) {
      tier(quality)
      showShell(0)
      expect(lit()).toBe(activePointLights(quality, false))
      showShell(1)
      expect(lit()).toBe(activePointLights(quality, true))
    }
  })
})
