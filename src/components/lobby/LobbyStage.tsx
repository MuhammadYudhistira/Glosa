import { useNavigate, useRouter, useSearch } from "@tanstack/react-router"
import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"
import { BookDetailPanel } from "@/components/lobby/BookDetailPanel"
import { ContinueSheet } from "@/components/lobby/ContinueSheet"
import { Greeting, useGreetingShown } from "@/components/lobby/Greeting"
import { Joystick } from "@/components/lobby/Joystick"
import { ShelfWelcome, ReadingHint } from "@/components/lobby/LobbyBubbles"
import {
  LobbyScene,
  type LobbySceneHandle,
} from "@/components/lobby/LobbyScene"
import { LobbyTopBar } from "@/components/lobby/LobbyTopBar"
import { PlaceCard } from "@/components/lobby/PlaceCard"
import { PlaceHint } from "@/components/lobby/PlaceHint"
import { RecentBooks } from "@/components/lobby/RecentBooks"
import {
  type HotspotModel,
  lobbyHotspots,
  summarizeLobby,
} from "@/components/lobby/lobby-data"
import {
  readPlaceHintSeen,
  useDriveHint,
  usePlaceHint,
} from "@/components/lobby/place-hint"
import { type PlaceFacts, placeStatus } from "@/components/lobby/place-status"
import {
  type RoomSnapshot,
  changesSince,
  readRoomSnapshot,
  rememberRoomSnapshot,
} from "@/components/lobby/room-memory"
import { IntroSkip } from "@/components/lobby/IntroSkip"
import { readIntroSeen, rememberIntroSeen } from "@/components/lobby/intro-seen"
import { roomSignals } from "@/components/lobby/room-signals"
import { shouldPlayIntro } from "@/components/lobby/scene/intro"
import type { Quality } from "@/components/lobby/scene/quality"
import { type HotspotId, spotOf } from "@/components/lobby/scene/layout"
import { nearestPlace } from "@/components/lobby/scene/steer"
import { useDrive } from "@/components/lobby/use-drive"
import { useDriveKeys } from "@/components/lobby/use-drive-keys"
import { useAndaSpot } from "@/components/lobby/useAndaSpot"
import { useSheetHeight } from "@/components/lobby/use-sheet-height"
import { coverHue } from "@/components/shelf/BookCover"
import { UploadPanel } from "@/components/shelf/UploadPanel"
import {
  shelfPercentage,
  useLocalShelf,
} from "@/components/shelf/useLocalShelf"
import type { Collection, ShelfBook, StorageUsage } from "@/lib/book-types"
import { useHighlights } from "@/lib/annotations/highlights-client"
import { useReadingHabit } from "@/lib/habit/habit-client"
import type { SessionUser } from "@/lib/session-types"
import { monthOf, readingDaysOfMonth } from "@/lib/star-map"
import { useFinePointer } from "@/lib/use-fine-pointer"
import { useOnline } from "@/lib/use-online"
import { useWideScreen } from "@/lib/use-wide-screen"
import { useMeetingsTotal, useWordMeetings } from "@/lib/vocab/vocab-client"
import { rememberVocabSeen, useVocabSeen } from "@/lib/vocab/vocab-seen"

/** No places: the room shows them again once the intro is over. */
const NO_PLACES: ReadonlyArray<HotspotModel> = []

/** How many highlights the writing desk's status line counts (a full page shows "20+"). */
const HIGHLIGHT_COUNT_FETCH = 20

/**
 * The lobby (spec 1D), mounted under /lobby, /shelf, /vocabulary and /settings so the 3D
 * scene stays loaded. With a popup over it (spec 1F §3): the scene pauses
 * and hides from the keyboard, and the panels step aside; only the top bar
 * stays. On phones CSS hides it all, and WebGL stays off.
 */
export function LobbyStage({
  user,
  books,
  usage,
  collections,
  offline,
  popup,
}: {
  user: SessionUser
  books: Array<ShelfBook>
  usage: StorageUsage
  /** The member's collections, for the book details' checklist. */
  collections: Array<Collection>
  offline: boolean
  /** A page (Rak Saya, Kosakata, Kebiasaan, Pengaturan) is open over the lobby. */
  popup: boolean
}) {
  const { kembali } = useSearch({ strict: false })
  // Above the popup condition: one greeting per visit, whatever opens over it.
  const greeting = useGreetingShown(kembali === 1)
  const navigate = useNavigate()
  const router = useRouter()
  const wide = useWideScreen()
  const local = useLocalShelf()
  const habit = useReadingHabit()
  const online = useOnline()
  const fine = useFinePointer()
  const words = useWordMeetings()
  const pageRef = useRef<HTMLDivElement>(null)
  const statusId = useId()
  const highlights = useHighlights(HIGHLIGHT_COUNT_FETCH, online && !offline)
  const summary = useMemo(() => summarizeLobby(books), [books])
  const meetingsTotal = useMeetingsTotal()
  const vocabSeen = useVocabSeen()
  useEffect(() => {
    // No record yet: this visit becomes the starting point, the lamp stays off.
    if (meetingsTotal !== null && vocabSeen === null) {
      rememberVocabSeen(meetingsTotal)
    }
  }, [meetingsTotal, vocabSeen])
  const signals = useMemo(
    () =>
      roomSignals({
        days: habit.days,
        today: habit.today,
        meetingsTotal,
        vocabSeen,
        trolley: summary.trolley.length,
      }),
    [habit.days, habit.today, meetingsTotal, vocabSeen, summary.trolley.length]
  )
  const hotspots = useMemo(() => lobbyHotspots(), [])
  const gallery = useMemo(
    () =>
      summary.finished.map((book) => ({
        id: book.id,
        coverUrl: book.coverUrl,
        hue: coverHue(book.title),
      })),
    [summary]
  )
  // Every book's cover colour, the newest added first, for the bookcase.
  const shelves = useMemo(
    () =>
      [...books]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((book) => coverHue(book.title)),
    [books]
  )
  // This month's reading days: the stars on the map (spec 3H §3.5).
  const stars = useMemo(() => {
    const dates = readingDaysOfMonth(habit.days, habit.today)
    const today = Number(habit.today.slice(8, 10))
    return { dates, today: dates.includes(today) ? today : null }
  }, [habit.days, habit.today])
  const [anda, moveAnda] = useAndaSpot()
  const sceneRef = useRef<LobbySceneHandle>(null)
  const skipIntro = useCallback(() => sceneRef.current?.skipIntro(), [])

  const searchRef = useRef<HTMLInputElement>(null)
  // What had the focus when a book was picked; "Tutup detail" returns there.
  const openerRef = useRef<HTMLElement | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [readingHint, setReadingHint] = useState(false)
  const [sceneLive, setSceneLive] = useState(false)
  /** The draw quality the scene settled on; null until it is known. */
  const [sceneQuality, setSceneQuality] = useState<Quality | null>(null)
  /** The exterior intro is playing: the places stay inert (spec 3H §4.1). */
  const [introPlaying, setIntroPlaying] = useState(false)
  /** Whether the intro has been decided on (played or not) for this visit. */
  const [introChecked, setIntroChecked] = useState(false)
  // Over, or never to play: until it is decided on, a known quality means the
  // check is about to run, and nothing of the room at rest starts before it.
  const introOver = !introPlaying && (sceneQuality === null || introChecked)
  /** The place whose name card is open (spec 3G §3.1, §3.3). */
  const [chosen, setChosen] = useState<HotspotId | null>(null)
  /** The place Anda is on the way to: it stays lit until its page opens (spec 3G §4). */
  const [lit, setLit] = useState<HotspotId | null>(null)
  /** The place under the mouse cursor (spec 3G §3.2). */
  const [hovered, setHovered] = useState<HotspotId | null>(null)
  // A tap handed down earlier still sees the card open now (like `running`).
  const chosenNow = useRef<HotspotId | null>(null)
  useEffect(() => {
    chosenNow.current = chosen
  }, [chosen])
  /** The open card came from stopping near a place, not from a tap or the keyboard (spec 3H tambahan §3.6). */
  const near = useRef(false)
  useEffect(() => {
    if (chosen === null) near.current = false
  }, [chosen])
  /** Anda was driven away from the place being walked to: its page must not open. */
  const aborted = useRef(false)

  // A popup opening closes the book's details, or they would come back after
  // it and take its focus. A book picked over a popup stays: popup was on.
  const [wasPopup, setWasPopup] = useState(popup)
  if (wasPopup !== popup) {
    setWasPopup(popup)
    if (popup) setSelectedId(null)
  }
  const selected = books.find((book) => book.id === selectedId) ?? null
  const refresh = () => void router.invalidate()
  const select = (book: ShelfBook) => {
    const active = document.activeElement
    openerRef.current = active instanceof HTMLElement ? active : null
    setSelectedId(book.id)
    // The details belong to the lobby: a popup over it closes (spec 1F §4.4).
    if (popup) void navigate({ to: "/lobby" })
  }
  // A search result is gone once picked: then the focus goes to the search.
  const closeDetail = () => {
    setSelectedId(null)
    const opener = openerRef.current
    if (opener?.isConnected && opener !== document.body) opener.focus()
    else searchRef.current?.focus()
  }
  const onDeleted = (book: ShelfBook) => {
    if (book.id === selectedId) {
      setSelectedId(null)
      searchRef.current?.focus()
    }
    refresh()
  }

  /** Whether Anda is on the way to a hotspot or doing its activity. */
  const running = useRef(false)
  // True while a page covers the lobby or once it is gone: a popup or a
  // page opened during the activity ends it (the scene pauses or goes), and
  // the tapped hotspot's page must not open over it.
  // The scene pauses behind a popup.
  const paused = popup
  // WebGL starts once the lobby shows (a page opened first on a phone hides
  // it) and then stays, only paused behind a page: coming back finds the
  // room as it was left, with no reload and no poster in between.
  const [started3d, setStarted3d] = useState(!popup || wide)
  if (!started3d && (!popup || wide)) setStarted3d(true)
  // Whatever covers the scene closes the card and puts the light out, or
  // they would come back after it (a popup).
  const [wasPaused, setWasPaused] = useState(paused)
  if (wasPaused !== paused) {
    setWasPaused(paused)
    if (paused) {
      setChosen(null)
      setHovered(null)
    }
  }
  const covered = useRef(paused)
  useEffect(() => {
    covered.current = paused
    return () => {
      covered.current = true
    }
  }, [paused])
  const habitKnown = habit.status === "ready" || habit.status === "stale"
  const facts = useMemo<PlaceFacts>(
    () => ({
      lastRead: summary.lastRead
        ? {
            title: summary.lastRead.title,
            percent: shelfPercentage(summary.lastRead, local),
          }
        : null,
      books: books.length,
      trolley: summary.trolley.length,
      savedWords: Object.keys(words).length,
      monthDays: habitKnown ? stars.dates.length : null,
      highlights:
        highlights.state.status === "ready"
          ? {
              count: highlights.state.highlights.length,
              more: highlights.state.highlights.length >= HIGHLIGHT_COUNT_FETCH,
            }
          : null,
    }),
    [summary, books.length, local, words, habitKnown, stars, highlights.state]
  )
  // Behind a popup nothing is picked or lit.
  const cardId = paused ? null : chosen
  const hint = usePlaceHint({
    live: sceneLive && introOver,
    popup,
    picked: chosen !== null || hovered !== null,
  })
  const highlight = paused ? null : (lit ?? hovered ?? cardId)

  // Driving Anda (spec 3H tambahan §3): W A S D with a mouse, the stick on a
  // phone, where the room moves and nothing covers it.
  const driveEnabled =
    sceneLive &&
    sceneQuality !== null &&
    sceneQuality !== "diam" &&
    !paused &&
    !introPlaying
  const driveHint = useDriveHint({
    fine,
    placeHintDone: !hint.shown && readPlaceHintSeen(),
    live: sceneLive && introOver,
    popup,
  })
  const drive = useDrive({
    scene: sceneRef,
    enabled: driveEnabled,
    onStart: () => {
      // The walk to a place under way ends (its page does not open), and a
      // card that came from standing near a place goes.
      if (running.current) aborted.current = true
      if (near.current) {
        near.current = false
        setChosen(null)
      }
      setReadingHint(false)
      driveHint.end()
    },
    onStop: (at) => {
      moveAnda(at)
      // Stopped because a page covers the room: no card to come back after it.
      if (!driveEnabled) return
      const id = nearestPlace(at)
      if (!id) return
      // A card chosen by tap or focus is not a proximity card: stopping by the
      // same place leaves it as it is; another place's card replaces it.
      if (
        chosenNow.current !== null &&
        !near.current &&
        id === chosenNow.current
      ) {
        return
      }
      setChosen(id)
      near.current = true
    },
  })
  const forgetKeys = useDriveKeys({
    enabled: driveEnabled && fine,
    onChange: (screen) => drive(screen, screen ? 1 : 0),
  })
  // Enter opens the page of the card that stopping near a place brought up.
  const onEnter = useRef<(event: KeyboardEvent) => void>(() => undefined)
  useEffect(() => {
    onEnter.current = (event) => {
      if (event.key !== "Enter" || event.repeat) return
      if (!cardId || !near.current || !fine) return
      const { target } = event
      if (
        target instanceof Element &&
        target.closest("input, textarea, select, button, a, [contenteditable]")
      ) {
        return
      }
      event.preventDefault()
      void activate(cardId, { keyboard: true })
    }
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onEnter.current(event)
    window.addEventListener("keydown", listen)
    return () => window.removeEventListener("keydown", listen)
  }, [])
  useSheetHeight(
    pageRef,
    `${popup}:${summary.lastRead?.id ?? ""}:${books.length === 0}`
  )
  // What changed since the last visit on this device plays once, when the
  // member first sees the live room (spec 3F §4A.2). Every input of the
  // snapshot must be known first: the habit (or this device's copy of it)
  // and the words' meetings. The books come from the route's loader, so
  // they are there from the start.
  const room = useMemo<RoomSnapshot>(
    () => ({
      ...signals,
      stars: stars.dates.length,
      month: monthOf(habit.today),
      // All finished books, not only those on the gallery: a new one still
      // arrives in the first slot when the gallery is full.
      finished: summary.finishedCount,
    }),
    [signals, stars.dates.length, habit.today, summary.finishedCount]
  )
  const roomKnown =
    (habit.status === "ready" || habit.status === "stale") &&
    meetingsTotal !== null
  // Seen: the live 3D room, not behind a popup.
  const roomSeen = sceneLive && !paused && roomKnown && introOver
  const momentsPlayed = useRef(false)
  useEffect(() => {
    if (!roomSeen) return
    if (!momentsPlayed.current) {
      momentsPlayed.current = true
      const before = readRoomSnapshot()
      const changes = changesSince(before, room)
      if (before && changes.length > 0) {
        sceneRef.current?.playMoments(before, changes)
      }
      // Anda waves once the room is first seen (spec 3H lanjutan §3.3); a moment playing holds it.
      sceneRef.current?.react("lambai")
    }
    // Kept up to date while the visit lasts: what changes in view now is
    // not played again next time.
    rememberRoomSnapshot(room)
  }, [roomSeen, room])

  // The intro plays once per device, when the live room is first seen, with
  // its quality known (spec 3H §4.1). It is remembered as it starts: a reload
  // in the middle does not play it again.
  useEffect(() => {
    if (!sceneLive || popup || sceneQuality === null || introChecked) {
      return
    }
    setIntroChecked(true)
    const play = shouldPlayIntro({
      seen: readIntroSeen(),
      quality: sceneQuality,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches,
    })
    rememberIntroSeen()
    if (!play) return
    setIntroPlaying(true)
    void (sceneRef.current?.playIntro() ?? Promise.resolve())
      .catch(() => undefined)
      .finally(() => setIntroPlaying(false))
  }, [sceneLive, popup, sceneQuality])
  // The scene going away (it is disposed) ends the intro with it.
  useEffect(() => {
    if (!sceneLive) setIntroPlaying(false)
  }, [sceneLive])

  /** The hotspot tapped during the activity, whose page opens instead. */
  const newer = useRef<HotspotId | null>(null)
  /** The hotspot Anda is on the way to. */
  const target = useRef<HotspotId | null>(null)

  /** Anda walks over and does the activity, then the page opens (spec 3F §4A.1; replaces 1D §5.1). */
  async function activate(id: HotspotId, how: { keyboard: boolean }) {
    // A tap on a place ends the driving: the walk there takes over, and the next
    // key press or drag drives afresh (which then aborts this walk).
    forgetKeys()
    drive(null, 0)
    // A second tap while Anda is on the way: skip to the page (spec 3F §4A.1).
    if (running.current) {
      // Another hotspot: its page opens instead of the first one's.
      newer.current = id === target.current ? null : id
      sceneRef.current?.skip()
      setLit(id)
      return
    }
    moveAnda(spotOf(id).stand)
    setReadingHint(false)
    setChosen(null)
    near.current = false
    // From the keyboard the page opens at once and Anda is in the activity's
    // pose at once (spec 3F §4A.1): no walk, no activity, nothing awaited.
    if (how.keyboard) {
      void sceneRef.current
        ?.perform(id, { instant: true })
        .catch(() => undefined)
    } else if (sceneRef.current) {
      running.current = true
      target.current = id
      aborted.current = false
      setLit(id)
      newer.current = null
      try {
        await sceneRef.current.perform(id)
      } catch (error) {
        // The scene failed under Anda (it is gone, or going): no page.
        console.warn(`Anda's activity at "${id}" failed`, error)
        return
      } finally {
        running.current = false
        setLit(null)
      }
      // Driven away during the await (the ref changes under the compiler).
      if (aborted.current as boolean) {
        aborted.current = false
        return
      }
      // Set by a tap during the await, which the compiler cannot see.
      const next = (newer.current as HotspotId | null) ?? id
      newer.current = null
      if (covered.current) return
      open(next)
      return
    }
    open(id)
  }

  /** A tap on the scene (spec 3G §3.1, §3.2): a card on a phone, the page at once with a mouse. */
  function tapPlace(id: HotspotId | null) {
    if (paused) return
    near.current = false
    // While Anda is on the way every tap on a place skips; the last decides (spec 3F §4A.1).
    if (running.current) {
      if (id) void activate(id, { keyboard: false })
      return
    }
    if (id === null) {
      setChosen(null)
      return
    }
    if (fine || chosenNow.current === id) {
      void activate(id, { keyboard: false })
      return
    }
    setChosen(id)
  }

  /** A focus that hands the keyboard back to a place: its card stays closed. */
  const quietFocus = useRef(false)
  /**
   * Focus left a place or its card (spec 3G §3.3): the card goes with it,
   * unless the focus went to a place or the card. Nowhere (another window,
   * or a press on what takes no focus, like a button in Safari) is no leave:
   * the press may be on the card's Buka.
   */
  function focusLeft(next: EventTarget | null) {
    if (!(next instanceof Element)) return
    if (next.closest(".lobby-hotspot, .lobby-card")) return
    setChosen(null)
  }
  /** Escape in the card: it closes, and the keyboard goes back to its place. */
  function closeCard() {
    const place = [
      ...(pageRef.current?.querySelectorAll<HTMLElement>(".lobby-hotspot") ??
        []),
    ].find((button) => button.getAttribute("aria-describedby") === statusId)
    quietFocus.current = true
    try {
      place?.focus()
    } finally {
      quietFocus.current = false
    }
    setChosen(null)
  }

  /** What each hotspot opens (spec 3H §3.4). */
  function open(id: HotspotId) {
    if (id === "meja-baca") {
      if (summary.lastRead) {
        void navigate({
          to: "/read/$bookId",
          params: { bookId: summary.lastRead.id },
        })
      } else {
        setReadingHint(true)
      }
    } else if (id === "rak") void navigate({ to: "/shelf" })
    else if (id === "katalog") {
      void navigate({ to: "/vocabulary", search: { buku: undefined } })
    } else void navigate({ to: "/habits" })
  }

  // Behind a popup the scene says nothing: its words would repeat the page's.
  const bubbles: Partial<Record<HotspotId, ReactNode>> = {}
  if (!popup && readingHint) bubbles["meja-baca"] = <ReadingHint />

  // One element for every mode, so switching never remounts the WebGL scene.
  return (
    <div
      className="lobby-page"
      ref={pageRef}
      role={popup ? undefined : "main"}
      data-popup={popup ? "" : undefined}
    >
      {!popup && <h1 className="sr-only">Ruang baca</h1>}
      <div
        className="contents"
        inert={popup}
        aria-hidden={popup ? "true" : undefined}
      >
        <LobbyScene
          ref={sceneRef}
          hotspots={introPlaying ? NO_PLACES : hotspots}
          gallery={gallery}
          stars={stars}
          signals={signals}
          shelves={shelves}
          anda={anda}
          bubbles={bubbles}
          highlight={highlight}
          onActivate={(id, how) => void activate(id, how)}
          onTap={tapPlace}
          onCameraGesture={() => setChosen(null)}
          onHover={setHovered}
          onFocusPlace={(id) => {
            // While Anda is on the way the walk decides, not the focus.
            if (!paused && !running.current && !quietFocus.current) {
              near.current = false
              setChosen(id)
            }
          }}
          onLeavePlace={focusLeft}
          onEscapePlace={() => setChosen(null)}
          describing={cardId ? { id: cardId, domId: statusId } : null}
          onLiveChange={setSceneLive}
          onQualityChange={setSceneQuality}
          paused={paused}
          allow3d={started3d}
        />
      </div>
      <LobbyTopBar
        user={user}
        books={books}
        onSelect={select}
        searchRef={searchRef}
        className="hidden lg:flex"
      />
      {!popup && (
        <>
          <div className="lobby-notices lobby-overlay">
            {greeting && <Greeting name={user.displayName} />}
            {offline && (
              <output className="lobby-notice">
                Kamu sedang offline. Rak ditampilkan dari salinan terakhir di
                perangkat ini.
              </output>
            )}
          </div>
          {/* Each panel has its own corner, like mockups/lobi.html. */}
          <aside
            aria-label="Panel ruang baca"
            className="lobby-side lobby-overlay"
          >
            {selected && (
              <BookDetailPanel
                book={selected}
                local={local}
                collections={collections}
                offline={offline}
                onClose={closeDetail}
                onChanged={refresh}
                onDeleted={onDeleted}
                className="lobby-at-detail"
              />
            )}
            {/* An empty shelf's greeting has its own "Bawa buku"; phones
                greet in the sheet. */}
            {books.length === 0 && (
              <ShelfWelcome
                className="lobby-at-recent lobby-welcome"
                onBring={() => setUploading(true)}
              />
            )}
            <RecentBooks
              books={summary.recent}
              local={local}
              onSelect={select}
              className="lobby-at-recent"
            />
          </aside>
          <ContinueSheet
            key={summary.lastRead?.id}
            book={summary.lastRead}
            empty={books.length === 0}
            local={local}
            collections={collections}
            offline={offline}
            onChanged={refresh}
            onDeleted={onDeleted}
          />
          {introPlaying && <IntroSkip onSkip={skipIntro} />}
          {hint.shown && !cardId && <PlaceHint fine={fine} onDone={hint.end} />}
          {driveHint.shown && !hint.shown && !cardId && (
            <PlaceHint
              text="Tekan W A S D untuk berjalan"
              onDone={driveHint.end}
            />
          )}
          {driveEnabled && !fine && <Joystick onChange={drive} />}
          {cardId && (
            <PlaceCard
              name={hotspots.find((spot) => spot.id === cardId)?.label ?? ""}
              status={placeStatus(cardId, facts)}
              statusId={statusId}
              onOpen={(how) => void activate(cardId, how)}
              onClose={closeCard}
              onLeave={focusLeft}
            />
          )}
        </>
      )}
      <UploadPanel open={uploading} onOpenChange={setUploading} usage={usage} />
    </div>
  )
}
