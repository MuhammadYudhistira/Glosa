import { useCallback, useEffect, useRef, useState } from "react"
import {
  LobbyScene,
  type LobbySceneHandle,
} from "@/components/lobby/LobbyScene"
import { ANDA_START, type HotspotId } from "@/components/lobby/scene/layout"
import { LANDING_HOTSPOTS } from "./landing-hotspots"

/** Where the camera drifts while the room plays behind the hero. */
const DRIFT: Array<HotspotId> = ["meja-baca", "perapian", "papan", "meja-admin"]
const DRIFT_MS = 8000

/** The reading room for visitors: no member data, label-only places. */
export default function Room3D({
  interactive,
  paused,
  onLive,
  onNote,
  onFail,
}: {
  interactive: boolean
  paused: boolean
  onLive: (live: boolean) => void
  onNote: (id: HotspotId) => void
  /** The 3D scene could not start or was lost after it mounted. */
  onFail: () => void
}) {
  const scene = useRef<LobbySceneHandle>(null)
  const [live, setLive] = useState(false)

  const liveChanged = useCallback(
    (next: boolean) => {
      setLive(next)
      onLive(next)
    },
    [onLive]
  )

  useEffect(() => {
    if (interactive || paused || !live) return
    let step = 0
    const timer = window.setInterval(() => {
      step = (step + 1) % DRIFT.length
      scene.current?.showSpot(DRIFT[step])
    }, DRIFT_MS)
    return () => window.clearInterval(timer)
  }, [interactive, paused, live])

  return (
    <div className="landing-room" inert={!interactive || undefined}>
      <LobbyScene
        ref={scene}
        hotspots={LANDING_HOTSPOTS}
        anda={ANDA_START}
        paused={paused}
        onActivate={(id) => onNote(id)}
        onTap={(id) => id && onNote(id)}
        onLiveChange={liveChanged}
        onFail={onFail}
      />
    </div>
  )
}
