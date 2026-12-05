import { HOTSPOT_SPOTS, type HotspotId, type Point2 } from "./layout"
import { type Box2, walkable } from "./walk"

/** How near a place's stand point Anda must stop for its name card (spec 3H tambahan §3.6). */
export const NEAR_PLACE_M = 0.9
/** Turn speed toward the way of travel, radians per second (spec 3H tambahan §3.4). */
export const TURN_SPEED = 2 * Math.PI

const S = Math.SQRT1_2

/** A screen direction (x right, y up) as a floor direction (x, z), same length. */
export function screenToFloor([x, y]: Point2): Point2 {
  // Screen-right is floor (1, -1)/√2; screen-up is floor (-1, -1)/√2 (CAMERA_OFFSET [40, 40, 40]).
  return [S * (x - y), -S * (x + y)]
}

/** One step of a steered walk: full step, else x alone, else z alone, else stay. */
export function steerStep(
  [x, z]: Point2,
  [dx, dz]: Point2,
  distance: number,
  bounds: Box2,
  blocked: ReadonlyArray<Box2>,
  radius: number
): Point2 {
  const tries: Array<Point2> = [
    [x + dx * distance, z + dz * distance],
    [x + dx * distance, z],
    [x, z + dz * distance],
  ]
  return tries.find((p) => walkable(p, bounds, blocked, radius)) ?? [x, z]
}

/** The place whose stand point is nearest `at`, within `max` metres; null when none. */
export function nearestPlace(at: Point2, max = NEAR_PLACE_M): HotspotId | null {
  let best: HotspotId | null = null
  let bestDistance = max
  for (const spot of HOTSPOT_SPOTS) {
    const d = Math.hypot(spot.stand[0] - at[0], spot.stand[1] - at[1])
    if (d <= bestDistance) {
      best = spot.id
      bestDistance = d
    }
  }
  return best
}
