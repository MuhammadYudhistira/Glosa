import * as THREE from "three"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { buildAtmosphere } from "./atmosphere"
import { RIGS } from "./daylight"
import { buildExterior } from "./exterior"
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
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array(
          Array.from({ length: 30 }, (_, i) => 1 + (i % 7) * 0.9)
        ),
        3
      )
    ),
    new THREE.PointsMaterial()
  )
  scene.add(dust)
  const atmosphere = buildAtmosphere(kit, {
    dust,
    roof: exterior.roof,
    shell: exterior.shell,
  })
  const named = (name: string) => {
    const found = scene.getObjectByName(name)
    if (!found) throw new Error(`no ${name}`)
    return found
  }
  return { scene, exterior, atmosphere, dust, named }
}

const xs = (group: THREE.Object3D) => group.children.map((c) => c.position.x)

describe("the ambient motion (spec 3H §5.4)", () => {
  it("leaves the clouds where they are while off", () => {
    const { atmosphere, named } = build()
    const before = xs(named("clouds"))
    atmosphere.setOn(false)
    atmosphere.update(1, 0.1)
    expect(xs(named("clouds"))).toEqual(before)
  })
  it("drifts the clouds while on", () => {
    const { atmosphere, named } = build()
    const before = xs(named("clouds"))
    atmosphere.setOn(true)
    atmosphere.update(10, 0.1)
    expect(xs(named("clouds"))).not.toEqual(before)
  })
  it("puts everything back where it began when it goes off", () => {
    const { atmosphere, named, dust } = build()
    const clouds = xs(named("clouds"))
    const dustY = Array.from(dust.geometry.attributes.position.array)
    atmosphere.setOn(true)
    atmosphere.update(10, 0.1)
    atmosphere.setOn(false)
    expect(xs(named("clouds"))).toEqual(clouds)
    expect(Array.from(dust.geometry.attributes.position.array)).toEqual(dustY)
  })
  it("moves the dust, the pennant and the smoke while on", () => {
    const { atmosphere, dust, exterior } = build()
    const pennant = exterior.roof.getObjectByName("pennant")
    const smoke = exterior.roof.getObjectByName("smoke")?.children[0]
    expect(pennant && smoke).toBeTruthy()
    const dustBefore = Array.from(dust.geometry.attributes.position.array)
    const smokeBefore = smoke?.position.clone()
    atmosphere.setOn(true)
    atmosphere.update(3, 0.1)
    expect(Array.from(dust.geometry.attributes.position.array)).not.toEqual(
      dustBefore
    )
    expect(pennant?.rotation.y).not.toBe(0)
    expect(smoke?.position.equals(smokeBefore as THREE.Vector3)).toBe(false)
  })
  it("shows no fireflies by day, and keeps them still while off", () => {
    const { atmosphere, named } = build()
    const flies = named("fireflies") as THREE.Points
    atmosphere.setLook(RIGS.day.outside, 0)
    expect((flies.material as THREE.PointsMaterial).opacity).toBe(0)
    atmosphere.setLook(RIGS.night.outside, 1)
    expect((flies.material as THREE.PointsMaterial).opacity).toBe(1)
    const before = Array.from(flies.geometry.attributes.position.array)
    atmosphere.setOn(false)
    atmosphere.update(5, 0.1)
    expect(Array.from(flies.geometry.attributes.position.array)).toEqual(before)
    atmosphere.setOn(true)
    atmosphere.update(5, 0.1)
    expect(Array.from(flies.geometry.attributes.position.array)).not.toEqual(
      before
    )
  })
  it("hides the birds at night", () => {
    const { atmosphere, named } = build()
    const birds = named("birds")
    atmosphere.setLook(RIGS.day.outside, 0)
    expect(birds.visible).toBe(true)
    atmosphere.setLook(RIGS.dusk.outside, 0.75)
    expect(birds.visible).toBe(true)
    atmosphere.setLook(RIGS.night.outside, 1)
    expect(birds.visible).toBe(false)
  })
  it("tints the clouds with the mood", () => {
    const { atmosphere, named } = build()
    atmosphere.setLook(RIGS.night.outside, 1)
    const cloud = named("clouds").children[0].children[0] as THREE.Mesh
    const material = cloud.material as THREE.MeshStandardMaterial
    expect(`#${material.color.getHexString()}`).toBe(
      RIGS.night.outside.cloud[0].toLowerCase()
    )
  })
  it("follows the shell's fade with the birds and the smoke, even while off", () => {
    const { atmosphere, exterior, named } = build()
    atmosphere.setOn(false)
    exterior.setShell(0.5, 0)
    atmosphere.update(1, 0.1)
    const bird = named("birds").children[0].children[0] as THREE.Mesh
    expect((bird.material as THREE.Material).opacity).toBeCloseTo(0.5)
  })
  it("frees what it made", () => {
    const { atmosphere } = build()
    expect(() => atmosphere.dispose()).not.toThrow()
  })
})
