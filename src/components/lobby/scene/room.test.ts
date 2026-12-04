import * as THREE from "three"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { createKit } from "./kit"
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
  const room = buildRoom(kit, buildTextures(kit))
  return { scene, room }
}

describe("the study (spec 3H §3.2, §3.3)", () => {
  it("has the fire, desk and candle lights the signals and moods drive", () => {
    const { room } = build()
    expect(room.fire.flames.length).toBeGreaterThan(0)
    expect(room.fire.light).toBeInstanceOf(THREE.PointLight)
    expect(room.desk.glows.length).toBeGreaterThan(0)
    expect(room.desk.light).toBeInstanceOf(THREE.PointLight)
    expect(room.candles.glows.length).toBeGreaterThan(0)
    expect(room.candles.light).toBeInstanceOf(THREE.PointLight)
  })
  it("keeps decor out of picking: no mesh says it is a place", () => {
    const { scene } = build()
    scene.traverse((o) => expect(o.userData.hot).toBeUndefined())
  })
  it("uses at most three point lights inside (spec 3H §5.3)", () => {
    const { scene } = build()
    let n = 0
    scene.traverse((o) => {
      if (o instanceof THREE.PointLight) n += 1
    })
    expect(n).toBeLessThanOrEqual(3)
  })
  it("merges its static meshes into a small number of draw calls", () => {
    const { scene } = build()
    let meshes = 0
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) meshes += 1
    })
    expect(meshes).toBeLessThan(160)
  })
  it("leaves anchors for the data parts, empty", () => {
    const { room } = build()
    for (const g of Object.values(room.anchors)) {
      expect(g).toBeInstanceOf(THREE.Group)
      expect(g.children).toHaveLength(0)
    }
  })
  it("keeps the dust as points inside the room", () => {
    const { room } = build()
    expect(room.dust).toBeInstanceOf(THREE.Points)
  })
  it("frees what it made", () => {
    const { room } = build()
    expect(() => room.dispose()).not.toThrow()
  })
})
