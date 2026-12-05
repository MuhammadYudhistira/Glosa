import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { IntroSkip } from "./IntroSkip"

describe("IntroSkip", () => {
  it("skips on a press of Lewati", () => {
    const onSkip = vi.fn()
    render(<IntroSkip onSkip={onSkip} />)
    fireEvent.click(screen.getByRole("button", { name: "Lewati" }))
    expect(onSkip).toHaveBeenCalled()
  })

  it("skips on any key", () => {
    const onSkip = vi.fn()
    render(<IntroSkip onSkip={onSkip} />)
    fireEvent.keyDown(window, { key: "a" })
    expect(onSkip).toHaveBeenCalledTimes(1)
  })

  it("skips on a tap anywhere", () => {
    const onSkip = vi.fn()
    render(<IntroSkip onSkip={onSkip} />)
    fireEvent.pointerDown(window)
    expect(onSkip).toHaveBeenCalledTimes(1)
  })

  it("stops listening once it is gone", () => {
    const onSkip = vi.fn()
    const { unmount } = render(<IntroSkip onSkip={onSkip} />)
    unmount()
    fireEvent.keyDown(window, { key: "a" })
    fireEvent.pointerDown(window)
    expect(onSkip).not.toHaveBeenCalled()
  })
})
