import "fake-indexeddb/auto"
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react"
import { useRouterState } from "@tanstack/react-router"
import type { Ref } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { coverHue } from "@/components/shelf/BookCover"
import { sherlock } from "@/components/shelf/fixtures"
import type { StorageUsage } from "@/lib/book-types"
import { ROOM_SEEN_KEY } from "@/lib/local/keys"
import type { SessionUser } from "@/lib/session-types"
import { stubWideScreen, unstubWideScreen } from "@/test/media"
import { renderWithRouter } from "@/test/router"
import { isPopupPath } from "./LobbyPopup"
import { spotOf } from "./scene/layout"
import { LobbyStage } from "./LobbyStage"
import { type RoomSnapshot, readRoomSnapshot } from "./room-memory"

type Activate = (id: string, how: { keyboard: boolean }) => void

// The real scene starts three.js; here it only shows what it was given, and
// its handle's activity ends at once unless a test says otherwise.
const scene = vi.hoisted(() => ({
  props: null as {
    paused?: boolean
    allow3d?: boolean
    onActivate?: Activate
    onTap?: (id: string | null) => void
    onCameraGesture?: () => void
    onHover?: (id: string | null) => void
    onFocusPlace?: (id: string) => void
    onLeavePlace?: (next: EventTarget | null) => void
    onEscapePlace?: () => void
    describing?: { id: string; domId: string } | null
    highlight?: string | null
    onLiveChange?: (live: boolean) => void
    onQualityChange?: (quality: string) => void
    hotspots?: ReadonlyArray<unknown>
    shelves?: ReadonlyArray<number>
    stars?: { dates: ReadonlyArray<number>; today: number | null }
    bubbles?: Record<string, unknown>
  } | null,
}))
const handle = vi.hoisted(() => ({
  perform: vi.fn((_id: string, _how?: { instant?: boolean }) =>
    Promise.resolve()
  ),
  skip: vi.fn(),
  showSpot: vi.fn(),
  playMoments: vi.fn(),
  react: vi.fn(),
  playIntro: vi.fn(() => Promise.resolve()),
  skipIntro: vi.fn(),
  drive: vi.fn(),
  andaAt: vi.fn((): [number, number] | null => null),
}))
vi.mock("./LobbyScene", async () => {
  const { useImperativeHandle } = await import("react")
  return {
    LobbyScene: (props: {
      paused?: boolean
      allow3d?: boolean
      onActivate?: Activate
      onTap?: (id: string | null) => void
      onCameraGesture?: () => void
      highlight?: string | null
      onFocusPlace?: (id: string) => void
      describing?: { id: string; domId: string } | null
      ref?: Ref<typeof handle>
    }) => {
      scene.props = props
      useImperativeHandle(props.ref, () => handle)
      // One place's button, like the real layer's: described by an open card.
      return (
        <section aria-label="Adegan ruang baca" className="lobby-scene">
          <button
            type="button"
            className="lobby-hotspot"
            aria-describedby={
              props.describing?.id === "peta-bintang"
                ? props.describing.domId
                : undefined
            }
            onFocus={() => props.onFocusPlace?.("peta-bintang")}
          >
            Tempat peta bintang
          </button>
        </section>
      )
    },
  }
})

const highlights = vi.hoisted(() => {
  const state: {
    status: string
    highlights?: Array<Record<string, unknown>>
  } = { status: "ready", highlights: [] }
  return { state }
})
vi.mock("@/lib/annotations/highlights-client", () => ({
  useHighlights: () => ({ state: highlights.state, retry: vi.fn() }),
}))

const pointer = vi.hoisted(() => ({ fine: false }))
vi.mock("@/lib/use-fine-pointer", () => ({
  useFinePointer: () => pointer.fine,
}))

// The reading habit and the words' meetings as the room's tests set them.
const habit = vi.hoisted(() => ({
  status: "ready",
  days: [] as Array<Record<string, unknown>>,
  today: "2026-11-03",
}))
vi.mock("@/lib/habit/habit-client", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useReadingHabit: () => ({
    status: habit.status,
    today: habit.today,
    days: habit.days,
    goals: { dailyGoalMinutes: null },
    summary: {
      todayDone: false,
      todaySeconds: 0,
      todayGoalSeconds: null,
      stage: "tunas",
    },
  }),
}))
const vocab = vi.hoisted((): { total: number | null } => ({ total: 0 }))
vi.mock("@/lib/vocab/vocab-client", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useMeetingsTotal: () => vocab.total,
}))

/** One page of highlights, which the writing desk's card says as "20+". */
const FULL_PAGE = 20

const member: SessionUser = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "ani@glosa.test",
  provider: "email",
  username: "anibaca",
  displayName: "Ani Baca",
  memberNo: 7,
  plan: "free",
  storageLimitBytes: 104857600,
  memberSince: "2026-10-15T00:00:00+00:00",
  onboarded: true,
}
const usage: StorageUsage = {
  usedBytes: 0,
  limitBytes: 104857600,
  plan: "free",
}

function renderStage(popup: boolean, url = popup ? "/shelf" : "/lobby") {
  return renderWithRouter(
    <LobbyStage
      collections={[]}
      user={member}
      books={[sherlock]}
      usage={usage}
      offline={false}
      popup={popup}
    />,
    url
  )
}

/** Like the _lobi layout: the popup follows the route. */
function RoutedStage() {
  const popup = useRouterState({
    select: (state) => isPopupPath(state.location.pathname),
  })
  return (
    <LobbyStage
      collections={[]}
      user={member}
      books={[sherlock]}
      usage={usage}
      offline={false}
      popup={popup}
    />
  )
}

async function pickFromSearch() {
  fireEvent.change(await screen.findByLabelText("Cari di rakmu"), {
    target: { value: "sherlock" },
  })
  await act(async () => {
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(sherlock.title) })
    )
  })
}

describe("LobbyStage", () => {
  afterEach(() => {
    vi.useRealTimers()
    unstubWideScreen()
    scene.props = null
    handle.perform.mockReset()
    handle.perform.mockImplementation(() => Promise.resolve())
    handle.skip.mockClear()
    highlights.state = { status: "ready", highlights: [] }
    handle.playMoments.mockClear()
    handle.react.mockClear()
    handle.playIntro.mockReset()
    handle.playIntro.mockImplementation(() => Promise.resolve())
    handle.skipIntro.mockReset()
    handle.drive.mockReset()
    handle.andaAt.mockReset()
    handle.andaAt.mockReturnValue(null)
    sessionStorage.clear()
    habit.status = "ready"
    habit.days = []
    habit.today = "2026-11-03"
    vocab.total = 0
    pointer.fine = false
    localStorage.clear()
  })

  describe("the intro from outside (spec 3H §4.1)", () => {
    /** A wide screen that does not ask for reduced motion (the stub says yes to every query). */
    function stubMotion(reduced: boolean) {
      stubWideScreen(true)
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        writable: true,
        value: (query: string) => ({
          matches: query.includes("reduce") ? reduced : true,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }),
      })
    }
    async function seeRoom(quality: string, reduced = false) {
      stubMotion(reduced)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onQualityChange!(quality))
      await act(async () => scene.props!.onLiveChange!(true))
    }

    it("plays once when the live room is first seen, then never again", async () => {
      await seeRoom("tinggi")
      await vi.waitFor(() => expect(handle.playIntro).toHaveBeenCalledTimes(1))
      expect(localStorage.getItem("glosa:intro-seen-v1")).toBe("1")
      cleanup()
      scene.props = null
      await seeRoom("tinggi")
      await new Promise((r) => setTimeout(r, 0))
      expect(handle.playIntro).toHaveBeenCalledTimes(1)
    })

    it("does not play with the room still or before its quality is known", async () => {
      await seeRoom("diam")
      await new Promise((r) => setTimeout(r, 0))
      expect(handle.playIntro).not.toHaveBeenCalled()
      expect(screen.queryByRole("button", { name: "Lewati" })).toBeNull()

      // Live, but no quality reported yet.
      cleanup()
      scene.props = null
      stubMotion(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onLiveChange!(true))
      await new Promise((r) => setTimeout(r, 0))
      expect(handle.playIntro).not.toHaveBeenCalled()
      expect(screen.queryByRole("button", { name: "Lewati" })).toBeNull()
    })

    it("does not play with reduced motion", async () => {
      await seeRoom("tinggi", true)
      await new Promise((r) => setTimeout(r, 0))
      expect(handle.playIntro).not.toHaveBeenCalled()
    })

    it("does not play behind a popup", async () => {
      stubWideScreen(true)
      renderStage(true)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onQualityChange!("tinggi"))
      await act(async () => scene.props!.onLiveChange!(true))
      await new Promise((r) => setTimeout(r, 0))
      expect(handle.playIntro).not.toHaveBeenCalled()
    })

    it("shows Lewati while playing; a press skips", async () => {
      let finish = () => {}
      handle.playIntro.mockImplementation(
        () => new Promise<void>((resolve) => (finish = resolve))
      )
      handle.skipIntro.mockImplementation(() => finish())
      await seeRoom("tinggi")
      fireEvent.click(await screen.findByRole("button", { name: "Lewati" }))
      expect(handle.skipIntro).toHaveBeenCalled()
      await vi.waitFor(() =>
        expect(screen.queryByRole("button", { name: "Lewati" })).toBeNull()
      )
    })

    it("keeps the places inert and the hint away while it plays", async () => {
      let finish = () => {}
      handle.playIntro.mockImplementation(
        () => new Promise<void>((resolve) => (finish = resolve))
      )
      await seeRoom("tinggi")
      await screen.findByRole("button", { name: "Lewati" })
      expect(scene.props?.hotspots).toHaveLength(0)
      expect(screen.queryByText(/untuk melihat namanya/)).toBeNull()
      await act(async () => finish())
      await vi.waitFor(() => expect(scene.props?.hotspots).toHaveLength(4))
    })

    it("holds the room's changes back until the intro is over", async () => {
      let finish = () => {}
      handle.playIntro.mockImplementation(
        () => new Promise<void>((resolve) => (finish = resolve))
      )
      const before: RoomSnapshot = {
        fire: "bara",
        deskLamp: false,
        bookPile: false,
        stars: 1,
        month: "2026-11",
        finished: 0,
      }
      localStorage.setItem(ROOM_SEEN_KEY, JSON.stringify(before))
      habit.days = [{ day: "2026-11-02", seconds: 900, goalMinutes: null }]
      await seeRoom("tinggi")
      await screen.findByRole("button", { name: "Lewati" })
      expect(handle.playMoments).not.toHaveBeenCalled()
      await act(async () => finish())
      await vi.waitFor(() => expect(handle.playMoments).toHaveBeenCalled())
    })
  })
  it("is the lobby page, with its panels and a live scene", async () => {
    stubWideScreen(true)
    renderStage(false)
    expect(await screen.findByRole("main")).toHaveClass("lobby-page")
    expect(
      screen.getByRole("heading", { name: "Ruang baca" })
    ).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Denah ruangan" })).toBeNull()
    expect(scene.props).toMatchObject({ paused: false, allow3d: true })
  })

  it("opens each of the four places' pages", async () => {
    stubWideScreen(true)
    const { router } = renderStage(false)
    await vi.waitFor(() => expect(scene.props).not.toBeNull())
    const activate = scene.props!.onActivate!
    await act(async () => activate("rak", { keyboard: true }))
    expect(router.state.location.pathname).toBe("/shelf")
    await act(async () => activate("katalog", { keyboard: true }))
    expect(router.state.location.pathname).toBe("/vocabulary")
    await act(async () => activate("peta-bintang", { keyboard: true }))
    expect(router.state.location.pathname).toBe("/habits")
  })

  it("keeps the reading chair on the lobby with a hint when no book was opened", async () => {
    stubWideScreen(true)
    const { router } = renderStage(false)
    await vi.waitFor(() => expect(scene.props).not.toBeNull())
    const activate = scene.props!.onActivate!
    // Sherlock was never opened: a hint over the chair, no page.
    await act(async () => activate("meja-baca", { keyboard: true }))
    expect(router.state.location.pathname).toBe("/lobby")
    expect(scene.props?.bubbles?.["meja-baca"]).toBeDefined()
  })

  it("opens the page after Anda's activity, at once from the keyboard, and skips on a second tap", async () => {
    stubWideScreen(true)
    let finish = () => undefined as void
    handle.perform.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve))
    )
    const { router } = renderStage(false)
    await vi.waitFor(() => expect(scene.props).not.toBeNull())
    const activate = scene.props!.onActivate!
    await act(async () => activate("peta-bintang", { keyboard: false }))
    expect(handle.perform).toHaveBeenCalledWith("peta-bintang")
    expect(router.state.location.pathname).toBe("/lobby")
    await act(async () => activate("peta-bintang", { keyboard: false }))
    expect(handle.skip).toHaveBeenCalledTimes(1)
    await act(async () => finish())
    expect(router.state.location.pathname).toBe("/habits")

    await act(async () => void router.navigate({ to: "/lobby" }))
    handle.perform.mockClear()
    // Never resolves: the page must not wait for it.
    handle.perform.mockImplementation(() => new Promise<void>(() => undefined))
    await act(async () => activate("rak", { keyboard: true }))
    expect(handle.perform).toHaveBeenCalledWith("rak", { instant: true })
    expect(router.state.location.pathname).toBe("/shelf")
  })

  it("a tap on another hotspot skips and opens the newer page only", async () => {
    stubWideScreen(true)
    let finish = () => undefined as void
    handle.perform.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve))
    )
    const { router } = renderStage(false)
    await vi.waitFor(() => expect(scene.props).not.toBeNull())
    const activate = scene.props!.onActivate!
    await act(async () => activate("peta-bintang", { keyboard: false }))
    await act(async () => activate("rak", { keyboard: false }))
    expect(handle.skip).toHaveBeenCalledTimes(1)
    expect(handle.perform).toHaveBeenCalledTimes(1)
    await act(async () => finish())
    expect(router.state.location.pathname).toBe("/shelf")
  })

  it("the last tap wins: a tap back on the running hotspot opens its page", async () => {
    stubWideScreen(true)
    let finish = () => undefined as void
    handle.perform.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve))
    )
    const { router } = renderStage(false)
    await vi.waitFor(() => expect(scene.props).not.toBeNull())
    const activate = scene.props!.onActivate!
    await act(async () => activate("peta-bintang", { keyboard: false }))
    await act(async () => activate("rak", { keyboard: false }))
    await act(async () => activate("peta-bintang", { keyboard: false }))
    await act(async () => finish())
    expect(router.state.location.pathname).toBe("/habits")
  })

  it("opens nothing over a popup that covers the scene before the activity ends", async () => {
    stubWideScreen(true)
    let finish = () => undefined as void
    handle.perform.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve))
    )
    const { router } = renderWithRouter(<RoutedStage />, "/lobby")
    await vi.waitFor(() => expect(scene.props).not.toBeNull())
    const activate = scene.props!.onActivate!
    await act(async () => activate("peta-bintang", { keyboard: false }))
    await act(() => router.navigate({ to: "/shelf" }))
    await act(async () => finish())
    expect(router.state.location.pathname).toBe("/shelf")
  })

  it("opens nothing when the lobby is gone before the activity ends", async () => {
    stubWideScreen(true)
    let finish = () => undefined as void
    handle.perform.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve))
    )
    const { router, unmount } = renderStage(false)
    await vi.waitFor(() => expect(scene.props).not.toBeNull())
    const activate = scene.props!.onActivate!
    await act(async () => activate("peta-bintang", { keyboard: false }))
    unmount()
    await act(async () => finish())
    expect(router.state.location.pathname).toBe("/lobby")
  })

  it("behind a popup keeps only a paused, hidden scene and the top bar", async () => {
    stubWideScreen(true)
    const { container } = renderStage(true)
    await screen.findByLabelText("Cari di rakmu")
    expect(screen.queryByRole("main")).toBeNull()
    expect(screen.queryByRole("heading", { name: "Ruang baca" })).toBeNull()
    expect(screen.queryByRole("heading", { name: "Denah ruangan" })).toBeNull()
    expect(scene.props).toMatchObject({ paused: true, allow3d: true })
    const wrapper = container.querySelector(".lobby-scene")?.parentElement
    expect(wrapper).toHaveAttribute("inert")
    expect(wrapper).toHaveAttribute("aria-hidden", "true")
    expect(container.querySelector(".lobby-page")).toHaveAttribute("data-popup")
  })

  it("keeps WebGL off behind a page on phones", async () => {
    stubWideScreen(false)
    renderStage(true)
    await screen.findByLabelText("Cari di rakmu")
    expect(scene.props).toMatchObject({ paused: true, allow3d: false })
  })

  it("on phones keeps the room once shown: a page over it only pauses it", async () => {
    stubWideScreen(false)
    const { router } = renderWithRouter(<RoutedStage />, "/lobby")
    await screen.findByRole("main")
    expect(scene.props).toMatchObject({ paused: false, allow3d: true })
    await act(() => router.navigate({ to: "/shelf" }))
    expect(scene.props).toMatchObject({ paused: true, allow3d: true })
    await act(() => router.navigate({ to: "/lobby" }))
    expect(scene.props).toMatchObject({ paused: false, allow3d: true })
  })

  it("gives the scene every book's cover colour, the newest added first", async () => {
    const newer = {
      ...sherlock,
      id: "22222222-2222-4222-8222-222222222222",
      title: "The Hound of the Baskervilles",
      createdAt: "2026-10-20T03:00:00+00:00",
    }
    const unsorted = {
      ...sherlock,
      id: "33333333-3333-4333-8333-333333333333",
      title: "Emma",
      genre: null,
      createdAt: "2026-10-18T03:00:00+00:00",
    }
    stubWideScreen(true)
    renderWithRouter(
      <LobbyStage
        collections={[]}
        user={member}
        books={[sherlock, unsorted, newer]}
        usage={usage}
        offline={false}
        popup={false}
      />,
      "/lobby"
    )
    await screen.findByRole("main")
    expect(scene.props?.shelves).toEqual([
      coverHue(newer.title),
      coverHue(unsorted.title),
      coverHue(sherlock.title),
    ])
  })

  it("gives the scene this month's reading days, and today when it is one", async () => {
    stubWideScreen(true)
    habit.today = "2026-11-03"
    habit.days = [
      { day: "2026-10-31", seconds: 900, goalMinutes: null },
      { day: "2026-11-01", seconds: 900, goalMinutes: null },
      { day: "2026-11-03", seconds: 900, goalMinutes: null },
      { day: "2026-11-02", seconds: 60, goalMinutes: null },
    ]
    renderStage(false)
    await screen.findByRole("main")
    expect(scene.props?.stars).toEqual({ dates: [1, 3], today: 3 })
  })

  it("gives the scene no today when today is not a reading day", async () => {
    stubWideScreen(true)
    habit.days = [{ day: "2026-11-01", seconds: 900, goalMinutes: null }]
    renderStage(false)
    await screen.findByRole("main")
    expect(scene.props?.stars).toEqual({ dates: [1], today: null })
  })

  it("greets an empty shelf, whose own button opens the upload panel", async () => {
    stubWideScreen(true)
    renderWithRouter(
      <LobbyStage
        collections={[]}
        user={member}
        books={[]}
        usage={usage}
        offline={false}
        popup={false}
      />,
      "/lobby"
    )
    const side = await screen.findByRole("complementary", {
      name: "Panel ruang baca",
    })
    expect(
      within(side).getByText("Rakmu masih kosong. Bawa buku pertamamu ke sini!")
    ).toBeInTheDocument()
    expect(
      within(side).getByRole("link", { name: "Standard Ebooks" })
    ).toBeInTheDocument()
    // Its slot holds nothing else: no recent books on an empty shelf.
    expect(
      within(side).queryByRole("heading", { name: "Baru Dibuka" })
    ).toBeNull()
    // No hotspot carries it: the labels can never cover it.
    expect(scene.props?.bubbles?.rak).toBeUndefined()
    fireEvent.click(within(side).getByRole("button", { name: "Bawa buku" }))
    expect(
      await screen.findByRole("dialog", { name: "Bawa buku ke rak" })
    ).toBeInTheDocument()
  })

  it("closes the popup when a search result is picked, and shows the book", async () => {
    stubWideScreen(true)
    const { router } = renderStage(true)
    fireEvent.change(await screen.findByLabelText("Cari di rakmu"), {
      target: { value: "sherlock" },
    })
    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: new RegExp(sherlock.title) })
      )
    })
    await vi.waitFor(() =>
      expect(router.state.location.pathname).toBe("/lobby")
    )
  })

  it("forgets the open book once a popup opens, so it does not come back after", async () => {
    stubWideScreen(true)
    const { router } = renderWithRouter(<RoutedStage />, "/lobby")
    await pickFromSearch()
    expect(
      screen.getByRole("region", { name: sherlock.title })
    ).toBeInTheDocument()

    await act(() => router.navigate({ to: "/shelf" }))
    await act(() => router.navigate({ to: "/lobby" }))
    expect(await screen.findByRole("main")).toHaveClass("lobby-page")
    expect(screen.queryByRole("region", { name: sherlock.title })).toBeNull()
  })

  it("greets once per visit: a popup closing does not bring the greeting back", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    stubWideScreen(true)
    const { router } = renderWithRouter(<RoutedStage />, "/lobby?kembali=1")
    expect(
      await screen.findByText(/Selamat datang kembali, Ani Baca/)
    ).toBeVisible()
    act(() => void vi.advanceTimersByTime(6000))
    expect(screen.queryByText(/Selamat datang kembali/)).toBeNull()
    await act(() => router.navigate({ to: "/shelf" }))
    await act(() => router.navigate({ to: "/lobby", search: { kembali: 1 } }))
    expect(await screen.findByRole("main")).toBeInTheDocument()
    expect(screen.queryByText(/Selamat datang kembali/)).toBeNull()
  })

  it("keeps the greeting's time running behind a popup, without restarting it", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    stubWideScreen(true)
    const { router } = renderWithRouter(<RoutedStage />, "/lobby?kembali=1")
    await screen.findByText(/Selamat datang kembali/)
    act(() => void vi.advanceTimersByTime(4000))
    await act(() => router.navigate({ to: "/shelf" }))
    await act(() => router.navigate({ to: "/lobby", search: { kembali: 1 } }))
    expect(await screen.findByRole("main")).toBeInTheDocument()
    expect(screen.getByText(/Selamat datang kembali/)).toBeVisible()
    act(() => void vi.advanceTimersByTime(2100))
    expect(screen.queryByText(/Selamat datang kembali/)).toBeNull()
  })

  it("still shows a book picked from the search over a popup", async () => {
    stubWideScreen(true)
    const { router } = renderWithRouter(<RoutedStage />, "/shelf")
    await pickFromSearch()
    await vi.waitFor(() =>
      expect(router.state.location.pathname).toBe("/lobby")
    )
    expect(
      await screen.findByRole("region", { name: sherlock.title })
    ).toBeInTheDocument()
  })

  describe("tap-first names (spec 3G)", () => {
    const card = () => document.querySelector<HTMLElement>(".lobby-card")

    it("shows a card on the first tap and opens the page on the second", async () => {
      stubWideScreen(false)
      const { router } = renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      const tap = scene.props!.onTap!
      await act(async () => tap("peta-bintang"))
      expect(card()).toHaveTextContent("Peta bintang")
      expect(card()).toHaveTextContent("Kebiasaan dan kilas balik bacaanmu")
      expect(scene.props!.highlight).toBe("peta-bintang")
      expect(handle.perform).not.toHaveBeenCalled()
      expect(router.state.location.pathname).toBe("/lobby")

      await act(async () => tap("peta-bintang"))
      expect(handle.perform).toHaveBeenCalledWith("peta-bintang")
      expect(card()).toBeNull()
      expect(router.state.location.pathname).toBe("/habits")
    })

    it("moves the card to another place without opening anything", async () => {
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      const tap = scene.props!.onTap!
      await act(async () => tap("peta-bintang"))
      await act(async () => tap("rak"))
      expect(card()).toHaveTextContent("Rak buku")
      expect(card()).toHaveTextContent("1 buku")
      expect(scene.props!.highlight).toBe("rak")
      expect(handle.perform).not.toHaveBeenCalled()
    })

    it("closes the card on empty space and when the camera is moved", async () => {
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onTap!("rak"))
      expect(card()).not.toBeNull()
      await act(async () => scene.props!.onTap!(null))
      expect(card()).toBeNull()
      expect(scene.props!.highlight).toBeNull()

      await act(async () => scene.props!.onTap!("rak"))
      await act(async () => scene.props!.onCameraGesture!())
      expect(card()).toBeNull()
    })

    it("opens the page from Buka", async () => {
      stubWideScreen(false)
      const { router } = renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onTap!("rak"))
      await act(async () =>
        fireEvent.click(screen.getByRole("button", { name: "Buka" }), {
          detail: 1,
        })
      )
      expect(handle.perform).toHaveBeenCalledWith("rak")
      expect(router.state.location.pathname).toBe("/shelf")
    })

    it("opens at once on a fine pointer, with no card", async () => {
      pointer.fine = true
      stubWideScreen(true)
      const { router } = renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onTap!("rak"))
      expect(card()).toBeNull()
      expect(router.state.location.pathname).toBe("/shelf")
    })

    it("skips instead of showing a card while Anda is on the way, and keeps the lit place", async () => {
      stubWideScreen(false)
      let finish = () => undefined as void
      handle.perform.mockImplementation(
        () => new Promise<void>((resolve) => (finish = resolve))
      )
      const { router } = renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () =>
        scene.props!.onActivate!("peta-bintang", { keyboard: false })
      )
      expect(scene.props!.highlight).toBe("peta-bintang")
      await act(async () => scene.props!.onTap!("rak"))
      expect(handle.skip).toHaveBeenCalledTimes(1)
      expect(card()).toBeNull()
      expect(scene.props!.highlight).toBe("rak")
      await act(async () => finish())
      expect(router.state.location.pathname).toBe("/shelf")
      expect(scene.props!.highlight).toBeNull()
    })

    it("lights the place under a mouse cursor, and nothing else", async () => {
      pointer.fine = true
      stubWideScreen(true)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onHover!("katalog"))
      expect(scene.props!.highlight).toBe("katalog")
      expect(card()).toBeNull()
      await act(async () => scene.props!.onHover!(null))
      expect(scene.props!.highlight).toBeNull()
    })

    it("shows the card on keyboard focus, on any device, and describes the button by it", async () => {
      pointer.fine = true
      stubWideScreen(true)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onFocusPlace!("peta-bintang"))
      expect(card()).toHaveTextContent("Peta bintang")
      expect(scene.props!.highlight).toBe("peta-bintang")
      const status = screen.getByText("Kebiasaan dan kilas balik bacaanmu")
      expect(scene.props!.describing).toEqual({
        id: "peta-bintang",
        domId: status.id,
      })
    })

    it("keeps the card closed for a focus while Anda is on the way", async () => {
      stubWideScreen(false)
      handle.perform.mockImplementation(
        () => new Promise<void>(() => undefined)
      )
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () =>
        scene.props!.onActivate!("peta-bintang", { keyboard: false })
      )
      await act(async () => scene.props!.onFocusPlace!("rak"))
      expect(card()).toBeNull()
    })

    it("forgets the lit place when a popup opens, so it is dark once it closes", async () => {
      pointer.fine = true
      stubWideScreen(true)
      const { router } = renderWithRouter(<RoutedStage />, "/lobby")
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onHover!("katalog"))
      expect(scene.props!.highlight).toBe("katalog")
      await act(() => router.navigate({ to: "/shelf" }))
      expect(scene.props!.highlight).toBeNull()
      await act(() => router.navigate({ to: "/lobby" }))
      expect(scene.props!.highlight).toBeNull()
    })

    it("lets the lit place go and opens nothing when Anda's activity fails", async () => {
      stubWideScreen(false)
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      handle.perform.mockImplementation(() =>
        Promise.reject(new Error("the scene went"))
      )
      const { router } = renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () =>
        scene.props!.onActivate!("peta-bintang", { keyboard: false })
      )
      expect(scene.props!.highlight).toBeNull()
      expect(router.state.location.pathname).toBe("/lobby")
      // A real scene failure is visible in the console, naming the place.
      expect(warn).toHaveBeenCalledTimes(1)
      expect(String(warn.mock.calls[0][0])).toContain("peta-bintang")
      warn.mockRestore()
      // Nothing is left running: the next tap starts afresh.
      handle.perform.mockImplementation(() => Promise.resolve())
      await act(async () =>
        scene.props!.onActivate!("rak", { keyboard: false })
      )
      expect(router.state.location.pathname).toBe("/shelf")
    })

    it("still opens the page from the keyboard when Anda's pose fails", async () => {
      stubWideScreen(false)
      handle.perform.mockImplementation(() =>
        Promise.reject(new Error("the scene went"))
      )
      const { router } = renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onActivate!("rak", { keyboard: true }))
      expect(router.state.location.pathname).toBe("/shelf")
    })

    it("shows the hint once, until a first tap, and remembers it", async () => {
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      expect(screen.queryByText(/untuk melihat namanya/)).toBeNull()
      await act(async () => scene.props!.onLiveChange!(true))
      expect(
        screen.getByText("Ketuk benda untuk melihat namanya")
      ).toBeVisible()
      await act(async () => scene.props!.onTap!("rak"))
      expect(screen.queryByText(/untuk melihat namanya/)).toBeNull()
      expect(localStorage.getItem("glosa:place-hint-seen")).toBe("1")
    })

    it("does not show the hint again on a device that has seen it", async () => {
      localStorage.setItem("glosa:place-hint-seen", "1")
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onLiveChange!(true))
      expect(screen.queryByText(/untuk melihat namanya/)).toBeNull()
    })

    it("closes the keyboard's card when focus leaves the places, but not for the card", async () => {
      pointer.fine = true
      stubWideScreen(true)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onFocusPlace!("peta-bintang"))
      expect(card()).not.toBeNull()
      // To the card's Buka, or nowhere (another window, a press on plain text): it stays.
      const open = screen.getByRole("button", { name: "Buka" })
      await act(async () => scene.props!.onLeavePlace!(open))
      await act(async () => scene.props!.onLeavePlace!(null))
      expect(card()).not.toBeNull()
      // Anywhere else: it goes, and the place's light with it.
      const other = screen.getByLabelText("Cari di rakmu")
      await act(async () => scene.props!.onLeavePlace!(other))
      expect(card()).toBeNull()
      expect(scene.props!.highlight).toBeNull()
    })

    it("closes the card when focus leaves it for something other than a place", async () => {
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onFocusPlace!("peta-bintang"))
      const open = screen.getByRole("button", { name: "Buka" })
      act(() => open.focus())
      act(() => screen.getByLabelText("Cari di rakmu").focus())
      expect(card()).toBeNull()
    })

    it("closes the card on Escape, and from the card gives the focus back to its place", async () => {
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onFocusPlace!("peta-bintang"))
      await act(async () => scene.props!.onEscapePlace!())
      expect(card()).toBeNull()

      const place = screen.getByRole("button", { name: "Tempat peta bintang" })
      act(() => place.focus())
      expect(card()).not.toBeNull()
      const open = screen.getByRole("button", { name: "Buka" })
      act(() => open.focus())
      act(() => {
        fireEvent.keyDown(open, { key: "Escape" })
      })
      expect(card()).toBeNull()
      // Back on its place, which does not open the card again.
      expect(place).toHaveFocus()
    })

    it("says on the star map's card how many days were read this month", async () => {
      // 2026-11-03 is a Tuesday: this month's reading days are 1, 2 and 3.
      habit.days = ["2026-10-31", "2026-11-01", "2026-11-02", "2026-11-03"].map(
        (day) => ({ day, seconds: 900, goalMinutes: null })
      )
      habit.days.push({ day: "2026-10-30", seconds: 60, goalMinutes: null })
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onFocusPlace!("peta-bintang"))
      expect(card()).toHaveTextContent("Peta bintang")
      expect(card()).toHaveTextContent("3 hari membaca bulan ini")
    })

    it("says the shelf's books and the books still without a genre on the bookcase's card", async () => {
      stubWideScreen(false)
      renderWithRouter(
        <LobbyStage
          collections={[]}
          user={member}
          books={[sherlock, { ...sherlock, id: "x", genre: null }]}
          usage={usage}
          offline={false}
          popup={false}
        />,
        "/lobby"
      )
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onFocusPlace!("rak"))
      expect(card()).toHaveTextContent("Rak buku")
      expect(card()).toHaveTextContent("2 buku · 1 belum diberi genre")
    })

    it("says a full page of highlights as more on the writing desk's card", async () => {
      highlights.state = {
        status: "ready",
        highlights: Array.from({ length: FULL_PAGE }, (_, i) => ({
          id: `h${i}`,
          bookId: sherlock.id,
          cfi: "epubcfi(/6/4)",
          color: "yellow",
          note: "",
          excerpt: "x",
          createdAt: "2026-10-24T08:00:00.000Z",
        })),
      }
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onFocusPlace!("katalog"))
      expect(card()).toHaveTextContent("Meja tulis")
      expect(card()).toHaveTextContent(`${FULL_PAGE}+ sorotan`)
    })

    it("takes the keyboard straight to the page and clears the card", async () => {
      stubWideScreen(false)
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onTap!("rak"))
      await act(async () => scene.props!.onActivate!("rak", { keyboard: true }))
      expect(handle.perform).toHaveBeenCalledWith("rak", { instant: true })
      expect(card()).toBeNull()
    })
  })

  describe("what changed since the last visit (spec 3F §4A.2)", () => {
    /** The room these tests show: one reading day (a small fire), Sherlock unfinished. */
    const now: RoomSnapshot = {
      fire: "kecil",
      deskLamp: false,
      bookPile: false,
      stars: 1,
      month: "2026-11",
      finished: 0,
    }
    const read = [{ day: "2026-11-02", seconds: 900, goalMinutes: null }]

    /** The scene goes (again) live, which also renders the stage with the data as set. */
    const goLive = async () => {
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onLiveChange!(false))
      await act(async () => scene.props!.onLiveChange!(true))
    }

    it("plays it once the scene is live, and remembers the room", async () => {
      stubWideScreen(true)
      habit.days = read
      const before: RoomSnapshot = { ...now, fire: "bara" }
      localStorage.setItem(ROOM_SEEN_KEY, JSON.stringify(before))
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      expect(handle.playMoments).not.toHaveBeenCalled()
      await goLive()
      expect(handle.playMoments).toHaveBeenCalledTimes(1)
      expect(handle.playMoments).toHaveBeenCalledWith(before, ["fire"])
      expect(readRoomSnapshot()).toEqual(now)

      // Once per visit: the scene going again and coming back plays nothing.
      await goLive()
      expect(handle.playMoments).toHaveBeenCalledTimes(1)
    })

    it("plays nothing on the first visit on this device, but remembers the room", async () => {
      stubWideScreen(true)
      habit.days = read
      renderStage(false)
      await goLive()
      expect(handle.playMoments).not.toHaveBeenCalled()
      expect(readRoomSnapshot()).toEqual(now)
    })

    it("waits for the habit and the words' meetings: nothing played, nothing saved before", async () => {
      stubWideScreen(true)
      habit.days = read
      habit.status = "loading"
      vocab.total = null
      const before: RoomSnapshot = { ...now, fire: "bara" }
      localStorage.setItem(ROOM_SEEN_KEY, JSON.stringify(before))
      renderStage(false)
      await goLive()
      habit.status = "ready"
      await goLive()
      expect(handle.playMoments).not.toHaveBeenCalled()
      expect(readRoomSnapshot()).toEqual(before)

      // A copy from this device (offline) is the room the member sees too.
      habit.status = "stale"
      vocab.total = 0
      await goLive()
      expect(handle.playMoments).toHaveBeenCalledWith(before, ["fire"])
      expect(readRoomSnapshot()).toEqual(now)
    })

    it("plays nothing behind a popup, where nobody sees the room", async () => {
      stubWideScreen(true)
      habit.days = read
      const before: RoomSnapshot = { ...now, fire: "bara" }
      localStorage.setItem(ROOM_SEEN_KEY, JSON.stringify(before))
      renderStage(true)
      await goLive()
      expect(handle.playMoments).not.toHaveBeenCalled()
      expect(readRoomSnapshot()).toEqual(before)
    })

    it("keeps the remembered room up to date as it changes during the visit", async () => {
      stubWideScreen(true)
      habit.days = read
      renderStage(false)
      await goLive()
      habit.days = [
        ...read,
        { day: "2026-11-03", seconds: 900, goalMinutes: null },
      ]
      await goLive()
      expect(readRoomSnapshot()).toEqual({ ...now, stars: 2 })
      expect(handle.playMoments).not.toHaveBeenCalled()
    })
  })
  describe("driving Anda (spec 3H tambahan §3)", () => {
    const card = () => document.querySelector<HTMLElement>(".lobby-card")
    const joystick = () => document.querySelector(".lobby-joystick")
    const key = (type: "keyDown" | "keyUp", name: string) =>
      act(async () => void fireEvent[type](window, { key: name }))
    /** The live room at a quality, on a screen of the given pointer. */
    async function seeRoom(o: {
      fine: boolean
      quality?: string
      popup?: boolean
    }) {
      pointer.fine = o.fine
      stubWideScreen(o.fine)
      // Not the first visit: no intro, and the place hint is over.
      localStorage.setItem("glosa:intro-seen-v1", "1")
      const view = renderStage(o.popup ?? false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () =>
        scene.props!.onQualityChange!(o.quality ?? "tinggi")
      )
      await act(async () => scene.props!.onLiveChange!(true))
      return view
    }

    it("D walks Anda; letting go beside the shelf shows its name card", async () => {
      await seeRoom({ fine: true })
      handle.andaAt.mockReturnValue([...spotOf("rak").stand])
      await key("keyDown", "d")
      const [dir, amount] = handle.drive.mock.calls.at(-1)!
      expect(dir).not.toBeNull()
      expect(amount).toBe(1)
      expect(card()).toBeNull()
      await key("keyUp", "d")
      expect(handle.drive).toHaveBeenLastCalledWith(null, 0)
      expect(card()).toHaveTextContent("Rak buku")
    })

    it("saves where Anda stopped for the session", async () => {
      await seeRoom({ fine: true })
      handle.andaAt.mockReturnValue([...spotOf("rak").stand])
      await key("keyDown", "d")
      await key("keyUp", "d")
      expect(JSON.parse(sessionStorage.getItem("glosa:lobby-anda")!)).toEqual(
        spotOf("rak").stand
      )
    })

    it("shows no card when Anda stops away from every place", async () => {
      await seeRoom({ fine: true })
      handle.andaAt.mockReturnValue([0.5, 7.5])
      await key("keyDown", "d")
      await key("keyUp", "d")
      expect(card()).toBeNull()
    })

    it("Enter opens the proximity card's page", async () => {
      const { router } = await seeRoom({ fine: true })
      handle.andaAt.mockReturnValue([...spotOf("rak").stand])
      await key("keyDown", "d")
      await key("keyUp", "d")
      await key("keyDown", "Enter")
      expect(router.state.location.pathname).toBe("/shelf")
    })

    it("moving again closes the proximity card", async () => {
      await seeRoom({ fine: true })
      handle.andaAt.mockReturnValue([...spotOf("rak").stand])
      await key("keyDown", "d")
      await key("keyUp", "d")
      expect(card()).not.toBeNull()
      await key("keyDown", "d")
      expect(card()).toBeNull()
    })

    it("does not drive behind a popup", async () => {
      await seeRoom({ fine: true, popup: true })
      handle.drive.mockClear()
      await key("keyDown", "d")
      expect(handle.drive).not.toHaveBeenCalledWith(expect.anything(), 1)
    })

    it("shows the joystick only on a coarse pointer, live, with no popup", async () => {
      await seeRoom({ fine: false })
      expect(joystick()).not.toBeNull()
      expect(joystick()).toHaveAttribute("aria-hidden", "true")
      cleanup()
      await seeRoom({ fine: true })
      expect(joystick()).toBeNull()
      cleanup()
      await seeRoom({ fine: false, popup: true })
      expect(joystick()).toBeNull()
    })

    it("has no joystick and no keys where the room is still", async () => {
      await seeRoom({ fine: false, quality: "diam" })
      expect(joystick()).toBeNull()
      cleanup()
      await seeRoom({ fine: true, quality: "diam" })
      handle.drive.mockClear()
      await key("keyDown", "d")
      expect(handle.drive).not.toHaveBeenCalledWith(expect.anything(), 1)
    })

    it("a key while Anda is on the way to a place keeps its page from opening", async () => {
      let finish = () => undefined as void
      handle.perform.mockImplementation(
        () => new Promise<void>((resolve) => (finish = resolve))
      )
      const { router } = await seeRoom({ fine: true })
      await act(async () =>
        scene.props!.onActivate!("rak", { keyboard: false })
      )
      await key("keyDown", "d")
      await act(async () => finish())
      expect(router.state.location.pathname).toBe("/lobby")
    })

    it("a tap on a place while a key is held ends the driving first, and a key then starts a fresh drive", async () => {
      const order: string[] = []
      handle.drive.mockImplementation((dir: unknown) => {
        order.push(dir === null ? "stop" : "go")
      })
      handle.perform.mockImplementation(() => {
        order.push("perform")
        return new Promise<void>(() => undefined)
      })
      const { router } = await seeRoom({ fine: true })
      await key("keyDown", "d")
      order.length = 0
      await act(async () =>
        scene.props!.onActivate!("rak", { keyboard: false })
      )
      expect(order.slice(0, 2)).toEqual(["stop", "perform"])
      expect(router.state.location.pathname).toBe("/lobby")
      // The key is still down: the next press is a fresh drive.
      order.length = 0
      await key("keyDown", "d")
      expect(order).toEqual(["go"])
    })

    it("a card chosen by tap stays when Anda stops by the same place; another place's card replaces it", async () => {
      await seeRoom({ fine: true })
      await act(async () => scene.props!.onFocusPlace!("rak"))
      handle.andaAt.mockReturnValue([...spotOf("rak").stand])
      await key("keyDown", "d")
      await key("keyUp", "d")
      expect(card()).toHaveTextContent("Rak buku")
      // Not a proximity card: moving again does not close it.
      await key("keyDown", "d")
      expect(card()).toHaveTextContent("Rak buku")
      handle.andaAt.mockReturnValue([...spotOf("katalog").stand])
      await key("keyUp", "d")
      expect(card()).not.toHaveTextContent("Rak buku")
      expect(card()).not.toBeNull()
    })

    it("a popup opening while driving shows no proximity card, but saves the spot", async () => {
      pointer.fine = true
      stubWideScreen(true)
      localStorage.setItem("glosa:intro-seen-v1", "1")
      const view = renderWithRouter(<RoutedStage />, "/lobby")
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onQualityChange!("tinggi"))
      await act(async () => scene.props!.onLiveChange!(true))
      handle.andaAt.mockReturnValue([...spotOf("rak").stand])
      await key("keyDown", "d")
      await act(async () => {
        await view.router.navigate({ to: "/shelf" })
      })
      expect(card()).toBeNull()
      expect(JSON.parse(sessionStorage.getItem("glosa:lobby-anda")!)).toEqual(
        spotOf("rak").stand
      )
      await act(async () => {
        await view.router.navigate({ to: "/lobby" })
      })
      expect(card()).toBeNull()
    })

    it("tells a mouse user about W A S D once the place hint has been seen", async () => {
      localStorage.setItem("glosa:place-hint-seen", "1")
      await seeRoom({ fine: true })
      expect(screen.getByText("Tekan W A S D untuk berjalan")).toBeVisible()
      await key("keyDown", "d")
      expect(screen.queryByText("Tekan W A S D untuk berjalan")).toBeNull()
      expect(localStorage.getItem("glosa:drive-hint-seen")).toBe("1")
    })

    it("waves once when the room is first seen", async () => {
      stubWideScreen(true)
      localStorage.setItem("glosa:intro-seen-v1", "1")
      renderStage(false)
      await vi.waitFor(() => expect(scene.props).not.toBeNull())
      await act(async () => scene.props!.onQualityChange!("tinggi"))
      await act(async () => scene.props!.onLiveChange!(true))
      await vi.waitFor(() =>
        expect(handle.react).toHaveBeenCalledWith("lambai")
      )
      expect(handle.react).toHaveBeenCalledTimes(1)
    })
  })
})
