import { fireEvent, render } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { Joystick, joystickVector } from "./Joystick"

describe("joystickVector (spec 3H tambahan §3.3)", () => {
  it("is null inside the 15% dead zone", () => {
    expect(joystickVector(5, 0, 44)).toBeNull()
  })
  it("points screen-up when dragged up (screen y grows down)", () => {
    const v = joystickVector(0, -44, 44)!
    expect(v.dir[0]).toBeCloseTo(0)
    expect(v.dir[1]).toBeCloseTo(1)
    expect(v.amount).toBeCloseTo(1)
  })
  it("caps the amount at 1 beyond the rim", () => {
    expect(joystickVector(200, 0, 44)!.amount).toBe(1)
  })
  it("rescales past the dead zone to 0..1", () => {
    const v = joystickVector(44 * 0.575, 0, 44)!
    expect(v.amount).toBeCloseTo(0.5)
  })
})

describe("Joystick", () => {
  function setup() {
    const onChange = vi.fn()
    const parent = vi.fn()
    const view = render(
      <div onPointerDown={parent}>
        <Joystick onChange={onChange} />
      </div>
    )
    const stick = view.container.querySelector<HTMLElement>(".lobby-joystick")!
    // jsdom has no layout: a base centred at (100, 100).
    stick.getBoundingClientRect = () => new DOMRect(56, 56, 88, 88)
    stick.setPointerCapture = vi.fn()
    const knob = stick.querySelector<HTMLElement>(".lobby-joystick-knob")!
    return { stick, knob, onChange, parent }
  }

  it("is hidden from assistive technology", () => {
    const { stick } = setup()
    expect(stick).toHaveAttribute("aria-hidden", "true")
  })

  it("reports a drag as direction and amount", () => {
    const { stick, onChange } = setup()
    fireEvent.pointerDown(stick, { pointerId: 1, clientX: 100, clientY: 100 })
    fireEvent.pointerMove(stick, { pointerId: 1, clientX: 100, clientY: 56 })
    const [dir, amount] = onChange.mock.calls.at(-1)!
    expect(dir[0]).toBeCloseTo(0)
    expect(dir[1]).toBeCloseTo(1)
    expect(amount).toBeCloseTo(1)
  })

  it.each(["pointerUp", "pointerCancel"] as const)(
    "%s stops and centres the knob",
    (name) => {
      const { stick, knob, onChange } = setup()
      fireEvent.pointerDown(stick, { pointerId: 1, clientX: 100, clientY: 100 })
      fireEvent.pointerMove(stick, { pointerId: 1, clientX: 144, clientY: 100 })
      expect(knob.style.transform).not.toBe("translate(0px, 0px)")
      fireEvent[name](stick, { pointerId: 1 })
      expect(onChange).toHaveBeenLastCalledWith(null, 0)
      expect(knob.style.transform).toBe("translate(0px, 0px)")
    }
  )

  it("only the pointer holding the stick lets it go", () => {
    const { stick, onChange } = setup()
    fireEvent.pointerDown(stick, { pointerId: 1, clientX: 100, clientY: 100 })
    fireEvent.pointerMove(stick, { pointerId: 1, clientX: 144, clientY: 100 })
    onChange.mockClear()
    fireEvent.pointerUp(stick, { pointerId: 2 })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.pointerUp(stick, { pointerId: 1 })
    expect(onChange).toHaveBeenLastCalledWith(null, 0)
  })

  it("does not let the press through to the scene", () => {
    const { stick, parent } = setup()
    fireEvent.pointerDown(stick, { pointerId: 1, clientX: 100, clientY: 100 })
    expect(parent).not.toHaveBeenCalled()
  })
})
