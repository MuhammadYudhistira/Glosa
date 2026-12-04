import type { SkyLook } from "./textures"

export type Mood = "day" | "dusk" | "night"

/** The mood from the device's local clock (spec 3F §3.4). */
export function daylight(date: Date): Mood {
  const hour = date.getHours()
  if (hour >= 5 && hour < 16) return "day"
  if (hour >= 16 && hour < 19) return "dusk"
  return "night"
}

/** Milliseconds until the hour the mood next changes (05, 16 or 19 o'clock). */
export function msUntilNextMood(date: Date): number {
  const hour = date.getHours()
  const next = new Date(date)
  // 29 rolls over to 05:00 the next day.
  next.setHours(hour < 5 ? 5 : hour < 16 ? 16 : hour < 19 ? 19 : 29, 0, 0, 0)
  return next.getTime() - date.getTime()
}

type Vec3 = readonly [number, number, number]

export type LightRig = {
  background: string
  hemiSky: string
  hemiGround: string
  hemi: number
  sun: string
  sunIntensity: number
  sunPosition: Vec3
  /** TIMES.candle: the chandelier and the other candles. */
  candles: number
  /** TIMES.fire: multiplies the fire signal. */
  fire: number
  /** TIMES.win: the light the windows pour in. */
  window: { color: string; intensity: number }
  /** TIMES.beam: where the window beams fall, and how strongly. */
  beam: { dir: Vec3; color: string; strength: number }
  sky: SkyLook
  /** Used by the exterior (Task 7). */
  outside: {
    glass: readonly [string, string]
    glow: number
    bgSky: ReadonlyArray<string>
    bgOrb: readonly [number, number, number, string]
    cloud: readonly [string, string]
    moon: number
    stars: number
  }
  exposure: number
}

/**
 * The three moods, from the approved mockup's TIMES (pagi, senja, malam;
 * docs/superpowers/specs/mockups/ruang-studi-gotik.html). `sunPosition` is
 * relative to the room's centre: the mockup's numbers are relative to its
 * origin, which was its centre.
 */
export const RIGS: Record<Mood, LightRig> = {
  day: {
    background: "#b9d3e3",
    hemiSky: "#fff3e0",
    hemiGround: "#6a4a32",
    hemi: 1.45,
    sun: "#fff0d0",
    sunIntensity: 2.8,
    sunPosition: [12, 16, 10],
    candles: 0.3,
    fire: 0.6,
    window: { color: "#fff2d6", intensity: 10 },
    beam: { dir: [1, -0.72, 0.28], color: "#fff0c8", strength: 0.34 },
    sky: {
      colors: ["#6fb2ea", "#bfe1fb", "#fff4dc"],
      orb: "#fff6d0",
      orbY: 0.22,
      hill: "#5e8a6a",
      town: false,
      stars: false,
    },
    outside: {
      glass: ["#b4cde0", "#55717f"],
      glow: 0,
      bgSky: ["#5aa8e6", "#9fd0f2", "#fde7c2"],
      bgOrb: [0.66, 0.16, 26, "rgba(255,240,190,.75)"],
      cloud: ["#ffffff", "#2a2a30"],
      moon: 0,
      stars: 0,
    },
    exposure: 1.1,
  },
  dusk: {
    background: "#4a2c4e",
    hemiSky: "#ffb48a",
    hemiGround: "#2e1e24",
    hemi: 0.6,
    sun: "#ff9b5c",
    sunIntensity: 1.4,
    sunPosition: [10, 8, 14],
    candles: 1,
    fire: 1.2,
    window: { color: "#ffb27a", intensity: 8 },
    beam: { dir: [1, -0.42, -0.25], color: "#ffb27a", strength: 0.2 },
    sky: {
      colors: ["#2c2f6e", "#b3587b", "#f6a35c"],
      orb: "#ffcf8a",
      orbY: 0.7,
      hill: "#3a2a4a",
      town: true,
      stars: false,
    },
    outside: {
      glass: ["#ffc98a", "#b8562e"],
      glow: 0.75,
      bgSky: ["#2b2a66", "#8a4a7c", "#f39a5e"],
      bgOrb: [0.7, 0.6, 30, "rgba(255,170,100,.7)"],
      cloud: ["#f4b8a6", "#3a1e2a"],
      moon: 0.35,
      stars: 0.35,
    },
    exposure: 0.9,
  },
  night: {
    background: "#17122a",
    hemiSky: "#5d6cb8",
    hemiGround: "#120e18",
    hemi: 0.34,
    sun: "#9fb4ff",
    sunIntensity: 0.45,
    sunPosition: [10, 16, 9],
    candles: 1.6,
    fire: 1.7,
    window: { color: "#7f95ff", intensity: 5 },
    beam: { dir: [1, -0.8, 0.2], color: "#8fa4ff", strength: 0.16 },
    sky: {
      colors: ["#070b24", "#16214f", "#2c3568"],
      orb: "#f3ecd0",
      orbY: 0.2,
      hill: "#12142a",
      town: true,
      stars: true,
    },
    outside: {
      glass: ["#ffe09a", "#c8682a"],
      glow: 1,
      bgSky: ["#050a22", "#121c4a", "#2e3a72"],
      bgOrb: [0.66, 0.18, 22, "rgba(190,205,255,.45)"],
      cloud: ["#7c8096", "#0e1020"],
      moon: 1.5,
      stars: 1,
    },
    exposure: 0.85,
  },
}

function mixHex(a: string, b: string, k: number): string {
  const channel = (hex: string, i: number) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * k)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`
}

const mixNumber = (a: number, b: number, k: number) => a + (b - a) * k
const mixVec = (a: Vec3, b: Vec3, k: number): [number, number, number] => [
  mixNumber(a[0], b[0], k),
  mixNumber(a[1], b[1], k),
  mixNumber(a[2], b[2], k),
]
const mixPair = (
  a: readonly [string, string],
  b: readonly [string, string],
  k: number
): [string, string] => [mixHex(a[0], b[0], k), mixHex(a[1], b[1], k)]

/** A rig and every list inside it copied, so a blend never shares the rigs'. */
function copyRig(rig: LightRig): LightRig {
  return {
    ...rig,
    sunPosition: [...rig.sunPosition],
    window: { ...rig.window },
    beam: { ...rig.beam, dir: [...rig.beam.dir] },
    sky: { ...rig.sky, colors: [...rig.sky.colors] },
    outside: {
      ...rig.outside,
      glass: [...rig.outside.glass],
      bgSky: [...rig.outside.bgSky],
      bgOrb: [...rig.outside.bgOrb],
      cloud: [...rig.outside.cloud],
    },
  }
}

/**
 * A blend of two rigs, k = 0 is `a` and k = 1 is `b`. Numbers and hex colours
 * blend; what cannot (the flags and the orb's rgba) come from `b` from half way.
 */
export function mixRig(a: LightRig, b: LightRig, k: number): LightRig {
  const t = Number.isNaN(k) ? 0 : Math.min(1, Math.max(0, k))
  if (t === 0) return copyRig(a)
  if (t === 1) return copyRig(b)
  const late = t >= 0.5
  return {
    background: mixHex(a.background, b.background, t),
    hemiSky: mixHex(a.hemiSky, b.hemiSky, t),
    hemiGround: mixHex(a.hemiGround, b.hemiGround, t),
    hemi: mixNumber(a.hemi, b.hemi, t),
    sun: mixHex(a.sun, b.sun, t),
    sunIntensity: mixNumber(a.sunIntensity, b.sunIntensity, t),
    sunPosition: mixVec(a.sunPosition, b.sunPosition, t),
    candles: mixNumber(a.candles, b.candles, t),
    fire: mixNumber(a.fire, b.fire, t),
    window: {
      color: mixHex(a.window.color, b.window.color, t),
      intensity: mixNumber(a.window.intensity, b.window.intensity, t),
    },
    beam: {
      dir: mixVec(a.beam.dir, b.beam.dir, t),
      color: mixHex(a.beam.color, b.beam.color, t),
      strength: mixNumber(a.beam.strength, b.beam.strength, t),
    },
    sky: {
      colors: [
        mixHex(a.sky.colors[0], b.sky.colors[0], t),
        mixHex(a.sky.colors[1], b.sky.colors[1], t),
        mixHex(a.sky.colors[2], b.sky.colors[2], t),
      ],
      orb: mixHex(a.sky.orb, b.sky.orb, t),
      orbY: mixNumber(a.sky.orbY, b.sky.orbY, t),
      hill: mixHex(a.sky.hill, b.sky.hill, t),
      town: late ? b.sky.town : a.sky.town,
      stars: late ? b.sky.stars : a.sky.stars,
    },
    outside: {
      glass: mixPair(a.outside.glass, b.outside.glass, t),
      glow: mixNumber(a.outside.glow, b.outside.glow, t),
      bgSky: a.outside.bgSky.map((color, i) =>
        mixHex(color, b.outside.bgSky[i] ?? color, t)
      ),
      bgOrb: [
        mixNumber(a.outside.bgOrb[0], b.outside.bgOrb[0], t),
        mixNumber(a.outside.bgOrb[1], b.outside.bgOrb[1], t),
        mixNumber(a.outside.bgOrb[2], b.outside.bgOrb[2], t),
        late ? b.outside.bgOrb[3] : a.outside.bgOrb[3],
      ],
      cloud: mixPair(a.outside.cloud, b.outside.cloud, t),
      moon: mixNumber(a.outside.moon, b.outside.moon, t),
      stars: mixNumber(a.outside.stars, b.outside.stars, t),
    },
    exposure: mixNumber(a.exposure, b.exposure, t),
  }
}
