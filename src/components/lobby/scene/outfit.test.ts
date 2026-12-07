import * as THREE from "three"
import { beforeAll, describe, expect, it } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { POSES } from "./activities"
import { createKit } from "./kit"
import { ROBE_LENGTH, ROBE_TOP } from "./outfit"
import { DEFAULT_LOOK, applyPose, buildPeople, drapeRobe } from "./people"

beforeAll(() => stubCanvas())
const build = (look = DEFAULT_LOOK) =>
  buildPeople(createKit(new THREE.Scene()), [4, 4], look)

const colourOf = (o: THREE.Object3D) =>
  o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial
    ? `#${o.material.color.getHexString()}`
    : null

describe("the academy robe (spec 3H lanjutan §2.3)", () => {
  it("hangs three panels from the waist, lined inside", () => {
    const { anda } = build()
    const { left, right, back } = anda.robe
    for (const panel of [left, right, back]) {
      expect(panel.position.y).toBeCloseTo(ROBE_TOP)
      const colours = panel.children.map(colourOf)
      expect(colours).toContain(DEFAULT_LOOK.robe)
      expect(colours).toContain(DEFAULT_LOOK.lining)
      const lining = panel.children.find(
        (o) => colourOf(o) === DEFAULT_LOOK.lining
      ) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
      expect(lining.material.side).toBe(THREE.BackSide)
    }
  })

  it("wears the scarf, the vest, the tie and the Glosa star", () => {
    const { anda } = build()
    const colours = new Set<string | null>()
    anda.root.traverse((o) => colours.add(colourOf(o)))
    for (const c of [
      DEFAULT_LOOK.scarf,
      DEFAULT_LOOK.scarfStripe,
      DEFAULT_LOOK.vest,
      DEFAULT_LOOK.tie,
      DEFAULT_LOOK.tieStripe,
      DEFAULT_LOOK.gold,
    ]) {
      expect(colours).toContain(c)
    }
    expect(anda.scarfEnds).toHaveLength(2)
  })

  it("wears the glasses only when the look says so", () => {
    const count = (look = DEFAULT_LOOK) => {
      let gold = 0
      build(look).anda.head.traverse((o) => {
        if (colourOf(o) === DEFAULT_LOOK.gold) gold++
      })
      return gold
    }
    expect(count()).toBeGreaterThan(0)
    expect(count({ ...DEFAULT_LOOK, glasses: false })).toBe(0)
  })

  it("casts no shadow from the small parts", () => {
    const { anda } = build()
    anda.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.computeBoundingSphere()
      const radius = o.geometry.boundingSphere?.radius ?? 1
      if (radius < 0.03) expect(o.castShadow).toBe(false)
    })
  })

  it("keeps the whole figure within 110 meshes", () => {
    const { anda, ring, held } = build()
    const skip = new Set<THREE.Object3D>([ring, ...Object.values(held)])
    let meshes = 0
    const count = (o: THREE.Object3D) => {
      if (skip.has(o)) return
      if (o instanceof THREE.Mesh) meshes++
      o.children.forEach(count)
    }
    count(anda.root)
    expect(meshes).toBeLessThanOrEqual(110)
  })
})

describe("the robe follows the legs (spec 3H lanjutan §2.4)", () => {
  it("hangs straight standing", () => {
    const { anda } = build()
    applyPose(anda, POSES["ambil-buku"])
    const { left, right, back } = anda.robe
    expect(left.rotation.x).toBeCloseTo(0)
    expect(right.rotation.x).toBeCloseTo(0)
    expect(back.rotation.x).toBeCloseTo(0.1) // leaning back 0.1: the back panel keeps plumb
  })

  it("swings the front panel with a thigh ahead, the back one with a thigh behind", () => {
    const { anda } = build()
    applyPose(anda, POSES["ambil-buku"])
    anda.torso.rotation.x = 0
    anda.legs[0].hip.rotation.x = -0.45 // left thigh ahead
    anda.legs[1].hip.rotation.x = 0.45 // right thigh behind
    drapeRobe(anda)
    expect(anda.robe.left.rotation.x).toBeCloseTo(-0.45)
    expect(anda.robe.right.rotation.x).toBeCloseTo(0)
    expect(anda.robe.back.rotation.x).toBeCloseTo(0.45)
  })

  it("lays the front over the lap to the knees and gathers the back, seated", () => {
    const { anda } = build()
    applyPose(anda, POSES["duduk-baca"])
    const pose = POSES["duduk-baca"]
    const thighs = Math.min(...pose.hips)
    for (const panel of [anda.robe.left, anda.robe.right]) {
      expect(panel.rotation.x).toBeCloseTo(-(thighs + pose.lean))
      expect(panel.position.y).toBeCloseTo(0)
      expect(panel.scale.y * ROBE_LENGTH).toBeLessThan(0.5)
    }
    expect(anda.robe.back.scale.y).toBeLessThan(0.5)
  })
})
