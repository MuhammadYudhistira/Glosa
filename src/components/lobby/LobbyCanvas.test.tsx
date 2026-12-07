import { render } from "@testing-library/react"
import type { ComponentProps } from "react"
import { describe, expect, it, vi } from "vitest"
import { LobbyCanvas } from "./LobbyCanvas"
import { NEUTRAL_SIGNALS, type RoomSignals } from "./room-signals"
import type { HotspotId } from "./scene/layout"
import { ANDA_START } from "./scene/layout"
import { type Stage, createStage } from "./scene/stage"

// The real stage needs WebGL, which jsdom does not have.
const stage = vi.hoisted(() => ({
  books: 0,
  setView: vi.fn(),
  walkTo: vi.fn(),
  setPaused: vi.fn(),
  setGallery: vi.fn(),
  setStars: vi.fn(),
  setSignals: vi.fn(),
  setShelves: vi.fn(),
  setMood: vi.fn(),
  perform: vi.fn(() => Promise.resolve()),
  skip: vi.fn(),
  setHighlight: vi.fn(),
  pick: vi.fn(() => null),
  react: vi.fn(),
  tapsAnda: vi.fn(() => false),
  playMoments: vi.fn(),
  playIntro: vi.fn(() => Promise.resolve()),
  skipIntro: vi.fn(),
  drive: vi.fn(),
  andaAt: vi.fn((): [number, number] => [1, 2]),
  dispose: vi.fn(),
}))
vi.mock("./scene/stage", () => ({
  createStage: vi.fn(() => Promise.resolve(stage)),
}))

const NO_STARS = { dates: [], today: null }

function canvas(props: Partial<ComponentProps<typeof LobbyCanvas>> = {}) {
  return (
    <LobbyCanvas
      quality="tinggi"
      test={false}
      anda={ANDA_START}
      paused={false}
      gallery={[]}
      stars={NO_STARS}
      signals={NEUTRAL_SIGNALS}
      onReady={vi.fn()}
      onView={vi.fn()}
      onQuality={vi.fn()}
      onFail={vi.fn()}
      {...props}
    />
  )
}

describe("LobbyCanvas", () => {
  it("starts the stage paused behind a popup, and passes later changes on", async () => {
    const onReady = vi.fn()
    const { rerender, unmount } = render(canvas({ paused: true, onReady }))
    await vi.waitFor(() => expect(onReady).toHaveBeenCalledWith(stage))
    expect(stage.setPaused).toHaveBeenLastCalledWith(true)

    rerender(canvas({ paused: false, onReady }))
    expect(stage.setPaused).toHaveBeenLastCalledWith(false)

    unmount()
    expect(stage.dispose).toHaveBeenCalled()
  })

  it("hands the finished books to the stage, now and when they change", async () => {
    const books = [{ id: "a", coverUrl: null, hue: 120 }]
    const { rerender } = render(canvas({ gallery: books }))
    await vi.waitFor(() => expect(stage.setGallery).toHaveBeenCalledWith(books))
    const more = [...books, { id: "b", coverUrl: null, hue: 40 }]
    rerender(canvas({ gallery: more }))
    expect(stage.setGallery).toHaveBeenLastCalledWith(more)
  })

  it("hands the month's stars to the stage, now and when they change", async () => {
    const { rerender } = render(canvas({ stars: { dates: [1, 4], today: 4 } }))
    await vi.waitFor(() =>
      expect(stage.setStars).toHaveBeenCalledWith([1, 4], 4)
    )
    rerender(canvas({ stars: { dates: [1, 4, 9], today: null } }))
    expect(stage.setStars).toHaveBeenLastCalledWith([1, 4, 9], null)
  })

  it("hands the room's signals to the stage, now and on change", async () => {
    const { rerender } = render(canvas({ signals: NEUTRAL_SIGNALS }))
    await vi.waitFor(() =>
      expect(stage.setSignals).toHaveBeenCalledWith(NEUTRAL_SIGNALS)
    )
    const lit: RoomSignals = { fire: "besar", deskLamp: true, bookPile: true }
    rerender(canvas({ signals: lit }))
    expect(stage.setSignals).toHaveBeenLastCalledWith(lit)
  })

  it("hands the books' cover hues to the stage, now and on change", async () => {
    const { rerender } = render(canvas())
    await vi.waitFor(() => expect(stage.setShelves).toHaveBeenCalledWith([]))
    rerender(canvas({ shelves: [12, 200] }))
    expect(stage.setShelves).toHaveBeenLastCalledWith([12, 200])
  })

  it("passes the lit place to the stage, now and when it changes", async () => {
    const lit = (highlight: HotspotId | null) => canvas({ highlight })
    const { rerender } = render(lit("rak"))
    await vi.waitFor(() =>
      expect(stage.setHighlight).toHaveBeenCalledWith("rak")
    )
    rerender(lit(null))
    expect(stage.setHighlight).toHaveBeenLastCalledWith(null)
  })

  it("frees a stage that finishes loading after the canvas is gone", async () => {
    let finish: (value: Stage) => void = () => undefined
    vi.mocked(createStage).mockImplementationOnce(
      () => new Promise<Stage>((resolve) => (finish = resolve))
    )
    const onReady = vi.fn()
    const { unmount } = render(canvas({ onReady }))
    await vi.waitFor(() => expect(createStage).toHaveBeenCalled())
    stage.dispose.mockClear()
    unmount()
    finish(stage)
    await vi.waitFor(() => expect(stage.dispose).toHaveBeenCalled())
    expect(onReady).not.toHaveBeenCalled()
  })

  it("lets the stage start at the first view for its own size, measured when it is built", async () => {
    vi.mocked(createStage).mockClear()
    const onReady = vi.fn()
    const { unmount } = render(canvas({ onReady }))
    await vi.waitFor(() => expect(onReady).toHaveBeenCalled())
    const [options] = vi.mocked(createStage).mock.calls[0]
    expect(options.view).toBeUndefined()
    unmount()
  })

  it("falls back to the still image when the scene does not build", async () => {
    vi.mocked(createStage).mockImplementationOnce(() =>
      Promise.reject(new Error("build failed"))
    )
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined)
    const onReady = vi.fn()
    const onFail = vi.fn()
    render(canvas({ onReady, onFail }))
    await vi.waitFor(() => expect(onFail).toHaveBeenCalledTimes(1))
    expect(onReady).not.toHaveBeenCalled()
    error.mockRestore()
  })
})
