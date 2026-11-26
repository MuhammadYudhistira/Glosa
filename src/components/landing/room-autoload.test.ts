import { describe, expect, it } from "vitest"
import { shouldAutoloadRoom } from "./room-autoload"

const desk = {
  wide: true,
  reducedMotion: false,
  saveData: false,
  quality: "tinggi" as const,
}

describe("shouldAutoloadRoom", () => {
  it("loads the room behind the hero on a capable wide screen", () => {
    expect(shouldAutoloadRoom(desk)).toBe(true)
    expect(shouldAutoloadRoom({ ...desk, quality: "rendah" })).toBe(true)
  })

  it("waits for a tap on phones, with reduced motion, save-data or no 3D", () => {
    expect(shouldAutoloadRoom({ ...desk, wide: false })).toBe(false)
    expect(shouldAutoloadRoom({ ...desk, reducedMotion: true })).toBe(false)
    expect(shouldAutoloadRoom({ ...desk, saveData: true })).toBe(false)
    expect(shouldAutoloadRoom({ ...desk, quality: "diam" })).toBe(false)
  })
})
