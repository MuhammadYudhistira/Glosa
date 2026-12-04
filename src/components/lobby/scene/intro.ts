import type { Quality } from "./quality"

/** The whole intro, and how long the building is seen from outside first (spec 3H §4.1). */
export const INTRO_SECONDS = 2.8
export const INTRO_HOLD = 0.6

/** camera: 0 outside .. 1 at the room. roofLift: 0..1. shell: the front walls' opacity, 1..0. */
export type IntroFrame = {
  camera: number
  roofLift: number
  shell: number
  done: boolean
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => x * x * (3 - 2 * x)

export function introAt(t: number): IntroFrame {
  const u = clamp01((t - INTRO_HOLD) / (INTRO_SECONDS - INTRO_HOLD))
  return {
    camera: ease(u),
    roofLift: clamp01(u / 0.45) ** 2,
    shell: 1 - ease(clamp01((u - 0.25) / 0.45)),
    done: t >= INTRO_SECONDS,
  }
}

/** Once per device, where the room moves at all and motion is welcome. */
export function shouldPlayIntro(input: {
  seen: boolean
  quality: Quality
  reducedMotion: boolean
}): boolean {
  return !input.seen && input.quality !== "diam" && !input.reducedMotion
}
