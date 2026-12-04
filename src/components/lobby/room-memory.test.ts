import { afterEach, describe, expect, it } from "vitest"
import { ROOM_SEEN_KEY } from "@/lib/local/keys"
import { FIRE_STRENGTH } from "./room-signals"
import {
  type RoomSnapshot,
  changesSince,
  readRoomSnapshot,
  rememberRoomSnapshot,
  signalLevels,
} from "./room-memory"

const base: RoomSnapshot = {
  fire: "kecil",
  deskLamp: false,
  bookPile: false,
  stars: 3,
  month: "2026-12",
  finished: 3,
}

describe("changesSince", () => {
  it("plays nothing on the first visit or when nothing changed", () => {
    expect(changesSince(null, base)).toEqual([])
    expect(changesSince(base, { ...base })).toEqual([])
  })

  it("plays the fire when it changes, either way", () => {
    expect(changesSince(base, { ...base, fire: "besar" })).toEqual(["fire"])
    expect(changesSince(base, { ...base, fire: "bara" })).toEqual(["fire"])
  })

  it("plays a new star in the same month", () => {
    expect(changesSince({ ...base, stars: 3 }, { ...base, stars: 4 })).toEqual([
      "star",
    ])
    expect(changesSince({ ...base, stars: 4 }, { ...base, stars: 3 })).toEqual(
      []
    )
  })

  it("plays a new month instead of a new star", () => {
    expect(
      changesSince(
        { ...base, month: "2026-11", stars: 20 },
        { ...base, month: "2026-12", stars: 0 }
      )
    ).toEqual(["month"])
    expect(
      changesSince(
        { ...base, month: "2026-11", stars: 2 },
        { ...base, month: "2026-12", stars: 5 }
      )
    ).toEqual(["month"])
  })

  it("plays a lamp or a pile only when it turns on", () => {
    expect(changesSince(base, { ...base, deskLamp: true })).toEqual([
      "deskLamp",
    ])
    expect(changesSince(base, { ...base, bookPile: true })).toEqual(["pile"])
    expect(
      changesSince({ ...base, deskLamp: true, bookPile: true }, base)
    ).toEqual([])
  })

  it("plays a newly finished book, and no fewer", () => {
    expect(changesSince(base, { ...base, finished: 4 })).toEqual(["gallery"])
    expect(changesSince(base, { ...base, finished: 2 })).toEqual([])
  })

  it("lists each change once, in a fixed order", () => {
    const next: RoomSnapshot = {
      fire: "besar",
      deskLamp: true,
      bookPile: true,
      stars: 4,
      month: "2026-12",
      finished: 4,
    }
    expect(changesSince(base, next)).toEqual([
      "fire",
      "deskLamp",
      "pile",
      "star",
      "gallery",
    ])
  })
})

describe("room snapshot on this device", () => {
  afterEach(() => localStorage.clear())

  it("keeps the last snapshot and ignores a broken one", () => {
    expect(readRoomSnapshot()).toBeNull()
    rememberRoomSnapshot(base)
    expect(readRoomSnapshot()).toEqual(base)
    localStorage.setItem(ROOM_SEEN_KEY, '{"fire":"api"}')
    expect(readRoomSnapshot()).toBeNull()
  })

  it("reads a snapshot from before the study as a first visit", () => {
    localStorage.setItem(
      ROOM_SEEN_KEY,
      JSON.stringify({
        fire: "kecil",
        deskLamp: false,
        parcelOpen: false,
        plant: "daun",
        finished: 3,
      })
    )
    expect(readRoomSnapshot()).toBeNull()
  })

  it("refuses a month or a count that is not one", () => {
    localStorage.setItem(ROOM_SEEN_KEY, JSON.stringify({ ...base, month: "x" }))
    expect(readRoomSnapshot()).toBeNull()
    localStorage.setItem(ROOM_SEEN_KEY, JSON.stringify({ ...base, stars: -1 }))
    expect(readRoomSnapshot()).toBeNull()
  })
})

describe("signalLevels", () => {
  const lit = { fire: "besar", deskLamp: true, bookPile: true } as const

  it("shows the signals as they are without a moment", () => {
    expect(signalLevels(lit, null)).toEqual({
      fire: FIRE_STRENGTH.besar,
      desk: 1,
      pile: 1,
    })
    expect(
      signalLevels({ fire: "bara", deskLamp: false, bookPile: false }, null)
    ).toEqual({ fire: FIRE_STRENGTH.bara, desk: 0, pile: 0 })
  })

  it("blends only what changed, from the last visit's room to this one", () => {
    const from: RoomSnapshot = { ...base, fire: "bara" }
    const start = signalLevels(lit, {
      from,
      changes: ["fire", "deskLamp", "pile"],
      k: 0,
    })
    expect(start).toEqual({ fire: FIRE_STRENGTH.bara, desk: 0, pile: 0 })
    const half = signalLevels(lit, { from, changes: ["fire"], k: 0.5 })
    expect(half.fire).toBeCloseTo(
      (FIRE_STRENGTH.bara + FIRE_STRENGTH.besar) / 2
    )
    // The lamp and the pile were not in the moment: already as they are.
    expect(half).toMatchObject({ desk: 1, pile: 1 })
    expect(
      signalLevels(lit, { from, changes: ["fire", "deskLamp"], k: 1 })
    ).toEqual(signalLevels(lit, null))
  })
})
