import { describe, expect, it } from "vitest"
import {
  FURNITURE,
  HOTSPOT_IDS,
  HOTSPOT_SPOTS,
  ROOM,
  STAR_MAP,
  type Point3,
} from "./layout"
import {
  PICK_VOLUMES,
  type PickVolume,
  anchorOf,
  volumesOf,
} from "./pick-volumes"
import { pickAt } from "./picker"
import { project, startView } from "./projection"

const inside = (point: Point3, v: PickVolume) =>
  [0, 1, 2].every((k) => point[k] >= v.min[k] && point[k] <= v.max[k])
const contains = (a: PickVolume, b: PickVolume) =>
  [0, 1, 2].every((k) => a.min[k] <= b.min[k] && a.max[k] >= b.max[k])

describe("pick volumes", () => {
  it("give every place a box, and one main box at least", () => {
    for (const id of HOTSPOT_IDS) {
      expect(volumesOf(id).length, id).toBeGreaterThan(0)
      expect(volumesOf(id).filter((v) => v.main).length, id).toBeGreaterThan(0)
    }
  })

  it("give decor and structure none (spec 3H §3.6)", () => {
    const decor = FURNITURE.filter((f) => f.serves === null)
    expect(decor.length).toBeGreaterThan(0)
    // Nothing around the cat, which stands at (4.9, 5.0).
    const cat = [4.9, 0.2, 5.0] as const
    expect(PICK_VOLUMES.filter((v) => inside(cat, v))).toEqual([])
    expect(PICK_VOLUMES.length).toBe(
      FURNITURE.filter((f) => f.serves !== null).length + 2
    )
  })

  it("stay inside the room, to within the tap padding", () => {
    for (const v of PICK_VOLUMES) {
      expect(v.min[0], v.id).toBeGreaterThanOrEqual(-0.2)
      expect(v.min[1], v.id).toBeGreaterThanOrEqual(0)
      expect(v.min[2], v.id).toBeGreaterThanOrEqual(-0.2)
      expect(v.max[0], v.id).toBeLessThanOrEqual(ROOM.width + 0.2)
      expect(v.max[1], v.id).toBeLessThanOrEqual(ROOM.height)
      expect(v.max[2], v.id).toBeLessThanOrEqual(ROOM.depth + 0.2)
    }
  })

  it("never hide a place of one kind wholly inside another's box", () => {
    const hidden = PICK_VOLUMES.flatMap((a) =>
      PICK_VOLUMES.filter((b) => a.id !== b.id && contains(a, b)).map(
        (b) => `${b.id} in ${a.id}`
      )
    )
    expect(hidden).toEqual([])
  })

  it("anchor each place inside one of its own boxes", () => {
    for (const { id } of HOTSPOT_SPOTS) {
      expect(
        volumesOf(id).some((v) => inside(anchorOf(id), v)),
        id
      ).toBe(true)
    }
  })

  it("pick the star map's middle as the star map", () => {
    const viewport = { width: 1440, height: 900 }
    const view = startView(viewport)
    const { x, y } = project(STAR_MAP.at, view, viewport)
    const at = { x: (x / 100) * viewport.width, y: (y / 100) * viewport.height }
    expect(pickAt(at, view, viewport)).toBe("peta-bintang")
  })
})
