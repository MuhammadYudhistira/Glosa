import * as THREE from "three"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { createKit } from "./kit"
import { buildWindowLights } from "./lights"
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
  const windows = buildWindowLights(kit, buildTextures(kit))
  const lights: Array<THREE.PointLight> = []
  const beams: Array<THREE.Mesh> = []
  scene.traverse((o) => {
    if (o instanceof THREE.PointLight) lights.push(o)
    if (o instanceof THREE.Mesh) beams.push(o)
  })
  return { windows, lights, beams }
}

const LOOK = {
  color: "#fff2d6",
  window: 10,
  beam: [1, -0.72, 0.28] as const,
  beamColor: "#fff0c8",
  beamStrength: 0.2,
}

describe("the window lights (spec 3H §3.2)", () => {
  it("has the window's and the rose window's point light", () => {
    expect(build().lights).toHaveLength(2)
  })
  it("hides the point lights at the low tier and shows them at the high", () => {
    const { windows, lights } = build()
    windows.setTier("rendah")
    for (const light of lights) expect(light.visible).toBe(false)
    windows.setTier("tinggi")
    for (const light of lights) expect(light.visible).toBe(true)
  })
  it("drives the lights from the look", () => {
    const { windows, lights } = build()
    windows.setLook(LOOK)
    expect(lights[0].intensity).toBeCloseTo(10)
    expect(lights[1].intensity).toBeCloseTo(8)
  })
  it("makes the beams invisible at strength 0", () => {
    const { windows, beams } = build()
    windows.setLook({ ...LOOK, beamStrength: 0 })
    expect(beams.length).toBeGreaterThan(0)
    for (const beam of beams) expect(beam.visible).toBe(false)
    windows.setLook(LOOK)
    for (const beam of beams) expect(beam.visible).toBe(true)
  })
  it("frees what it made", () => {
    const { windows } = build()
    expect(() => windows.dispose()).not.toThrow()
  })
})
