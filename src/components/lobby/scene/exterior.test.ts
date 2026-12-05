import * as THREE from "three"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { RIGS } from "./daylight"
import { ROOF_LIFT, buildExterior } from "./exterior"
import { createKit } from "./kit"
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
  const exterior = buildExterior(kit, buildTextures(kit))
  return { scene, exterior }
}

/** Every material of every mesh under `root`. */
function materialsOf(root: THREE.Object3D): Array<THREE.Material> {
  const list: Array<THREE.Material> = []
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    list.push(...(Array.isArray(o.material) ? o.material : [o.material]))
  })
  return list
}

describe("the outside of the study (spec 3H §3.1, §4.1)", () => {
  it("hides the shell at opacity 0 and shows it above", () => {
    const { exterior } = build()
    exterior.setShell(0, 0)
    expect(exterior.shell.visible).toBe(false)
    exterior.setShell(1, 0)
    expect(exterior.shell.visible).toBe(true)
  })
  it("fades every material of the shell together", () => {
    const { exterior } = build()
    exterior.setShell(1, 0)
    const all = materialsOf(exterior.shell)
    expect(all.length).toBeGreaterThan(0)
    for (const material of all) {
      expect(material.transparent).toBe(true)
      expect(material.opacity).toBe(1)
    }
    exterior.setShell(0.4, 0)
    for (const material of materialsOf(exterior.shell)) {
      expect(material.opacity).toBeCloseTo(0.4)
    }
  })
  it("lifts the roof by a share of ROOF_LIFT", () => {
    const { exterior } = build()
    exterior.setShell(0.5, 0.5)
    expect(exterior.roof.position.y).toBe(ROOF_LIFT * 0.5)
    exterior.setShell(1, 0)
    expect(exterior.roof.position.y).toBe(0)
  })
  it("keeps the roof inside the shell, so it hides with it", () => {
    const { exterior } = build()
    expect(exterior.roof.parent).toBe(exterior.shell)
  })
  it("always shows the island, with the lamp", () => {
    const { exterior, scene } = build()
    exterior.setShell(0, 0)
    expect(exterior.island.visible).toBe(true)
    expect(exterior.island.parent).toBe(scene)
    expect(exterior.island.getObjectByName("lamp-glow")).toBeDefined()
  })
  it("picks nothing: no mesh says it is a place", () => {
    const { scene } = build()
    scene.traverse((o) => expect(o.userData.hot).toBeUndefined())
  })
  it("has no point light: the lamp is a mesh and a glow (the budget is four)", () => {
    const { scene } = build()
    let lights = 0
    scene.traverse((o) => {
      if (o instanceof THREE.PointLight) lights += 1
    })
    expect(lights).toBe(0)
  })
  it("lights the lamp with the mood, and the window glows with the shell too", () => {
    const { exterior } = build()
    const lamp = exterior.island.getObjectByName("lamp-glow") as THREE.Sprite
    const windowGlows: Array<THREE.Sprite> = []
    exterior.shell.traverse((o) => {
      if (o instanceof THREE.Sprite && o.name === "window-glow") {
        windowGlows.push(o)
      }
    })
    expect(windowGlows.length).toBeGreaterThan(0)
    exterior.setShell(0.5, 0)
    exterior.setLook(RIGS.night.outside)
    expect(lamp.material.opacity).toBe(1)
    for (const glow of windowGlows) expect(glow.material.opacity).toBe(0.5)
    exterior.setLook(RIGS.day.outside)
    expect(lamp.material.opacity).toBe(0)
    for (const glow of windowGlows) expect(glow.material.opacity).toBe(0)
  })
  it("paints the sky for the viewport, within 1024 px", () => {
    const { exterior } = build()
    exterior.setLook(RIGS.dusk.outside)
    for (const aspect of [1.6, 1, 390 / 844, 0.2]) {
      exterior.resizeBackground(aspect)
      const canvas = exterior.background.image as HTMLCanvasElement
      expect(canvas.width).toBeLessThanOrEqual(1024)
      expect(canvas.height).toBeLessThanOrEqual(1024)
      expect(canvas.width / canvas.height).toBeCloseTo(aspect, 1)
    }
  })
  it("frees what it made", () => {
    const { exterior, scene } = build()
    expect(() => exterior.dispose()).not.toThrow()
    expect(scene.children).toHaveLength(0)
  })
})
