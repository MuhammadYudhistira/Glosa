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
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection
  const wide =
    typeof window.matchMedia === "function" &&
    window.matchMedia(WIDE_QUERY).matches
  const saveData = connection?.saveData === true
  // The WebGL probe is not free: skip it where the answer is already "no".
  if (!wide || saveData) {
    return { wide, reducedMotion: false, saveData, quality: "diam" }
  }
  const environment = detectEnvironment()
  return {
    wide,
    reducedMotion: environment.reducedMotion,
    saveData,
    quality: initialQuality(environment),
  }
}
