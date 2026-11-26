import { describe, expect, it, vi } from "vitest"
import { readAutoloadEnv, shouldAutoloadRoom } from "./room-autoload"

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

describe("readAutoloadEnv", () => {
  it("does not probe WebGL on a phone", () => {
    const getContext = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(null)
    window.matchMedia = vi.fn().mockReturnValue({ matches: false })
    const env = readAutoloadEnv()
    expect(shouldAutoloadRoom(env)).toBe(false)
    expect(getContext).not.toHaveBeenCalled()
    getContext.mockRestore()
  })
})
