import { Link } from "@tanstack/react-router"
import {
  Component,
  type ReactNode,
  type RefObject,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import type { HotspotId } from "@/components/lobby/scene/layout"
import { detectEnvironment } from "@/components/lobby/scene/quality"
import { buttonVariants } from "@/components/ui/button"
import { LANDING_NOTES } from "./landing-hotspots"
import { readAutoloadEnv, shouldAutoloadRoom } from "./room-autoload"

const loadRoom = () => lazy(() => import("./Room3D"))

const FAILED = "Ruang 3D tidak bisa dibuka di perangkat ini."
/** How long the failure notice stays up. */
const ALERT_MS = 6000

class LoadGuard extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * The room behind the landing page (spec landing §3.4, §4.3): by itself on
 * capable wide screens, and on demand ("Jelajahi") everywhere.
 */
export function RoomExplorer({
  exploring,
  onExit,
  returnFocusTo,
  heroRef,
}: {
  exploring: boolean
  onExit: () => void
  returnFocusTo: RefObject<HTMLButtonElement | null>
  heroRef: RefObject<HTMLElement | null>
}) {
  const [ambient, setAmbient] = useState(false)
  const [live, setLive] = useState(false)
  const [heroVisible, setHeroVisible] = useState(true)
  const [note, setNote] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [alerting, setAlerting] = useState(false)
  // React.lazy keeps a rejected import for good: a new component per attempt.
  const [attempt, setAttempt] = useState(0)
  const Room3D = useMemo(loadRoom, [attempt])
  const exploringNow = useRef(exploring)
  exploringNow.current = exploring
  const [stillOnly, setStillOnly] = useState(false)
  const back = useRef<HTMLButtonElement>(null)
  const wasExploring = useRef(exploring)

  // Decide once, when the page is idle, whether the room plays behind the hero.
  useEffect(() => {
    const decide = () => setAmbient(shouldAutoloadRoom(readAutoloadEnv()))
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(decide, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(decide, 1500)
    return () => window.clearTimeout(id)
  }, [])

  // Pause the room while the hero is scrolled away.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) =>
      setHeroVisible(entry.isIntersecting)
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [heroRef])

  // The failure notice goes away by itself.
  useEffect(() => {
    if (!alerting) return
    const id = window.setTimeout(() => setAlerting(false), ALERT_MS)
    return () => window.clearTimeout(id)
  }, [alerting])

  // Entering: lock the page, focus Kembali; leaving: give focus back.
  useEffect(() => {
    if (exploring) {
      setNote(null)
      // A new visit tries the room again, with a fresh import.
      if (failed) {
        setFailed(false)
        setAttempt((n) => n + 1)
      }
      setAlerting(false)
      // Without WebGL there is no room to show: say so and go back to the hero.
      if (!detectEnvironment().webgl) {
        setStillOnly(true)
        setAlerting(true)
        onExit()
        return
      }
      setStillOnly(false)
      window.scrollTo({ top: 0 })
      document.documentElement.style.overflow = "hidden"
      back.current?.focus()
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") onExit()
      }
      window.addEventListener("keydown", onKeyDown)
      return () => {
        document.documentElement.style.overflow = ""
        window.removeEventListener("keydown", onKeyDown)
      }
    }
    if (wasExploring.current) returnFocusTo.current?.focus()
  }, [exploring, onExit, returnFocusTo])
  useEffect(() => {
    wasExploring.current = exploring
  }, [exploring])

  const mounted = (ambient || (exploring && !stillOnly)) && !failed
  const fail = () => {
    setFailed(true)
    setLive(false)
    // Behind the hero a failure is silent; only a visit that asked says so.
    if (exploringNow.current) {
      setAlerting(true)
      onExit()
    }
  }

  return (
    <>
      {alerting && (
        <p role="alert" className="landing-room-failed">
          {FAILED}
        </p>
      )}
      {mounted && (
        <div
          className="landing-room-layer"
          data-live={live ? "" : undefined}
          data-exploring={exploring ? "" : undefined}
        >
          <LoadGuard onFail={fail}>
            <Suspense fallback={null}>
              <Room3D
                interactive={exploring}
                paused={!exploring && !heroVisible}
                onLive={setLive}
                onFail={fail}
                onNote={(id: HotspotId) => setNote(LANDING_NOTES[id] ?? null)}
              />
            </Suspense>
          </LoadGuard>
        </div>
      )}
      {exploring && (
        <section
          className="landing-explore"
          role="region"
          aria-label="Ruang baca 3D, bisa diputar"
        >
          <button
            ref={back}
            type="button"
            className="landing-explore-button landing-explore-back"
            onClick={onExit}
          >
            <span aria-hidden="true">←</span> Kembali
          </button>
          {!live && (
            <p className="landing-explore-loading">Menyiapkan ruang baca…</p>
          )}
          {note && (
            <p role="status" className="landing-explore-note">
              {note}
            </p>
          )}
          <p className="landing-explore-hint">
            <span className="landing-only-wide">
              Seret untuk memutar ruangan · gulir untuk mendekat
            </span>
            <span className="landing-only-phone">Geser untuk memutar</span>
          </p>
          <Link
            to="/register"
            className={`${buttonVariants({ size: "lg" })} landing-explore-cta`}
          >
            Buat ruang bacamu
          </Link>
        </section>
      )}
    </>
  )
}
