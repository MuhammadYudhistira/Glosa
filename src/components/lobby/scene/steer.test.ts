import { describe, expect, it } from "vitest"
import { ANDA_RADIUS, WALK_BOUNDS, spotOf, walkBlockers } from "./layout"
import { NEAR_PLACE_M, nearestPlace, screenToFloor, steerStep } from "./steer"
import { walkable } from "./walk"

const S = Math.SQRT1_2

describe("screenToFloor (spec 3H tambahan §3.1)", () => {
  it.each([
    [
      [0, 1],
      [-S, -S],
    ],
    [
      [0, -1],
      [S, S],
    ],
    [
      [1, 0],
      [S, -S],
    ],
    [
      [-1, 0],
      [-S, S],
    ],
  ] as const)("maps screen %j to floor %j", (screen, floor) => {
    const [x, z] = screenToFloor(screen)
    expect(x).toBeCloseTo(floor[0])
    expect(z).toBeCloseTo(floor[1])
  })
  it("keeps the length", () => {
    const [x, z] = screenToFloor([S, S])
    expect(Math.hypot(x, z)).toBeCloseTo(1)
  })
})

describe("steerStep (spec 3H tambahan §3.4)", () => {
  const box = { x0: 0, x1: 8, z0: 0, z1: 8 }
  it("steps freely by the distance", () => {
    expect(steerStep([4, 4], [1, 0], 0.5, box, [], 0.3)).toEqual([4.5, 4])
  })
  it("slides along a wall", () => {
    const [x, z] = steerStep([7.6, 4], [S, S], 0.4, box, [], 0.3)
    expect(x).toBe(7.6)
    expect(z).toBeCloseTo(4 + 0.4 * S)
  })
  it("stays put in a corner", () => {
    expect(steerStep([7.7, 7.7], [S, S], 0.4, box, [], 0.3)).toEqual([7.7, 7.7])
  })
  it("never ends inside furniture or outside the room (200 random steps)", () => {
    const blocked = walkBlockers()
    let at = spotOf("meja-baca").stand
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 200; i++) {
      const angle = random() * 2 * Math.PI
      at = steerStep(
        at,
        [Math.cos(angle), Math.sin(angle)],
        0.15,
        WALK_BOUNDS,
        blocked,
        ANDA_RADIUS
      )
      expect(walkable(at, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(true)
    }
  })
})

describe("nearestPlace (spec 3H tambahan §3.6)", () => {
  it("finds the place within 0.9 m", () => {
    const [x, z] = spotOf("rak").stand
    expect(nearestPlace([x + 0.5, z])).toBe("rak")
  })
  it("finds none further away", () => {
    const [x, z] = spotOf("rak").stand
    expect(nearestPlace([x + NEAR_PLACE_M + 0.05, z], NEAR_PLACE_M)).toBeNull()
  })
})
