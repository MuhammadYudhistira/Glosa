import { fireEvent, renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { driveVector, useDriveKeys } from "./use-drive-keys"

describe("driveVector (spec 3H tambahan §3.2)", () => {
  it("is null with no key", () => expect(driveVector(new Set())).toBeNull())
  it("maps W A S D to screen up, left, down, right", () => {
    expect(driveVector(new Set(["w"]))).toEqual([0, 1])
    expect(driveVector(new Set(["a"]))).toEqual([-1, 0])
    expect(driveVector(new Set(["s"]))).toEqual([0, -1])
    expect(driveVector(new Set(["d"]))).toEqual([1, 0])
  })
  it("normalises diagonals", () => {
    const v = driveVector(new Set(["w", "d"]))
    expect(Math.hypot(v![0], v![1])).toBeCloseTo(1)
  })
  it("is null when opposite keys cancel", () => {
    expect(driveVector(new Set(["w", "s"]))).toBeNull()
  })
})

describe("useDriveKeys", () => {
  function setup(enabled = true) {
    const onChange = vi.fn()
    const hook = renderHook(
      (p: { enabled: boolean }) =>
        useDriveKeys({ enabled: p.enabled, onChange }),
      { initialProps: { enabled } }
    )
    return { onChange, ...hook }
  }

  it("treats W and w alike; calls on press and null on release", () => {
    const { onChange } = setup()
    fireEvent.keyDown(window, { key: "W" })
    expect(onChange).toHaveBeenLastCalledWith([0, 1])
    fireEvent.keyUp(window, { key: "w" })
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it("is ignored when disabled", () => {
    const { onChange } = setup(false)
    fireEvent.keyDown(window, { key: "w" })
    expect(onChange).not.toHaveBeenCalled()
  })

  it.each(["ctrlKey", "altKey", "metaKey"])("is ignored with %s", (mod) => {
    const { onChange } = setup()
    fireEvent.keyDown(window, { key: "w", [mod]: true })
    expect(onChange).not.toHaveBeenCalled()
  })

  it("is ignored while typing in a field", () => {
    const { onChange } = setup()
    const input = document.createElement("input")
    const area = document.createElement("textarea")
    const select = document.createElement("select")
    const editable = document.createElement("div")
    editable.setAttribute("contenteditable", "true")
    document.body.append(input, area, select, editable)
    for (const el of [input, area, select, editable]) {
      fireEvent.keyDown(el, { key: "w" })
    }
    expect(onChange).not.toHaveBeenCalled()
    for (const el of [input, area, select, editable]) el.remove()
  })

  it("lets go of every key on window blur", () => {
    const { onChange } = setup()
    fireEvent.keyDown(window, { key: "d" })
    fireEvent.blur(window)
    expect(onChange).toHaveBeenLastCalledWith(null)
    fireEvent.keyDown(window, { key: "w" })
    expect(onChange).toHaveBeenLastCalledWith([0, 1])
  })

  it("lets go when it becomes disabled while moving", () => {
    const { onChange, rerender } = setup()
    fireEvent.keyDown(window, { key: "d" })
    rerender({ enabled: false })
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it("does nothing for arrow keys", () => {
    const { onChange } = setup()
    fireEvent.keyDown(window, { key: "ArrowLeft" })
    expect(onChange).not.toHaveBeenCalled()
  })

  it("does not call again for a repeat that changes nothing", () => {
    const { onChange } = setup()
    fireEvent.keyDown(window, { key: "w" })
    fireEvent.keyDown(window, { key: "w", repeat: true })
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})
