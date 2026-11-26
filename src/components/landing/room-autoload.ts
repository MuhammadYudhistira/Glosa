import {
  type Quality,
  detectEnvironment,
  initialQuality,
} from "@/components/lobby/scene/quality"
import { WIDE_QUERY } from "@/lib/use-wide-screen"

export type AutoloadEnv = {
  wide: boolean
  reducedMotion: boolean
  saveData: boolean
  quality: Quality
}

/** Measured from the production build (Task 3 Step 9): 3D chunks plus models, rounded up. */
export const ROOM_DOWNLOAD_MB = 2

/** Whether the room fades in behind the hero by itself (spec landing §4.3). */
export function shouldAutoloadRoom(env: AutoloadEnv): boolean {
  return (
    env.wide && !env.reducedMotion && !env.saveData && env.quality !== "diam"
  )
}

export function readAutoloadEnv(): AutoloadEnv {
  const environment = detectEnvironment()
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection
  return {
    wide:
      typeof window.matchMedia === "function" &&
      window.matchMedia(WIDE_QUERY).matches,
    reducedMotion: environment.reducedMotion,
    saveData: connection?.saveData === true,
    quality: initialQuality(environment),
  }
}
