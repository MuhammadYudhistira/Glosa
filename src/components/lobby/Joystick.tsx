import { useRef, useState, type PointerEvent } from "react"
import type { Point2 } from "./scene/layout"

/** Below this share of the radius the stick means "stand still" (spec 3H tambahan §3.3). */
export const JOYSTICK_DEAD_ZONE = 0.15
/** How far the knob travels from the middle, in CSS pixels (the base is 88 px wide). */
const RADIUS = 44

/** A drag of (dx, dy) pixels (screen y grows down) as a screen direction and a 0..1 amount; null in the dead zone. */
export function joystickVector(
  dx: number,
  dy: number,
  radius: number
): { dir: Point2; amount: number } | null {
  const distance = Math.hypot(dx, dy)
  const reach = Math.min(1, distance / radius)
  if (reach <= JOYSTICK_DEAD_ZONE) return null
  return {
    dir: [dx / distance, -dy / distance],
    amount: Math.min(
      1,
      (reach - JOYSTICK_DEAD_ZONE) / (1 - JOYSTICK_DEAD_ZONE)
    ),
  }
}

/**
 * The thumb stick at the scene's lower left on phones (spec 3H tambahan §3.3).
 * Hidden from assistive technology: they use the invisible place buttons.
 */
export function Joystick({
  onChange,
}: {
  onChange: (screen: Point2 | null, amount: number) => void
}) {
  const centre = useRef<Point2>([0, 0])
  const active = useRef<number | null>(null)
  const [knob, setKnob] = useState<Point2>([0, 0])

  function move(event: PointerEvent<HTMLElement>) {
    let dx = event.clientX - centre.current[0]
    let dy = event.clientY - centre.current[1]
    const distance = Math.hypot(dx, dy)
    if (distance > RADIUS) {
      dx = (dx / distance) * RADIUS
      dy = (dy / distance) * RADIUS
    }
    setKnob([dx, dy])
    const v = joystickVector(dx, dy, RADIUS)
    onChange(v?.dir ?? null, v?.amount ?? 0)
  }
  function down(event: PointerEvent<HTMLElement>) {
    // A touch here is not a camera drag nor a tap on the scene.
    event.stopPropagation()
    const box = event.currentTarget.getBoundingClientRect()
    centre.current = [box.left + box.width / 2, box.top + box.height / 2]
    active.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    move(event)
  }
  function up(event: PointerEvent<HTMLElement>) {
    // Only the finger that holds the stick lets it go.
    if (active.current === null || event.pointerId !== active.current) return
    active.current = null
    setKnob([0, 0])
    onChange(null, 0)
  }

  return (
    <div
      className="lobby-joystick lobby-overlay"
      aria-hidden="true"
      onPointerDown={down}
      onPointerMove={(event) => {
        if (event.pointerId === active.current) move(event)
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
    >
      <div
        className="lobby-joystick-knob"
        style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }}
      />
    </div>
  )
}
