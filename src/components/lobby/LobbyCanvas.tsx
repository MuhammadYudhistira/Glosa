import { useEffect, useRef } from "react"
import type { RoomSignals } from "./room-signals"
import type { HotspotId, Point2 } from "./scene/layout"
import type { View, Viewport } from "./scene/projection"
import type { Quality } from "./scene/quality"
import type { GalleryBook, Stage } from "./scene/stage"

/** This month's reading days, and today's date when today is one of them. */
export type StarDays = { dates: ReadonlyArray<number>; today: number | null }

/** Nothing yet: one constant, so an unset prop is not a change on every render. */
const NO_HUES: ReadonlyArray<number> = []

/**
 * The 3D scene. three.js arrives in its own chunk, loaded only here (spec 1D
 * §3.1). Any failure (no chunk offline, no WebGL) calls onFail, and the lobby
 * keeps the still image.
 */
export function LobbyCanvas({
  quality,
  test,
  anda,
  paused,
  gallery,
  stars,
  signals,
  shelves = NO_HUES,
  highlight = null,
  onReady,
  onView,
  onQuality,
  onFail,
}: {
  /** Read once, when the stage is created. */
  quality: Quality
  test: boolean
  anda: Point2
  /** Behind a popup: the stage keeps its last frame (spec 1F §4.5). */
  paused: boolean
  /** The newest finished books, for the gallery. */
  gallery: ReadonlyArray<GalleryBook>
  /** This month's reading days: the stars on the map. */
  stars: StarDays
  /** What the room shows about the member's reading. */
  signals: RoomSignals
  /** Every book's cover hue, the newest first. */
  shelves?: ReadonlyArray<number>
  /** The place whose floor ring is bright (spec 3G §3.4). */
  highlight?: HotspotId | null
  onReady: (stage: Stage) => void
  onView: (view: View, viewport: Viewport) => void
  onQuality: (quality: Quality) => void
  onFail: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const andaRef = useRef(anda)
  const pausedRef = useRef(paused)
  const galleryRef = useRef(gallery)
  const starsRef = useRef(stars)
  const signalsRef = useRef(signals)
  const shelvesRef = useRef(shelves)
  const highlightRef = useRef(highlight)
  const callbacks = useRef({ onReady, onView, onQuality, onFail })
  const initial = useRef({ quality, test })

  useEffect(() => {
    callbacks.current = { onReady, onView, onQuality, onFail }
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    import("./scene/stage")
      .then(({ createStage }) => {
        if (cancelled) return null
        // No view: the stage starts at the first view for its host's size as
        // it measures it once built, which may differ from the size now.
        return createStage({
          host,
          mode: initial.current.test ? "test" : "normal",
          quality: initial.current.quality,
          anda: andaRef.current,
          onView: (view, size) => callbacks.current.onView(view, size),
          onQuality: (next) => callbacks.current.onQuality(next),
          onLost: () => callbacks.current.onFail(),
        })
      })
      .then((stage) => {
        if (!stage) return
        // Unmounted while the models loaded: nothing may stay behind.
        if (cancelled) {
          stage.dispose()
          return
        }
        stage.setPaused(pausedRef.current)
        stage.setGallery(galleryRef.current)
        stage.setStars(starsRef.current.dates, starsRef.current.today)
        stage.setSignals(signalsRef.current)
        stage.setShelves(shelvesRef.current)
        stage.setHighlight(highlightRef.current)
        stageRef.current = stage
        callbacks.current.onReady(stage)
      })
      .catch((error: unknown) => {
        console.error("the 3D lobby could not start", error)
        if (!cancelled) callbacks.current.onFail()
      })
    return () => {
      cancelled = true
      stageRef.current?.dispose()
      stageRef.current = null
    }
  }, [])

  // "Anda" walks wherever the page sends them.
  useEffect(() => {
    andaRef.current = anda
    stageRef.current?.walkTo(anda)
  }, [anda])

  useEffect(() => {
    pausedRef.current = paused
    stageRef.current?.setPaused(paused)
  }, [paused])

  useEffect(() => {
    galleryRef.current = gallery
    stageRef.current?.setGallery(gallery)
  }, [gallery])

  useEffect(() => {
    starsRef.current = stars
    stageRef.current?.setStars(stars.dates, stars.today)
  }, [stars])

  useEffect(() => {
    signalsRef.current = signals
    stageRef.current?.setSignals(signals)
  }, [signals])

  useEffect(() => {
    shelvesRef.current = shelves
    stageRef.current?.setShelves(shelves)
  }, [shelves])

  useEffect(() => {
    highlightRef.current = highlight
    stageRef.current?.setHighlight(highlight)
  }, [highlight])

  return <div ref={hostRef} className="lobby-canvas-host" />
}
