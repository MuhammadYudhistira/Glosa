import { describe, expect, it } from "vitest"
import {
  ACTIVITY_OF,
  ACTIVITY_SECONDS,
  POSES,
  STAND,
  WALK_MAX_SECONDS,
  WALK_SPEED,
  facingOf,
  idleLook,
  poseAt,
  seatOf,
  walkSpeed,
} from "./activities"
import {
  ANDA_RADIUS,
  ANDA_START,
  FURNITURE,
  HOTSPOT_IDS,
  HOTSPOT_SPOTS,
  type HotspotId,
  LADDER_AT,
  type Point2,
  ROOM,
  STAR_MAP,
  WALK_BOUNDS,
  footprint,
  walkBlockers,
} from "./layout"
import { findPath, walkable } from "./walk"

describe("activities", () => {
  it("gives every hotspot an activity (spec 3F §4A.1)", () => {
    for (const id of HOTSPOT_IDS) {
      expect(ACTIVITY_OF[id], id).toBeDefined()
      expect(POSES[ACTIVITY_OF[id]], id).toBeDefined()
    }
    expect(ACTIVITY_OF.rak).toBe("ambil-buku")
    expect(ACTIVITY_OF["meja-baca"]).toBe("duduk-baca")
    expect(ACTIVITY_OF.katalog).toBe("menulis")
  })

  it("keeps only the poses the four places use", () => {
    expect(Object.keys(POSES).sort()).toEqual([
      "ambil-buku",
      "duduk-baca",
      "menengadah",
      "menulis",
    ])
  })

  it("looks up at the star map from the foot of the stairs (spec 3H §3.8)", () => {
    expect(ACTIVITY_OF["peta-bintang"]).toBe("menengadah")
    const pose = poseAt("menengadah", ACTIVITY_SECONDS)
    expect(pose.head).toBeLessThan(STAND.head) // chin up: the head tilts back
    expect(seatOf("peta-bintang")).toBeNull()
  })

  it("has an activity for each of the four places and no other", () => {
    expect(Object.keys(ACTIVITY_OF).sort()).toEqual([
      "katalog",
      "meja-baca",
      "peta-bintang",
      "rak",
    ])
  })

  it("gives every pose two elbows, and blends them", () => {
    expect(STAND.elbows).toEqual([0.15, 0.15])
    for (const pose of Object.values(POSES)) expect(pose.elbows).toHaveLength(2)
    const half = poseAt("menulis", 0.5)
    expect(half.elbows[1]).toBeGreaterThan(
      Math.min(STAND.elbows[1], POSES.menulis.elbows[1]) - 1e-9
    )
    expect(half.elbows[1]).toBeLessThan(
      Math.max(STAND.elbows[1], POSES.menulis.elbows[1]) + 1e-9
    )
    expect(half.elbows[1]).not.toBe(STAND.elbows[1])
  })

  it("faces a point inside the room, away from where Anda stands", () => {
    for (const { id, stand: walkedTo } of HOTSPOT_SPOTS) {
      // A seated Anda faces from the chair, not from the stand point.
      const stand = seatOf(id) ?? walkedTo
      const [x, z] = facingOf(id)
      expect(x, id).toBeGreaterThanOrEqual(0)
      expect(x, id).toBeLessThanOrEqual(ROOM.width)
      expect(z, id).toBeGreaterThanOrEqual(0)
      expect(z, id).toBeLessThanOrEqual(ROOM.depth)
      expect(Math.hypot(x - stand[0], z - stand[1]), id).toBeGreaterThan(0.2)
    }
  })

  it("walks at least at 1.4 m/s and never longer than 0.9 s", () => {
    expect(walkSpeed(0.5)).toBe(WALK_SPEED)
    expect(walkSpeed(9) * WALK_MAX_SECONDS).toBeCloseTo(9)
    for (const length of [0.1, 1, 3, 12]) {
      expect(length / walkSpeed(length)).toBeLessThanOrEqual(
        WALK_MAX_SECONDS + 1e-9
      )
    }
    expect(WALK_MAX_SECONDS + ACTIVITY_SECONDS).toBeLessThanOrEqual(1.5)
  })

  it("blends from standing to the pose", () => {
    expect(poseAt("ambil-buku", 0)).toEqual(STAND)
    expect(poseAt("ambil-buku", 1)).toEqual(POSES["ambil-buku"])
    const half = poseAt("duduk-baca", 0.5)
    expect(half.drop).toBeGreaterThan(0)
    expect(half.drop).toBeLessThan(POSES["duduk-baca"].drop)
    expect(poseAt("duduk-baca", 2)).toEqual(POSES["duduk-baca"])
  })

  it("sits a chair's height lower than it stands", () => {
    for (const seated of ["duduk-baca", "menulis"] as const) {
      expect(POSES[seated].drop, seated).toBeGreaterThan(0.2)
      expect(POSES[seated].drop, seated).toBeLessThan(0.35)
    }
    expect(POSES["ambil-buku"].drop).toBe(0)
    expect(POSES.menengadah.drop).toBe(0)
  })

  it("sits in the armchair and on the desk chair, everywhere else at the stand point", () => {
    const inside = (id: "meja-baca" | "katalog", chair: string) => {
      const seat = seatOf(id)
      const piece = FURNITURE.find((f) => f.id === chair)
      expect(seat, id).not.toBeNull()
      const box = footprint(piece!)
      expect(seat![0], id).toBeGreaterThan(box.x0)
      expect(seat![0], id).toBeLessThan(box.x1)
      expect(seat![1], id).toBeGreaterThan(box.z0)
      expect(seat![1], id).toBeLessThan(box.z1)
    }
    inside("meja-baca", "armchair")
    inside("katalog", "deskChair")
    for (const id of HOTSPOT_IDS) {
      if (id === "meja-baca" || id === "katalog") continue
      expect(seatOf(id), id).toBeNull()
    }
    // The armchair faces the room: seated in it, so does Anda.
    expect(facingOf("meja-baca")[1]).toBeGreaterThan(seatOf("meja-baca")![1])
  })
})

describe("idleLook", () => {
  it("keeps the head still most of the time", () => {
    expect(idleLook(3)).toBe(0)
    expect(idleLook(11)).toBe(0)
  })

  it("turns at most 0.35 rad, one side then the other", () => {
    let left = 0
    let right = 0
    for (let t = 0; t < 16; t += 0.05) {
      const a = idleLook(t)
      expect(Math.abs(a)).toBeLessThanOrEqual(0.35 + 1e-9)
      left = Math.min(left, a)
      right = Math.max(right, a)
    }
    expect(left).toBeLessThan(-0.3)
    expect(right).toBeGreaterThan(0.3)
  })
})

describe("where Anda stands for each hotspot", () => {
  const piece = (id: string) => FURNITURE.find((f) => f.id === id)!
  const angle = (a: Point2, b: Point2) => {
    const turn = Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])
    return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))
  }
  const toward = (from: Point2, to: Point2): Point2 => [
    to[0] - from[0],
    to[1] - from[1],
  ]
  const DEG = Math.PI / 180

  /** What each standing activity is done to. */
  const OBJECTS: Partial<Record<HotspotId, Point2>> = {
    rak: [LADDER_AT[0], 0],
    "peta-bintang": [STAR_MAP.at[0], STAR_MAP.at[2]],
  }

  it("covers every hotspot Anda stands at (the seated ones sit in their chair)", () => {
    for (const id of HOTSPOT_IDS) {
      if (seatOf(id)) continue
      expect(OBJECTS[id], id).toBeDefined()
    }
  })

  it("stands on clear, walkable floor and can walk there from the start", () => {
    const blocked = walkBlockers()
    const low = FURNITURE.filter((f) => !f.solid && (f.y ?? 0) < 0.3)
    for (const { id, stand } of HOTSPOT_SPOTS) {
      expect(walkable(stand, WALK_BOUNDS, blocked, ANDA_RADIUS), id).toBe(true)
      expect(
        findPath(ANDA_START, stand, WALK_BOUNDS, blocked, ANDA_RADIUS).length,
        id
      ).toBeGreaterThan(0)
      for (const f of low) {
        // The ladder leans on the bookcase: Anda climbs it, not through it.
        if (f.id === "ladder") continue
        expect(
          walkable(stand, WALK_BOUNDS, [footprint(f)], 0.2),
          `${id} on ${f.id}`
        ).toBe(true)
      }
    }
  })

  it("faces the hotspot's object", () => {
    for (const { id, stand } of HOTSPOT_SPOTS) {
      const object = OBJECTS[id]
      if (!object) continue
      const facing = toward(stand, facingOf(id))
      expect(angle(facing, toward(stand, object)), id).toBeLessThan(15 * DEG)
    }
  })

  it("faces the desk from its chair", () => {
    expect(facingOf("katalog")).toEqual(piece("desk").at)
  })
})
