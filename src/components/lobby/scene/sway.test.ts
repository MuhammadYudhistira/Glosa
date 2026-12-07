import { describe, expect, it } from "vitest"
import { REST, atRest, robeTarget, scarfTarget, springStep } from "./sway"

const run = (target: number, seconds: number, dt = 1 / 60) => {
  let s = REST
  let peak = 0
  for (let t = 0; t < seconds; t += dt) {
    s = springStep(s, target, dt)
    peak = Math.max(peak, Math.abs(s.x))
  }
  return { s, peak }
}

describe("the scarf's and the robe's spring (spec 3H lanjutan §3.1)", () => {
  it("settles on its target", () => {
    const { s } = run(-0.35, 3)
    expect(s.x).toBeCloseTo(-0.35, 2)
    expect(atRest(s, -0.35)).toBe(true)
  })
  it("overshoots a little, not much", () => {
    const { peak } = run(-0.35, 3)
    expect(peak).toBeGreaterThan(0.35)
    expect(peak).toBeLessThan(0.35 * 1.4)
  })
  it("stays stable with a long frame", () => {
    let s = REST
    for (let i = 0; i < 20; i++) s = springStep(s, 0.3, 0.5)
    expect(Number.isFinite(s.x)).toBe(true)
    expect(Math.abs(s.x)).toBeLessThan(1)
  })
  it("is at rest when still at its target", () => {
    expect(atRest(REST)).toBe(true)
    expect(atRest({ x: 0.01, v: 0 })).toBe(false)
  })
  it("lifts the scarf off the chest and trails the robe while walking; nothing standing", () => {
    expect(scarfTarget(null, 0)).toBe(0)
    expect(robeTarget(null)).toBe(0)
    for (let p = 0; p < 7; p += 0.5) {
      expect(scarfTarget(p, 0)).toBeLessThan(-0.1)
      expect(robeTarget(p)).toBeGreaterThan(0)
      expect(robeTarget(p)).toBeLessThan(0.2)
    }
  })
})
