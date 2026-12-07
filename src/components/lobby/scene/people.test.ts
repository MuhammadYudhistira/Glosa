import * as THREE from "three"
import { beforeAll, describe, expect, it } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { createKit } from "./kit"
import { DEFAULT_LOOK, FIGURE_HEIGHT, buildPeople } from "./people"

/** The box around what shows: Box3.setFromObject counts hidden objects too. */
function visibleBox(root: THREE.Object3D): THREE.Box3 {
  root.updateWorldMatrix(true, true)
  const box = new THREE.Box3()
  const visit = (object: THREE.Object3D) => {
    if (!object.visible) return
    if (object instanceof THREE.Mesh) {
      box.union(new THREE.Box3().setFromObject(object, true))
    }
    // setFromObject took the children of a mesh along; groups go on down.
    else object.children.forEach(visit)
  }
  visit(root)
  return box
}

describe("Anda, an adult in proportion (spec 3H tambahan §2.1)", () => {
  beforeAll(() => stubCanvas())
  const build = () => buildPeople(createKit(new THREE.Scene()), [4, 4])

  it("stands about 1.70 m tall", () => {
    const { anda, ring, held } = build()
    ring.visible = false
    for (const thing of Object.values(held)) thing.visible = false
    const box = visibleBox(anda.root)
    expect(box.min.y).toBeGreaterThan(-0.01)
    expect(box.max.y - box.min.y).toBeGreaterThan(FIGURE_HEIGHT - 0.06)
    expect(box.max.y - box.min.y).toBeLessThan(FIGURE_HEIGHT + 0.06)
  })

  it("has a head about a seventh of the height", () => {
    const { anda } = build()
    const head = visibleBox(anda.head)
    const ratio = (head.max.y - head.min.y) / FIGURE_HEIGHT
    expect(ratio).toBeGreaterThan(0.12)
    expect(ratio).toBeLessThan(0.17)
  })

  it("bends at the elbows and holds things in the working hand", () => {
    const { anda } = build()
    expect(anda.elbows).toHaveLength(2)
    expect(anda.arms[0].children).toContain(anda.elbows[0])
    expect(anda.arms[1].children).toContain(anda.elbows[1])
    expect(anda.elbows[1].children).toContain(anda.hand)
  })

  it("is made of at most 60 meshes (ring and held things aside)", () => {
    const { anda, ring, held } = build()
    const skip = new Set<THREE.Object3D>([ring, ...Object.values(held)])
    let meshes = 0
    const count = (o: THREE.Object3D) => {
      if (skip.has(o)) return
      if (o instanceof THREE.Mesh) meshes++
      o.children.forEach(count)
    }
    count(anda.root)
    expect(meshes).toBeLessThanOrEqual(60)
  })
})

describe("Anda's look and face (spec 3H lanjutan §2.1, §2.2)", () => {
  beforeAll(() => stubCanvas())
  const build = () => buildPeople(createKit(new THREE.Scene()), [4, 4])

  it("keeps the default look's colours", () => {
    expect(DEFAULT_LOOK).toEqual({
      skin: "#e2a982",
      hair: "#4a2e1f",
      eyes: "#2a1a12",
      robe: "#1d2a4a",
      lining: "#d29a2e",
      vest: "#5b5a66",
      shirt: "#efe6d4",
      tie: "#1d2a4a",
      tieStripe: "#e0a93a",
      scarf: "#e0a93a",
      scarfStripe: "#1d2a4a",
      trousers: "#2e2f3a",
      shoes: "#2a1f1a",
      sole: "#6a5442",
      gold: "#d8b45a",
      glasses: true,
    })
  })

  it("has two eyes that can shut, each with a white glint", () => {
    const { anda } = build()
    expect(anda.eyes).toHaveLength(2)
    for (const eye of anda.eyes) {
      const glint = eye.children.find(
        (o) =>
          o instanceof THREE.Mesh &&
          o.material instanceof THREE.MeshBasicMaterial
      )
      expect(glint).toBeDefined()
      expect(eye.scale.y).toBe(1)
    }
  })

  it("keeps the smiling eyes hidden, and has a mouth", () => {
    const { anda } = build()
    expect(anda.happyEyes).toHaveLength(2)
    for (const arc of anda.happyEyes) expect(arc.visible).toBe(false)
    expect(anda.mouth).toBeInstanceOf(THREE.Mesh)
  })

  it("casts no shadow from the face's small parts", () => {
    const { anda } = build()
    const small = [
      ...anda.eyes.flatMap((eye) => eye.children),
      ...anda.happyEyes,
      anda.mouth,
    ]
    for (const part of small) expect(part.castShadow).toBe(false)
  })

  it("takes another look's colours", () => {
    const people = buildPeople(createKit(new THREE.Scene()), [4, 4], {
      ...DEFAULT_LOOK,
      hair: "#aa0000",
    })
    let red = 0
    people.anda.head.traverse((o) => {
      if (
        o instanceof THREE.Mesh &&
        o.material instanceof THREE.MeshStandardMaterial &&
        o.material.color.getHexString() === "aa0000"
      ) {
        red++
      }
    })
    expect(red).toBeGreaterThan(3)
  })
})
