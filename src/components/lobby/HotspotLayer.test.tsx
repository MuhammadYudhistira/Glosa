import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { HotspotLayer } from "./HotspotLayer"
import { STILL_SIZE, STILL_VIEW } from "./LobbyStill"
import { lobbyHotspots } from "./lobby-data"
import { anchorOf } from "./scene/pick-volumes"
import { project } from "./scene/projection"

function renderLayer(more: Partial<Parameters<typeof HotspotLayer>[0]> = {}) {
  const onKey = vi.fn()
  const onTap = vi.fn()
  const onFocusSpot = vi.fn()
  render(
    <HotspotLayer
      hotspots={lobbyHotspots()}
      view={STILL_VIEW}
      viewport={STILL_SIZE}
      onKey={onKey}
      onTap={onTap}
      onFocusSpot={onFocusSpot}
      {...more}
    />
  )
  return { onKey, onTap, onFocusSpot }
}

describe("HotspotLayer", () => {
  it("names each of the four places by its label alone", () => {
    renderLayer()
    for (const name of [
      "Rak buku",
      "Kursi baca",
      "Meja tulis",
      "Peta bintang",
    ]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument()
    }
  })

  it("keeps the four places in tab order", () => {
    renderLayer()
    const buttons = screen.getAllByRole("button")
    expect(buttons.map((b) => b.textContent)).toEqual([
      "Rak buku",
      "Kursi baca",
      "Meja tulis",
      "Peta bintang",
    ])
  })

  it("puts each place's button at its anchor on screen", () => {
    renderLayer()
    const anchor = screen.getByRole("button", { name: "Kursi baca" })
      .parentElement as HTMLElement
    const { x, y } = project(anchorOf("meja-baca"), STILL_VIEW, STILL_SIZE)
    expect(anchor.style.left).toBe(`${x}%`)
    expect(anchor.style.top).toBe(`${y}%`)
  })

  it("draws dots only in the still image", () => {
    renderLayer()
    for (const button of screen.getAllByRole("button")) {
      expect(button).not.toHaveAttribute("data-dot")
    }
  })

  it("makes a dot of each place in the still image, and taps through it", () => {
    const { onTap } = renderLayer({ dots: true })
    const buttons = screen.getAllByRole("button")
    for (const button of buttons) expect(button).toHaveAttribute("data-dot")
    fireEvent.click(screen.getByRole("button", { name: "Meja tulis" }), {
      detail: 1,
    })
    expect(onTap).toHaveBeenCalledWith("katalog")
  })

  it("tells a press from Enter or Space (a click without a pointer)", () => {
    const { onKey, onTap } = renderLayer()
    fireEvent.click(screen.getByRole("button", { name: "Meja tulis" }), {
      detail: 0,
    })
    expect(onKey).toHaveBeenCalledWith("katalog")
    expect(onTap).not.toHaveBeenCalled()
  })

  it("shows a speech bubble above its place", () => {
    renderLayer({
      bubbles: { "meja-baca": <p>Halo dari kursi</p> },
    })
    expect(screen.getByText("Halo dari kursi")).toBeInTheDocument()
  })

  it("picks the place on focus, but not on the focus a press brings", () => {
    const { onFocusSpot } = renderLayer()
    const button = screen.getByRole("button", { name: "Meja tulis" })
    button.focus()
    expect(onFocusSpot).toHaveBeenCalledWith("katalog")
    onFocusSpot.mockClear()
    button.blur()
    fireEvent.pointerDown(button)
    button.focus()
    expect(onFocusSpot).not.toHaveBeenCalled()
  })

  it("describes only the place whose card is open", () => {
    renderLayer({ describing: { id: "peta-bintang", domId: "kartu-1" } })
    expect(
      screen.getByRole("button", { name: "Peta bintang" })
    ).toHaveAttribute("aria-describedby", "kartu-1")
    expect(
      screen.getByRole("button", { name: "Kursi baca" })
    ).not.toHaveAttribute("aria-describedby")
  })

  it("says where the focus went when a place loses it, and passes Escape on", () => {
    const onBlurSpot = vi.fn()
    const onEscape = vi.fn()
    renderLayer({ onBlurSpot, onEscape })
    const button = screen.getByRole("button", { name: "Rak buku" })
    const next = screen.getByRole("button", { name: "Peta bintang" })
    button.focus()
    fireEvent.keyDown(button, { key: "Escape" })
    expect(onEscape).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(button, { key: "Enter" })
    expect(onEscape).toHaveBeenCalledTimes(1)
    next.focus()
    expect(onBlurSpot).toHaveBeenCalledWith(next)
  })

  it("does not pick a pressed dot when the press takes focus from another place", () => {
    const { onFocusSpot } = renderLayer({ dots: true })
    const before = screen.getByRole("button", { name: "Kursi baca" })
    const pressed = screen.getByRole("button", { name: "Meja tulis" })
    before.focus()
    onFocusSpot.mockClear()
    // A press: pointerdown on the dot, then the other place blurs, then it focuses.
    fireEvent.pointerDown(pressed)
    pressed.focus()
    expect(onFocusSpot).not.toHaveBeenCalled()
  })
})
