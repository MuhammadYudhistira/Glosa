import { useCallback, useEffect, useRef } from "react"
import type { Point2 } from "./scene/layout"

const KEY_DIR: Partial<Record<string, Point2>> = {
  w: [0, 1],
  a: [-1, 0],
  s: [0, -1],
  d: [1, 0],
}

/** The screen direction (length 1) the held keys ask for; null when none, or when they cancel out. */
export function driveVector(keys: ReadonlySet<string>): Point2 | null {
  let x = 0
  let y = 0
  for (const key of keys) {
    const dir = KEY_DIR[key]
    if (dir) {
      x += dir[0]
      y += dir[1]
    }
  }
  const length = Math.hypot(x, y)
  return length === 0 ? null : [x / length, y / length]
}

const sameDir = (a: Point2 | null, b: Point2 | null) =>
  a === b || (a !== null && b !== null && a[0] === b[0] && a[1] === b[1])

function inField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.closest("input, textarea, select, [contenteditable]") !== null)
  )
}

/**
 * W A S D drive Anda (spec 3H tambahan §3.2). `onChange` hears the screen
 * direction whenever it changes, null when the keys are let go.
 */
export function useDriveKeys({
  enabled,
  onChange,
}: {
  enabled: boolean
  onChange: (screen: Point2 | null) => void
}): () => void {
  const held = useRef(new Set<string>())
  const last = useRef<Point2 | null>(null)
  const callback = useRef(onChange)
  useEffect(() => {
    callback.current = onChange
  })

  useEffect(() => {
    const keys = held.current
    const report = () => {
      const next = driveVector(keys)
      if (sameDir(next, last.current)) return
      last.current = next
      callback.current(next)
    }
    const release = () => {
      keys.clear()
      report()
    }
    if (!enabled) {
      release()
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      const key = event.key.toLowerCase()
      if (!(key in KEY_DIR) || inField(event.target)) return
      keys.add(key)
      report()
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (keys.delete(event.key.toLowerCase())) report()
    }
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    window.addEventListener("blur", release)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", release)
    }
  }, [enabled])
  // Forgets the held keys without telling: the driving was ended from outside,
  // so the next key press (or repeat) starts afresh.
  return useCallback(() => {
    held.current.clear()
    last.current = null
  }, [])
}
