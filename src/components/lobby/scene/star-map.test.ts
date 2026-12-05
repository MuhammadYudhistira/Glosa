import * as THREE from "three"
import { describe, expect, it, vi } from "vitest"
import { createKit } from "./kit"
import { buildStarMap } from "./star-map"

function setup() {
  const scene = new THREE.Scene()
  const anchor = new THREE.Group()
  scene.add(anchor)
  const onChange = vi.fn()
  return {
    map: buildStarMap(createKit(scene), anchor, onChange),
    anchor,
    onChange,
  }
}
const lit = (anchor: THREE.Group) =>
  anchor.children.filter((o) => o.visible && o.userData.star).length
const star = (anchor: THREE.Group, n: number) =>
  anchor.children.find((o) => o.userData.star === n) as THREE.Sprite

describe("the star map (spec 3H §3.5)", () => {
  it("lights one star per reading day", () => {
    const { map, anchor } = setup()
    map.set([1, 4, 9], null)
    expect(lit(anchor)).toBe(3)
  })
  it("joins the month's stars with lines, in date order", () => {
    const { map, anchor } = setup()
    map.set([1, 4, 9], null)
    const line = anchor.children.find(
      (o) => o.userData.constellation
    ) as THREE.Line
    expect(line.geometry.getAttribute("position").count).toBe(3)
  })
  it("makes today's star shimmer only when today was read", () => {
    const { map, anchor } = setup()
    map.set([1, 4], 4)
    expect(anchor.children.some((o) => o.userData.today && o.visible)).toBe(
      true
    )
    map.set([1, 4], null)
    expect(anchor.children.some((o) => o.userData.today && o.visible)).toBe(
      false
    )
  })
  it("shimmers by the ambient motion only", () => {
    const { map, anchor } = setup()
    map.set([4], 4)
    const today = anchor.children.find((o) => o.userData.today) as THREE.Sprite
    const rest = today.scale.x
    map.update(0.5, 0.016)
    expect(today.scale.x).toBe(rest)
    map.setAmbient(true)
    map.update(0.5, 0.016)
    expect(today.scale.x).not.toBe(rest)
    expect(Math.abs(today.scale.x / rest - 1)).toBeLessThanOrEqual(0.15 + 1e-9)
    map.setAmbient(false)
    map.update(0.6, 0.016)
    expect(today.scale.x).toBe(rest)
  })
  it("grows the newest star from nothing in a second on a star moment", () => {
    const { map, anchor } = setup()
    map.set([2, 6, 9], null)
    const base = star(anchor, 9).scale.x
    map.play("star", [])
    expect(star(anchor, 9).scale.x).toBe(0)
    expect(map.update(0, 0.5)).toBe(true)
    expect(star(anchor, 9).scale.x).toBeGreaterThan(0)
    expect(star(anchor, 9).scale.x).toBeLessThan(base)
    expect(map.update(0.5, 0.6)).toBe(false)
    expect(star(anchor, 9).scale.x).toBe(base)
  })
  it("plays a month change for about a second, then shows the new month", () => {
    const { map, anchor } = setup()
    map.set([], null)
    map.play("month", [2, 5, 7, 11])
    expect(map.update(0, 0.5)).toBe(true)
    expect(map.update(0.5, 0.6)).toBe(false)
    expect(lit(anchor)).toBe(0)
  })
  it("lets the old month's stars rise while they fade", () => {
    const { map, anchor } = setup()
    map.set([], null)
    map.play("month", [2, 5])
    map.update(0, 0.5)
    const ghosts = anchor.children.filter((o) => o.userData.ghost)
    expect(ghosts).toHaveLength(2)
    // The ghosts stand in for the old month: the new map has no star 2 lit.
    expect(star(anchor, 2).visible).toBe(false)
    expect(ghosts[0].position.y).toBeGreaterThan(0.1)
    expect((ghosts[0] as THREE.Sprite).material.opacity).toBeLessThan(1)
    map.update(0.5, 0.6)
    expect(anchor.children.filter((o) => o.userData.ghost)).toHaveLength(0)
  })
  it("flashes the stars one by one for about 0.6 s", () => {
    const { map, anchor } = setup()
    map.set([1, 4, 9], null)
    const base = star(anchor, 4).scale.x
    map.flash()
    expect(map.update(0, 0.3)).toBe(true)
    expect([1, 4, 9].some((n) => star(anchor, n).scale.x > base * 1.05)).toBe(
      true
    )
    expect(map.update(0.3, 0.4)).toBe(false)
    expect(star(anchor, 4).scale.x).toBe(base)
  })
  it("frees each old month's star once, and keeps none of them after", () => {
    const { map, anchor } = setup()
    map.set([], null)
    map.play("month", [2, 5])
    const ghosts = anchor.children.filter(
      (o) => o.userData.ghost
    ) as Array<THREE.Sprite>
    const frees = ghosts.map((ghost) => vi.spyOn(ghost.material, "dispose"))
    map.rest()
    map.dispose()
    for (const free of frees) expect(free).toHaveBeenCalledTimes(1)
  })
  it("rests with the moment over", () => {
    const { map, anchor } = setup()
    map.set([3], null)
    map.play("month", [2])
    map.rest()
    expect(anchor.children.filter((o) => o.userData.ghost)).toHaveLength(0)
    expect(map.update(0, 0.1)).toBe(false)
  })
})
