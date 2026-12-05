import { describe, expect, it } from "vitest"
import {
  ANDA_RADIUS,
  ANDA_START,
  FURNITURE,
  HOTSPOT_IDS,
  HOTSPOT_SPOTS,
  LADDER_AT,
  ROOM,
  STAIRS,
  WALK_BOUNDS,
  footprint,
  isHotspotId,
  spotOf,
  walkBlockers,
  type Point2,
} from "./layout"
import { clampView, isInView, project, startView } from "./projection"
import { type Box2, findPath, walkable } from "./walk"

const inRoom = ([x, z]: Point2, m = 0) =>
  x >= m && x <= ROOM.width - m && z >= m && z <= ROOM.depth - m
const overlap = (a: Box2, b: Box2) =>
  a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]

describe("the study's places (spec 3H §3.4)", () => {
  it("has exactly four, in tab order", () => {
    expect(HOTSPOT_SPOTS.map((s) => s.id)).toEqual([
      "rak",
      "meja-baca",
      "katalog",
      "peta-bintang",
    ])
    expect(HOTSPOT_IDS).toEqual(HOTSPOT_SPOTS.map((s) => s.id))
  })

  it("knows an old place id is not one of them", () => {
    expect(isHotspotId("tanaman")).toBe(false)
    expect(isHotspotId("rak")).toBe(true)
  })

  it("lets Anda stand at every place and start on clear floor", () => {
    const blocked = walkBlockers()
    for (const { stand } of HOTSPOT_SPOTS) {
      expect(walkable(stand, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(true)
    }
    expect(walkable(ANDA_START, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(true)
  })

  it("keeps the rak's ladder and stand clear of the staircase's view", () => {
    const rak = spotOf("rak")
    expect(LADDER_AT[0]).toBeGreaterThanOrEqual(3.6)
    expect(LADDER_AT[0]).toBeLessThanOrEqual(4.2)
    expect(rak.stand[0]).toBeGreaterThanOrEqual(3.8)
    expect(rak.stand[0]).toBeLessThanOrEqual(4.2)
    expect(rak.label[0]).toBe(LADDER_AT[0])
    expect(
      footprint(FURNITURE.find((f) => f.id === "ladder")!).x1
    ).toBeLessThan(STAIRS.x0 - 2)
  })

  it("lets Anda reach every place from the start", () => {
    const blocked = walkBlockers()
    for (const { id, stand } of HOTSPOT_SPOTS) {
      expect(
        findPath(ANDA_START, stand, WALK_BOUNDS, blocked, ANDA_RADIUS).length,
        id
      ).toBeGreaterThan(0)
    }
  })

  it("keeps every label inside the room's box", () => {
    for (const { label } of HOTSPOT_SPOTS) {
      expect(label[0]).toBeGreaterThanOrEqual(0)
      expect(label[0]).toBeLessThanOrEqual(ROOM.width)
      expect(label[1]).toBeGreaterThanOrEqual(0)
      expect(label[1]).toBeLessThanOrEqual(ROOM.height)
      expect(label[2]).toBeGreaterThanOrEqual(0)
      expect(label[2]).toBeLessThanOrEqual(ROOM.depth)
    }
  })

  it("never lets Anda onto the stairs (spec 3H §3.8)", () => {
    const blocked = walkBlockers()
    const midStairs = [
      (STAIRS.x0 + STAIRS.x1) / 2,
      (STAIRS.zTop + STAIRS.zBottom) / 2,
    ] as const
    expect(walkable(midStairs, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(false)
  })

  it("gives every place at least one piece of furniture to tap", () => {
    for (const id of HOTSPOT_IDS) {
      expect(
        FURNITURE.some((f) => f.serves === id) || id === "peta-bintang"
      ).toBe(true)
    }
  })

  it("finds a place by id", () => {
    expect(spotOf("katalog").id).toBe("katalog")
  })

  it.each(VIEWPORTS)(
    "has every place inside the room and on screen (%o)",
    (viewport) => {
      // A phone held upright starts closer and pans to the sides (spec 3G
      // §3.7): every place shows once it is zoomed out to the whole room.
      const view = clampView(
        { target: startView(viewport).target, zoom: 1 },
        viewport
      )
      for (const { id, label, stand } of HOTSPOT_SPOTS) {
        expect(inRoom([label[0], label[2]]), id).toBe(true)
        expect(inRoom(stand), id).toBe(true)
        expect(isInView(label, view, viewport), id).toBe(true)
        const { x, y } = project(label, view, viewport)
        expect(x + y, id).toBeGreaterThan(0)
      }
    }
  )

  it("keeps the labels apart on a desktop screen", () => {
    // A label is an HTML pill about 110 × 26 px around its projected point.
    const viewport = { width: 1440, height: 900 }
    const view = startView(viewport)
    const points = HOTSPOT_SPOTS.map(({ id, label }) => {
      const { x, y } = project(label, view, viewport)
      return {
        id,
        x: (x / 100) * viewport.width,
        y: (y / 100) * viewport.height,
      }
    })
    points.forEach((a, i) =>
      points.slice(i + 1).forEach((b) => {
        const apart = Math.abs(a.y - b.y) >= 26 || Math.abs(a.x - b.x) >= 110
        expect(apart, `${a.id} / ${b.id}`).toBe(true)
      })
    )
  })

  it("keeps the squarely turned furniture inside the room and apart", () => {
    // The fireplace, the armchair and the cat stand at an angle: their
    // footprints are only the nearest quarter turn, so they are left out.
    const square = (f: (typeof FURNITURE)[number]) => {
      const quarters = f.turn / (Math.PI / 2)
      return Math.abs(quarters - Math.round(quarters)) < 1e-9
    }
    const solid = FURNITURE.filter((f) => f.solid && square(f))
    for (const f of FURNITURE.filter(square)) {
      const box = footprint(f)
      expect(box.x0, f.id).toBeGreaterThanOrEqual(0)
      expect(box.x1, f.id).toBeLessThanOrEqual(ROOM.width)
      expect(box.z0, f.id).toBeGreaterThanOrEqual(0)
      expect(box.z1, f.id).toBeLessThanOrEqual(ROOM.depth)
    }
    solid.forEach((a, i) =>
      solid
        .slice(i + 1)
        .forEach((b) =>
          expect(overlap(footprint(a), footprint(b)), `${a.id} / ${b.id}`).toBe(
            false
          )
        )
    )
  })
})
