import { renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { LobbySceneHandle } from "./LobbyScene"
import { screenToFloor } from "./scene/steer"
import { useDrive } from "./use-drive"

function setup(enabled = true) {
  const scene = { current: { drive: vi.fn(), andaAt: () => [2, 3] } }
  const onStart = vi.fn()
  const onStop = vi.fn()
  const hook = renderHook(
    (p: { enabled: boolean }) =>
      useDrive({
        scene: scene as unknown as { current: LobbySceneHandle },
        enabled: p.enabled,
        onStart,
        onStop,
      }),
    { initialProps: { enabled } }
  )
  return { scene, onStart, onStop, ...hook }
}

describe("useDrive", () => {
  it("drives the scene along the floor direction and starts once", () => {
    const { result, scene, onStart } = setup()
    result.current([0, 1], 1)
    expect(scene.current.drive).toHaveBeenCalledWith(screenToFloor([0, 1]), 1)
    result.current([1, 0], 0.5)
    expect(onStart).toHaveBeenCalledTimes(1)
  })

  it("stops the scene and says where Anda stopped, once", () => {
    const { result, scene, onStop } = setup()
    result.current([0, 1], 1)
    result.current(null, 0)
    result.current(null, 0)
    expect(scene.current.drive).toHaveBeenLastCalledWith(null, 0)
    expect(onStop).toHaveBeenCalledTimes(1)
    expect(onStop).toHaveBeenCalledWith([2, 3])
  })

  it("stops when it becomes disabled while moving", () => {
    const { result, rerender, scene, onStop } = setup()
    result.current([0, 1], 1)
    rerender({ enabled: false })
    expect(scene.current.drive).toHaveBeenLastCalledWith(null, 0)
    expect(onStop).toHaveBeenCalledTimes(1)
  })

  it("does nothing while disabled", () => {
    const { result, scene, onStart } = setup(false)
    result.current([0, 1], 1)
    expect(onStart).not.toHaveBeenCalled()
    expect(scene.current.drive).toHaveBeenCalledWith(null, 0)
  })
})
