import { describe, expect, it } from "vitest"
import {
  FLOOR2,
  HOTSPOT_IDS,
  HOTSPOT_SPOTS,
  WALK_BOUNDS,
  walkBlockers,
} from "./layout"
import { PICK_VOLUMES } from "./pick-volumes"
import { RING_OUTER, RING_SPOTS, RING_STRONG_SCALE, ringOf } from "./ring-spots"
import { walkable } from "./walk"

/** How far the brightest ring reaches from its centre. */
const REACH = RING_OUTER * RING_STRONG_SCALE

describe("ring spots", () => {
  it("give every place exactly one, in the hotspots' order", () => {
    expect(RING_SPOTS.map((spot) => spot.id)).toEqual(
      HOTSPOT_SPOTS.map((spot) => spot.id)
    )
  })

  it("put the star map's ring on the observatory floor, the others on the ground", () => {
    expect(ringOf("peta-bintang")[1]).toBeCloseTo(FLOOR2, 1)
    for (const id of HOTSPOT_IDS.filter((other) => other !== "peta-bintang")) {
      expect(ringOf(id)[1], id).toBeLessThan(0.1)
    }
  })

  it("lie on walkable floor, clear of the furniture, even as the bright ring", () => {
    const blocked = walkBlockers()
    for (const { id, at } of RING_SPOTS) {
      if (at[1] > 1) continue // the observatory floor is not Anda's
      // The reading chair's ring lies on the chair itself (spec 3H §3.4).
      const own = PICK_VOLUMES.some(
        (v) =>
          v.id === id &&
          v.min[1] <= 0.1 &&
          at[0] >= v.min[0] &&
          at[0] <= v.max[0] &&
          at[2] >= v.min[2] &&
          at[2] <= v.max[2]
      )
      if (own) continue
      expect(walkable([at[0], at[2]], WALK_BOUNDS, blocked, REACH), id).toBe(
        true
      )
    }
  })

  it("never lie inside the box of another place", () => {
    for (const { id, at } of RING_SPOTS) {
      const hit = PICK_VOLUMES.filter(
        (v) =>
          v.id !== id &&
          // Only what stands at the ring's height can hide it.
          v.min[1] <= at[1] + 0.3 &&
          v.max[1] >= at[1] &&
          at[0] >= v.min[0] &&
          at[0] <= v.max[0] &&
          at[2] >= v.min[2] &&
          at[2] <= v.max[2]
      ).map((v) => v.id)
      expect(hit, id).toEqual([])
    }
  })

  it("keep the rings apart, so a bright ring never swallows its neighbour", () => {
    for (const a of RING_SPOTS) {
      for (const b of RING_SPOTS) {
        if (a.id >= b.id) continue
        const apart = Math.hypot(a.at[0] - b.at[0], a.at[2] - b.at[2])
        expect(apart, `${a.id} / ${b.id}`).toBeGreaterThanOrEqual(2 * REACH)
      }
    }
  })

  it("stay near their own object, so the ring reads as that object's", () => {
    for (const { id, at } of RING_SPOTS) {
      const near = Math.min(
        ...PICK_VOLUMES.filter((v) => v.id === id).map((v) =>
          Math.hypot(
            Math.max(v.min[0] - at[0], 0, at[0] - v.max[0]),
            Math.max(v.min[2] - at[2], 0, at[2] - v.max[2])
          )
        )
      )
      expect(near, id).toBeLessThanOrEqual(2.2)
    }
  })
})
