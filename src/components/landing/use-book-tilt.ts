import { type RefObject, useEffect } from "react"

/** Where the book may follow the pointer (spec landing §3.3). */
export const TILT_QUERY =
  "(min-width: 1024px) and (prefers-reduced-motion: no-preference) and (pointer: fine)"

/** At most this many degrees each way. */
const MAX_TILT = 6

/**
 * Tilts the book toward the pointer by setting --tilt-x/--tilt-y (degrees)
 * on `ref`, once per animation frame; nothing where TILT_QUERY fails.
 */
export function useBookTilt(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current
    // jsdom has no matchMedia.
    if (
      !element ||
      typeof window.matchMedia !== "function" ||
      !window.matchMedia(TILT_QUERY).matches
    )
      return
    let frame = 0
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect()
        const x = (event.clientX - (box.left + box.width / 2)) / box.width
        const y = (event.clientY - (box.top + box.height / 2)) / box.height
        const clamp = (n: number) => Math.max(-1, Math.min(1, n))
        element.style.setProperty(
          "--tilt-x",
          `${(-clamp(y) * MAX_TILT).toFixed(2)}deg`
        )
        element.style.setProperty(
          "--tilt-y",
          `${(clamp(x) * MAX_TILT).toFixed(2)}deg`
        )
      })
    }
    const onLeave = () => {
      element.style.setProperty("--tilt-x", "0deg")
      element.style.setProperty("--tilt-y", "0deg")
    }
    window.addEventListener("pointermove", onMove)
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [ref])
}
