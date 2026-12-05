import * as THREE from "three"
import { describe, expect, it } from "vitest"
import { buildBookPile } from "./book-pile"
import { createKit } from "./kit"

function setup() {
  const scene = new THREE.Scene()
  const anchor = new THREE.Group()
  scene.add(anchor)
  return { pile: buildBookPile(createKit(scene), anchor), anchor }
}

describe("the book pile (spec 3H §3.6)", () => {
  it("is hidden at level 0", () => {
    const { pile, anchor } = setup()
    pile.set(0)
    expect(anchor.visible).toBe(false)
  })
  it("is shown whole at level 1, with several books", () => {
    const { pile, anchor } = setup()
    pile.set(1)
    expect(anchor.visible).toBe(true)
    expect(anchor.children.length).toBeGreaterThanOrEqual(3)
    expect(anchor.scale.x).toBeCloseTo(1)
  })
  it("grows between, from 0.6 to 1", () => {
    const { pile, anchor } = setup()
    pile.set(0.5)
    expect(anchor.visible).toBe(true)
    expect(anchor.scale.x).toBeGreaterThan(0.6)
    expect(anchor.scale.x).toBeLessThan(1)
  })
})
