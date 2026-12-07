import { FIDGETS, type Fidget, GESTURE_SECONDS } from "./gestures"

export type Rng = () => number

/** A small seeded generator (mulberry32), for tests and for nothing that must be secret. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const BLINK_MIN = 3
export const BLINK_MAX = 6
export const BLINK_SECONDS = 0.14
export const FIDGET_MIN = 10
export const FIDGET_MAX = 20
/** After this long standing idle, a stretch is twice as likely. */
export const LONG_IDLE = 60

export type Schedule = {
  /** Whether the eyes are shut at t (seconds of the stage's clock). */
  blink: (t: number) => boolean
  /** The fidget to start at t, or null; `idle`: Anda stands idle now (false starts the wait over). */
  fidget: (t: number, idle: boolean) => Fidget | null
}

/** When Anda blinks and fidgets (spec 3H lanjutan §3.4). Pure but for the generator. */
export function createSchedule(rng: Rng = Math.random): Schedule {
  const between = (min: number, max: number) => min + (max - min) * rng()
  let nextBlink: number | null = null
  let idleSince: number | null = null
  let nextFidget = 0
  let last: Fidget | null = null

  return {
    blink(t) {
      // The first call, or the blink is over (or went by while no frame ran).
      if (nextBlink === null || t >= nextBlink + BLINK_SECONDS) {
        nextBlink = t + between(BLINK_MIN, BLINK_MAX)
      }
      return t >= nextBlink
    },
    fidget(t, idle) {
      if (!idle) {
        idleSince = null
        return null
      }
      if (idleSince === null) {
        idleSince = t
        nextFidget = t + between(FIDGET_MIN, FIDGET_MAX)
      }
      if (t < nextFidget) return null
      const choices = FIDGETS.filter((f) => f !== last)
      const weight = (f: Fidget) =>
        f === "regang" && t - idleSince! >= LONG_IDLE ? 2 : 1
      const total = choices.reduce((sum, f) => sum + weight(f), 0)
      let pick = rng() * total
      let chosen = choices[0]
      for (const f of choices) {
        pick -= weight(f)
        if (pick < 0) {
          chosen = f
          break
        }
      }
      last = chosen
      nextFidget = t + GESTURE_SECONDS[chosen] + between(FIDGET_MIN, FIDGET_MAX)
      return chosen
    },
  }
}
