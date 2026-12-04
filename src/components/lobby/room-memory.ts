import { ROOM_SEEN_KEY } from "@/lib/local/keys"
import { FIRE_STRENGTH, type FireLevel, type RoomSignals } from "./room-signals"

/** What the room showed when the member last saw it (spec 3H §3.9). */
export type RoomSnapshot = RoomSignals & {
  /** This month's reading days: the stars on the map. */
  stars: number
  /** "YYYY-MM" of those stars. */
  month: string
  finished: number
}
export type RoomChange =
  "fire" | "deskLamp" | "pile" | "star" | "gallery" | "month"

const FIRES: ReadonlyArray<FireLevel> = ["bara", "kecil", "besar"]

/**
 * What the room plays since the last visit, in a fixed order (spec 3H §3.9).
 * The first visit on this device plays nothing; a lamp or a pile only when it
 * turns on, a star or the gallery only when they grew. A new month replaces
 * the stars (the old constellation rises away) instead of adding one.
 */
export function changesSince(
  prev: RoomSnapshot | null,
  next: RoomSnapshot
): Array<RoomChange> {
  if (prev === null) return []
  const changes: Array<RoomChange> = []
  if (prev.fire !== next.fire) changes.push("fire")
  if (!prev.deskLamp && next.deskLamp) changes.push("deskLamp")
  if (!prev.bookPile && next.bookPile) changes.push("pile")
  if (prev.month !== next.month) changes.push("month")
  else if (next.stars > prev.stars) changes.push("star")
  if (next.finished > prev.finished) changes.push("gallery")
  return changes
}

const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0

const isSnapshot = (value: unknown): value is RoomSnapshot => {
  if (typeof value !== "object" || value === null) return false
  const v = value as Record<string, unknown>
  return (
    FIRES.includes(v.fire as FireLevel) &&
    typeof v.deskLamp === "boolean" &&
    typeof v.bookPile === "boolean" &&
    isCount(v.stars) &&
    typeof v.month === "string" &&
    /^\d{4}-\d{2}$/.test(v.month) &&
    isCount(v.finished)
  )
}

export function readRoomSnapshot(): RoomSnapshot | null {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(ROOM_SEEN_KEY) ?? "null"
    )
    return isSnapshot(value) ? value : null
  } catch {
    return null
  }
}

export function rememberRoomSnapshot(snapshot: RoomSnapshot): void {
  try {
    localStorage.setItem(ROOM_SEEN_KEY, JSON.stringify(snapshot))
  } catch {
    // Storage can be off: every visit is then a first visit.
  }
}

/** A moment of change `k` (eased, 0..1) of the way from the last visit's room. */
export type MomentAt = {
  from: RoomSnapshot
  changes: ReadonlyArray<RoomChange>
  k: number
}

/**
 * How lit the fire and the desk lamp are and how tall the book pile is,
 * 0..1 (the fire: its FIRE_STRENGTH). During a moment only what changed
 * blends in from the last visit's room; the rest shows the signals as they are.
 */
export function signalLevels(
  signals: RoomSignals,
  moment: MomentAt | null
): { fire: number; desk: number; pile: number } {
  const fire = FIRE_STRENGTH[signals.fire]
  const desk = signals.deskLamp ? 1 : 0
  const pile = signals.bookPile ? 1 : 0
  if (!moment) return { fire, desk, pile }
  const { from, changes, k } = moment
  const before = FIRE_STRENGTH[from.fire]
  return {
    fire: changes.includes("fire") ? before + (fire - before) * k : fire,
    desk: changes.includes("deskLamp") ? desk * k : desk,
    pile: changes.includes("pile") ? pile * k : pile,
  }
}
