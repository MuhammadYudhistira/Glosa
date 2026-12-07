// The 3D lobby on a page of its own, served by scripts/lobby-harness.mjs: for
// looking at the scene while working on it, and for rendering the still image.
// Not part of the app.
import {
  ANDA_START,
  GALLERY_SLOTS,
  HOTSPOT_SPOTS,
  type HotspotId,
  spotOf,
} from "@/components/lobby/scene/layout"
import {
  MAX_ZOOM,
  centerOn,
  startView,
} from "@/components/lobby/scene/projection"
import { screenToFloor } from "@/components/lobby/scene/steer"
import type { Mood } from "@/components/lobby/scene/daylight"
import type { GestureId } from "@/components/lobby/scene/gestures"
import { NEUTRAL_SIGNALS } from "@/components/lobby/room-signals"
import type { RoomChange, RoomSnapshot } from "@/components/lobby/room-memory"
import { type StageMode, createStage } from "@/components/lobby/scene/stage"

const params = new URLSearchParams(window.location.search)
const requested = params.get("mode")
const mode: StageMode =
  requested === "still" || requested === "test" ? requested : "normal"
// ?mood=day|dusk|night: the light to draw (night by default, like the still image).
const moodParam = params.get("mood")
const mood: Mood =
  moodParam === "day" || moodParam === "dusk" ? moodParam : "night"
const host = document.getElementById("stage")
if (!host) throw new Error("#stage is missing")
// ?intro=hold|<seconds>|play: the intro from outside (spec 3H §4.1), held at
// its start or at that second (mode=normal), or played right through.
const introParam = params.get("intro")
const heldAt =
  introParam === "hold"
    ? 0
    : introParam !== null && introParam !== "play" && introParam !== ""
      ? Number(introParam)
      : undefined

// ?anda=idle|walk: Anda held at the top of a breath, or mid-stride (mode=still).
const andaParam = params.get("anda")
const debugAnda =
  andaParam === "idle" || andaParam === "walk" ? andaParam : undefined

// ?gesture=<id>&u=0..1: Anda held at that point of a gesture (mode=still).
const GESTURES: ReadonlyArray<GestureId> = [
  "kacamata",
  "syal",
  "regang",
  "sekeliling",
  "lambai",
  "lompat",
]
const gestureParam = params.get("gesture")
const gestureU = Number(params.get("u") ?? 0.5)
const debugGesture = GESTURES.find((id) => id === gestureParam)
  ? { id: gestureParam as GestureId, u: gestureU }
  : undefined

const stage = await createStage({
  host,
  mode,
  mood,
  debugIntro: Number.isFinite(heldAt) ? heldAt : undefined,
  debugAnda,
  debugGesture,
  quality: mode === "test" ? "diam" : "tinggi",
  view: startView({ width: host.clientWidth, height: host.clientHeight }),
  anda: ANDA_START,
  onView: () => undefined,
  onQuality: (quality) => {
    document.body.dataset.quality = quality
  },
  onLost: () => {
    document.body.dataset.lost = "true"
  },
})
// ?fire=bara|kecil|besar, ?lamp=1, ?pile=1: the room's reading signals.
const fireParam = params.get("fire")
stage.setSignals({
  fire:
    fireParam === "bara" || fireParam === "kecil" || fireParam === "besar"
      ? fireParam
      : NEUTRAL_SIGNALS.fire,
  deskLamp: params.get("lamp") === "1",
  bookPile: params.get("pile") === "1",
})
// ?stars=1,4,9: this month's reading days (dates); ?today=9: today's date,
// when today is one of them.
const starDates = (params.get("stars") ?? "")
  .split(",")
  .map(Number)
  .filter((date) => Number.isInteger(date) && date >= 1 && date <= 31)
const todayParam = Number(params.get("today"))
// Without ?stars the still image keeps its neutral map.
if (params.has("stars")) {
  stage.setStars(starDates, starDates.includes(todayParam) ? todayParam : null)
}
// ?gallery=<n>: n sample finished books on the gallery, without covers (up to GALLERY_SLOTS).
const galleryCount = Math.min(Number(params.get("gallery") ?? 0), GALLERY_SLOTS)
if (galleryCount > 0) {
  stage.setGallery(
    Array.from({ length: galleryCount }, (_, i) => ({
      id: `book-${i}`,
      coverUrl: null,
      hue: (i * 67 + 20) % 360,
    }))
  )
}
// ?shelves=<n>: n books on the bookcase, in random colours (a fixed seed).
const shelfCount = Number(params.get("shelves") ?? 0)
if (shelfCount > 0) {
  stage.setShelves(
    Array.from({ length: shelfCount }, (_, i) => (i * 47 + 29) % 360)
  )
}
const hotspot = (id: string | null): HotspotId | null =>
  HOTSPOT_SPOTS.find((spot) => spot.id === id)?.id ?? null
// ?focus=x,y,z: the camera close on a point, to look at details.
// ?focus=<hotspotId>: close on where Anda stands for it, at waist height
// (the activity; its seat is within a metre).
const focusParam = params.get("focus")
if (focusParam) {
  const focusSpot = hotspot(focusParam)
  const stand = focusSpot ? spotOf(focusSpot).stand : null
  const [x = 0, y = 0, z = 0] = stand
    ? [stand[0], 0.8, stand[1]]
    : focusParam.split(",").map(Number)
  const view = startView({ width: host.clientWidth, height: host.clientHeight })
  stage.setView({ ...centerOn(view, [x, y, z]), zoom: MAX_ZOOM })
}
// ?act=<hotspotId>: Anda walks there and does its activity (spec 3F
// §4A.1), played out in the normal mode, in the pose at once when still.
const actParam = params.get("act")
if (actParam) {
  const id = hotspot(actParam)
  if (!id) throw new Error(`No hotspot ${actParam}`)
  stage.walkTo(spotOf(id).stand)
  await stage.perform(id)
}
// ?from=<snapshot JSON>&changes=fire,star: the room plays what changed since
// that visit (spec 3H §3.9; mode=normal, else it is over at once). The
// page says it is ready ?wait=<ms> after the moments start (1200 by default).
const MOMENT_CHANGES: ReadonlyArray<RoomChange> = [
  "fire",
  "deskLamp",
  "pile",
  "star",
  "gallery",
  "month",
]
const fromParam = params.get("from")
let wait = 0
if (fromParam) {
  const changes = (params.get("changes") ?? "")
    .split(",")
    .filter((change): change is RoomChange =>
      (MOMENT_CHANGES as ReadonlyArray<string>).includes(change)
    )
  stage.playMoments(JSON.parse(fromParam) as RoomSnapshot, changes)
  wait = Number(params.get("wait") ?? 1200)
}
// ?drive=<x>,<y>,<seconds>: Anda driven along that screen direction (x right,
// y up) for that long, like W A S D held (mode=normal).
const driveParam = params.get("drive")
if (driveParam) {
  const [x = 0, y = 0, seconds = 1] = driveParam.split(",").map(Number)
  const length = Math.hypot(x, y)
  if (length > 0) {
    stage.drive(screenToFloor([x / length, y / length]), 1)
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000))
    stage.drive(null, 0)
    document.body.dataset.andaAt = stage.andaAt().join(",")
  }
}
if (introParam === "play") await stage.playIntro()
document.body.dataset.books = String(stage.books)
// For a script or the devtools to drive the room (walk, mood, pause).
Object.assign(window, { lobbyStage: stage })
// The first frame draws the scene; the second shows it.
setTimeout(() => {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document.body.dataset.ready = "true"
    })
  )
}, wait)
