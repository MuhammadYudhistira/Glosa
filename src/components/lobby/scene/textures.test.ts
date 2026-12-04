import * as THREE from "three"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { createKit } from "./kit"
import { type SkyLook, buildTextures } from "./textures"

beforeEach(() => {
  stubCanvas()
})
afterEach(() => {
  vi.restoreAllMocks()
})

const LOOK: SkyLook = {
  colors: ["#6fb2ea", "#bfe1fb", "#fff4dc"],
  orb: "#fff6d0",
  orbY: 0.22,
  hill: "#5e8a6a",
  town: false,
  stars: false,
}

describe("textures", () => {
  it("makes every canvas texture within 1024 px", () => {
    const kit = createKit(new THREE.Scene())
    const { paintSky, ...textures } = buildTextures(kit)
    expect(paintSky).toBeTypeOf("function")
    for (const texture of Object.values(textures)) {
      if (!(texture instanceof THREE.CanvasTexture)) continue
      const canvas = texture.image as HTMLCanvasElement
      expect(canvas.width).toBeLessThanOrEqual(1024)
      expect(canvas.height).toBeLessThanOrEqual(1024)
    }
  })
  it("repaints the sky, the glass and the rose window for a mood", () => {
    const kit = createKit(new THREE.Scene())
    const textures = buildTextures(kit)
    const before = [textures.sky, textures.lead, textures.rose].map(
      (texture) => texture.version
    )
    textures.paintSky(LOOK)
    const after = [textures.sky, textures.lead, textures.rose].map(
      (texture) => texture.version
    )
    after.forEach((version, i) => expect(version).toBeGreaterThan(before[i]))
  })
})
