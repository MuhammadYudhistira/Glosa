import { describe, expect, it } from "vitest"
import { RIGS, daylight, mixRig, msUntilNextMood } from "./daylight"

const at = (h: number, m = 0) => new Date(2026, 10, 7, h, m)

describe("daylight", () => {
  it.each([
    [4, 59, "night"],
    [5, 0, "day"],
    [15, 59, "day"],
    [16, 0, "dusk"],
    [18, 59, "dusk"],
    [19, 0, "night"],
    [0, 0, "night"],
    [12, 0, "day"],
  ] as const)("%i:%i is %s", (h, m, mood) => {
    expect(daylight(at(h, m))).toBe(mood)
  })
})

describe("msUntilNextMood", () => {
  it("counts to the next boundary, also past midnight", () => {
    expect(msUntilNextMood(at(15, 59))).toBe(60_000)
    expect(msUntilNextMood(at(18, 0))).toBe(3_600_000)
    expect(msUntilNextMood(at(23, 0))).toBe(6 * 3_600_000)
    expect(msUntilNextMood(at(4, 30))).toBe(30 * 60_000)
  })
})

describe("mixRig", () => {
  it("returns the ends at k = 0 and k = 1 and blends in between", () => {
    expect(mixRig(RIGS.day, RIGS.night, 0)).toEqual(RIGS.day)
    expect(mixRig(RIGS.day, RIGS.night, 1)).toEqual(RIGS.night)
    const half = mixRig(RIGS.day, RIGS.night, 0.5)
    expect(half.candles).toBeCloseTo(
      (RIGS.day.candles + RIGS.night.candles) / 2
    )
    expect(half.window.intensity).toBeCloseTo(
      (RIGS.day.window.intensity + RIGS.night.window.intensity) / 2
    )
    expect(half.background).toMatch(/^#[0-9a-f]{6}$/)
    expect(half.sky.colors[0]).toMatch(/^#[0-9a-f]{6}$/)
  })

  it("clamps k, treats NaN as 0 and never returns the shared rigs", () => {
    expect(mixRig(RIGS.day, RIGS.night, -3)).toEqual(RIGS.day)
    expect(mixRig(RIGS.day, RIGS.night, 7)).toEqual(RIGS.night)
    expect(mixRig(RIGS.day, RIGS.night, Number.NaN)).toEqual(RIGS.day)
    const copy = mixRig(RIGS.day, RIGS.night, 0)
    expect(copy).not.toBe(RIGS.day)
    expect(copy.sunPosition).not.toBe(RIGS.day.sunPosition)
    expect(copy.sky).not.toBe(RIGS.day.sky)
    expect(copy.beam.dir).not.toBe(RIGS.day.beam.dir)
    expect(mixRig(RIGS.day, RIGS.night, 1)).not.toBe(RIGS.night)
  })

  it("takes the sky's flags from the second rig from half way", () => {
    expect(mixRig(RIGS.day, RIGS.night, 0.49).sky.stars).toBe(false)
    expect(mixRig(RIGS.day, RIGS.night, 0.5).sky.stars).toBe(true)
    expect(mixRig(RIGS.day, RIGS.night, 0.5).sky.town).toBe(true)
  })

  it("keeps the numbers of the first rig at k = 0", () => {
    const same = mixRig(RIGS.dusk, RIGS.night, 0)
    for (const key of [
      "hemi",
      "sunIntensity",
      "candles",
      "fire",
      "exposure",
    ] as const) {
      expect(same[key]).toBe(RIGS.dusk[key])
    }
    expect(same.outside.glow).toBe(RIGS.dusk.outside.glow)
  })

  it("has the candles low by day and high at night", () => {
    expect(RIGS.day.candles).toBeLessThan(RIGS.dusk.candles)
    expect(RIGS.dusk.candles).toBeLessThan(RIGS.night.candles)
  })
})
