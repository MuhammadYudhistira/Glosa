import { describe, expect, it } from "vitest"
import { INTRO_HOLD, INTRO_SECONDS, introAt, shouldPlayIntro } from "./intro"

describe("introAt (spec 3H §4.1)", () => {
  it("holds outside first", () => {
    expect(introAt(0)).toEqual({
      camera: 0,
      roofLift: 0,
      shell: 1,
      done: false,
    })
    expect(introAt(INTRO_HOLD)).toEqual({
      camera: 0,
      roofLift: 0,
      shell: 1,
      done: false,
    })
  })
  it("lifts the roof before the walls fade, and ends inside", () => {
    const early = introAt(INTRO_HOLD + 0.4)
    expect(early.roofLift).toBeGreaterThan(0)
    expect(early.shell).toBe(1)
    const end = introAt(INTRO_SECONDS)
    expect(end).toEqual({ camera: 1, roofLift: 1, shell: 0, done: true })
  })
  it("never takes longer than 3 seconds", () => {
    expect(INTRO_SECONDS).toBeLessThanOrEqual(3)
  })
  it("moves forward only", () => {
    let last = introAt(0)
    for (let t = 0.1; t <= INTRO_SECONDS; t += 0.1) {
      const now = introAt(t)
      expect(now.camera).toBeGreaterThanOrEqual(last.camera)
      expect(now.shell).toBeLessThanOrEqual(last.shell)
      last = now
    }
  })
})

describe("shouldPlayIntro", () => {
  it("plays once, on a moving room, without reduced motion", () => {
    expect(
      shouldPlayIntro({ seen: false, quality: "tinggi", reducedMotion: false })
    ).toBe(true)
    expect(
      shouldPlayIntro({ seen: false, quality: "rendah", reducedMotion: false })
    ).toBe(true)
    expect(
      shouldPlayIntro({ seen: true, quality: "tinggi", reducedMotion: false })
    ).toBe(false)
    expect(
      shouldPlayIntro({ seen: false, quality: "diam", reducedMotion: false })
    ).toBe(false)
    expect(
      shouldPlayIntro({ seen: false, quality: "tinggi", reducedMotion: true })
    ).toBe(false)
  })
})
