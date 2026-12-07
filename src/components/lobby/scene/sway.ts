/** A damped spring for the scarf's ends and the robe's panels (spec 3H lanjutan §3.1). */
export type Spring = { x: number; v: number }

export const REST: Spring = { x: 0, v: 0 }
const STIFFNESS = 60
const DAMPING = 8
/** A long frame is cut to this, so the spring stays stable. */
const MAX_DT = 0.05
const EPS = 1e-3

/** The spring moved on by dt (semi-implicit Euler, dt capped). */
export function springStep(s: Spring, target: number, dt: number): Spring {
  const h = Math.min(MAX_DT, Math.max(0, dt))
  const v = s.v + ((target - s.x) * STIFFNESS - s.v * DAMPING) * h
  return { x: s.x + v * h, v }
}

export function atRest(s: Spring, target = 0): boolean {
  return Math.abs(s.x - target) < EPS && Math.abs(s.v) < EPS
}

/**
 * Where a scarf end swings to while walking at `phase` (null: standing): it
 * lifts off the chest (negative swings forward) and flutters with the step.
 */
export function scarfTarget(phase: number | null, i: number): number {
  return phase === null ? 0 : -0.35 + 0.18 * Math.sin(2 * phase - 0.8 + i)
}

/** Where the robe's panels trail while walking (positive: behind), a third of the scarf's. */
export function robeTarget(phase: number | null): number {
  return phase === null ? 0 : 0.12 + 0.06 * Math.sin(2 * phase - 0.8)
}
