import * as THREE from "three"
import { beforeAll, describe, expect, it } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { createKit } from "./kit"
import { FIGURE_HEIGHT, buildPeople } from "./people"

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

  it("is made of at most 40 meshes (ring and held things aside)", () => {
    const { anda, ring, held } = build()
    const skip = new Set<THREE.Object3D>([ring, ...Object.values(held)])
    let meshes = 0
    const count = (o: THREE.Object3D) => {
      if (skip.has(o)) return
      if (o instanceof THREE.Mesh) meshes++
      o.children.forEach(count)
    }
    count(anda.root)
    expect(meshes).toBeLessThanOrEqual(40)
  })
})
