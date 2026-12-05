import { type RefObject, useCallback, useEffect, useRef } from "react"
import type { LobbySceneHandle } from "./LobbyScene"
import type { Point2 } from "./scene/layout"
import { screenToFloor } from "./scene/steer"

/**
 * Drives Anda from a screen direction (the keys' or the stick's) and tells
 * when the driving starts and where it stops (spec 3H tambahan §3.5, §3.6).
 * Turning `enabled` off while moving stops it.
 */
export function useDrive({
  scene,
  enabled,
  onStart,
  onStop,
}: {
  scene: RefObject<LobbySceneHandle | null>
  enabled: boolean
  onStart: () => void
  onStop: (at: Point2) => void
}): (screen: Point2 | null, amount: number) => void {
  const moving = useRef(false)
  const callbacks = useRef({ onStart, onStop })
  useEffect(() => {
    callbacks.current = { onStart, onStop }
  })
  const drive = useCallback(
    (screen: Point2 | null, amount: number) => {
      const handle = scene.current
      if (!handle) return
      const go = enabled && screen !== null && amount > 0
      handle.drive(go ? screenToFloor(screen) : null, go ? amount : 0)
      if (go && !moving.current) {
        moving.current = true
        callbacks.current.onStart()
      } else if (!go && moving.current) {
        moving.current = false
        const at = handle.andaAt()
        if (at) callbacks.current.onStop(at)
      }
    },
    [scene, enabled]
  )
  useEffect(() => {
    if (!enabled) drive(null, 0)
  }, [enabled, drive])
  return drive
}
