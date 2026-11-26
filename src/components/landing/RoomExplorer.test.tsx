import { act, fireEvent, render, screen } from "@testing-library/react"
import { createRef } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { RoomExplorer } from "./RoomExplorer"

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    ...rest
  }: {
    children: React.ReactNode
    to: string
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}))

const room = vi.hoisted(() => ({ broken: false, ambient: false }))

vi.mock("./room-autoload", () => ({
  readAutoloadEnv: () => ({}),
  shouldAutoloadRoom: () => room.ambient,
}))

function FakeRoom({ onLive }: { onLive: (live: boolean) => void }) {
  onLive(true)
  return <div data-testid="room-3d" />
}

// A getter, so a test can break what the lazy import resolves to.
vi.mock("./Room3D", () => ({
  get default() {
    // No component to render: React throws while rendering, like a broken chunk.
    return room.broken ? undefined : FakeRoom
  },
}))

function setup(exploring: boolean) {
  const back = createRef<HTMLButtonElement>()
  const hero = createRef<HTMLElement>()
  const onExit = vi.fn()
  const view = render(
    <>
      <header ref={hero} />
      <button ref={back}>Jelajahi</button>
      <RoomExplorer
        exploring={exploring}
        onExit={onExit}
        returnFocusTo={back}
        heroRef={hero}
      />
    </>
  )
  return { back, onExit, view }
}

describe("RoomExplorer", () => {
  beforeEach(() => {
    room.broken = false
    room.ambient = false
    window.scrollTo = vi.fn()
    // jsdom has no canvas; "no WebGL" is the honest answer here.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
  })

  it("loads nothing on a phone until exploring", () => {
    setup(false)
    expect(screen.queryByTestId("room-3d")).toBeNull()
  })

  it("opens the room, focuses Kembali and leaves on Escape", async () => {
    const { onExit } = setup(true)
    expect(await screen.findByTestId("room-3d")).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Ruang baca 3D, bisa diputar" })
    ).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Kembali/ })).toHaveFocus()
    fireEvent.keyDown(window, { key: "Escape" })
    expect(onExit).toHaveBeenCalled()
  })

  it("gives focus back to the explore button when it closes", async () => {
    const { back, view, onExit } = setup(true)
    await screen.findByTestId("room-3d")
    view.rerender(
      <>
        <header />
        <button ref={back}>Jelajahi</button>
        <RoomExplorer
          exploring={false}
          onExit={onExit}
          returnFocusTo={back}
          heroRef={{ current: null }}
        />
      </>
    )
    await act(async () => {})
    expect(back.current).toHaveFocus()
  })

  it("says so and leaves when the room cannot load", async () => {
    room.broken = true
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    const { onExit } = setup(true)
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ruang 3D tidak bisa dibuka di perangkat ini."
    )
    expect(onExit).toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it("tries again on the next explore after a failure", async () => {
    room.broken = true
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    const { back, view, onExit } = setup(true)
    expect(await screen.findByRole("alert")).toBeInTheDocument()
    const tree = (exploring: boolean) => (
      <>
        <header />
        <button ref={back}>Jelajahi</button>
        <RoomExplorer
          exploring={exploring}
          onExit={onExit}
          returnFocusTo={back}
          heroRef={{ current: null }}
        />
      </>
    )
    view.rerender(tree(false))
    room.broken = false
    view.rerender(tree(true))
    expect(await screen.findByTestId("room-3d")).toBeInTheDocument()
    expect(screen.queryByRole("alert")).toBeNull()
    consoleError.mockRestore()
  })

  it("fails silently when the room behind the hero cannot load", async () => {
    room.ambient = true
    room.broken = true
    window.requestIdleCallback = ((cb: () => void) => {
      cb()
      return 1
    }) as typeof window.requestIdleCallback
    window.cancelIdleCallback = vi.fn()
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    const { onExit } = setup(false)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(screen.queryByRole("alert")).toBeNull()
    expect(screen.queryByTestId("room-3d")).toBeNull()
    expect(onExit).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })
})
