import * as THREE from "three"
import { describe, expect, it, vi } from "vitest"
import {
  ACTIVITY_SECONDS,
  BREATH_LIFT,
  POSES,
  WALK_MAX_SECONDS,
  WALK_SPEED,
  facingOf,
} from "./activities"
import { createSchedule, seeded } from "./gesture-schedule"
import { createKit } from "./kit"
import { ANDA_START, type Point2, spotOf } from "./layout"
import {
  type Motion,
  createMotion,
  endActivityOnPause,
  gait,
  handAway,
} from "./motion"
import { buildPeople } from "./people"
import { TURN_SPEED } from "./steer"

function setup() {
  const people = buildPeople(createKit(new THREE.Scene()), ANDA_START)
  const motion = createMotion(people)
  const at = (): Point2 => [
    people.anda.root.position.x,
    people.anda.root.position.z,
  ]
  return { motion, at }
}

// A free spot a few steps from the start.
const NEAR: Point2 = [ANDA_START[0] - 1.5, ANDA_START[1]]

describe("motion", () => {
  it("stands still until sent somewhere", () => {
    const { motion } = setup()
    expect(motion.walking()).toBe(false)
  })

  it("walks while under way and stops on the spot", () => {
    const { motion, at } = setup()
    motion.walkTo(NEAR, false)
    expect(motion.walking()).toBe(true)
    let t = 0
    for (let i = 0; i < 600 && motion.walking(); i++) {
      t += 0.02
      motion.update(t, 0.02)
    }
    expect(motion.walking()).toBe(false)
    expect(at()[0]).toBeCloseTo(NEAR[0])
    expect(at()[1]).toBeCloseTo(NEAR[1])
  })

  it("is there at once when the walk is instant or finished early", () => {
    const instant = setup()
    instant.motion.walkTo(NEAR, true)
    expect(instant.motion.walking()).toBe(false)
    expect(instant.at()[0]).toBeCloseTo(NEAR[0])

    const cut = setup()
    cut.motion.walkTo(NEAR, false)
    cut.motion.finishWalk()
    expect(cut.motion.walking()).toBe(false)
    expect(cut.at()[0]).toBeCloseTo(NEAR[0])
  })
})

describe("motion: the activity after a tap (spec 3F §4A.1)", () => {
  function people() {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    return { built, motion: createMotion(built) }
  }
  const tick = (motion: ReturnType<typeof createMotion>, frames: number) => {
    for (let i = 0; i < frames; i++) motion.update(i * 0.02, 0.02)
  }

  it("walks there first, then takes the pose, then resolves and stops", async () => {
    const { built, motion } = people()
    const done = vi.fn()
    void motion.perform("ambil-buku", [NEAR[0], NEAR[1] - 2]).then(done)
    motion.walkTo(NEAR, false)
    expect(motion.acting()).toBe(true)
    // The walk takes at most 0.9 s, the activity 0.6 s.
    tick(motion, 10)
    expect(motion.walking()).toBe(true)
    expect(built.held.buku.visible).toBe(false)
    tick(motion, (WALK_MAX_SECONDS + ACTIVITY_SECONDS) / 0.02 + 2)
    expect(motion.walking()).toBe(false)
    expect(motion.acting()).toBe(false)
    await Promise.resolve()
    expect(done).toHaveBeenCalledTimes(1)
    // In the pose, facing the plant (-Z), the book in hand.
    expect(built.anda.torso.rotation.x).toBeCloseTo(POSES["ambil-buku"].lean)
    expect(Math.abs(built.anda.root.rotation.y)).toBeCloseTo(Math.PI)
    // The book shows only during the activity: gone at done, pose kept.
    expect(built.held.buku.visible).toBe(false)
  })

  it("shows the prop mid-activity and hides it at done", () => {
    const { built, motion } = people()
    void motion.perform("ambil-buku", [NEAR[0], NEAR[1] - 2])
    motion.walkTo(NEAR, true)
    motion.update(0, 0.02)
    motion.update(0, 0.02)
    expect(motion.acting()).toBe(true)
    expect(built.held.buku.visible).toBe(true)
    tick(motion, ACTIVITY_SECONDS / 0.02 + 2)
    expect(motion.acting()).toBe(false)
    expect(built.held.buku.visible).toBe(false)
  })

  it("pausing resolves an activity but leaves a plain walk to resume", async () => {
    const { motion } = people()
    const done = vi.fn()
    void motion.perform("ambil-buku", NEAR).then(done)
    motion.walkTo(NEAR, false)
    endActivityOnPause(true, motion)
    await Promise.resolve()
    expect(done).toHaveBeenCalledTimes(1)
    expect(motion.walking()).toBe(false)

    const other = people()
    other.motion.walkTo(NEAR, false)
    expect(other.motion.acting()).toBe(false)
    endActivityOnPause(true, other.motion)
    expect(other.motion.walking()).toBe(true)

    // Un-pausing does nothing to an activity under way.
    const again = people()
    void again.motion.perform("ambil-buku", NEAR)
    again.motion.walkTo(NEAR, false)
    endActivityOnPause(false, again.motion)
    expect(again.motion.acting()).toBe(true)
  })

  it("skip: in the pose at once, the promise kept", async () => {
    const { built, motion } = people()
    const done = vi.fn()
    void motion.perform("duduk-baca", [NEAR[0], NEAR[1] - 2]).then(done)
    motion.walkTo(NEAR, false)
    tick(motion, 3)
    motion.skip()
    await Promise.resolve()
    expect(done).toHaveBeenCalledTimes(1)
    expect(motion.acting()).toBe(false)
    expect(motion.walking()).toBe(false)
    expect(built.anda.body.position.y).toBeCloseTo(-POSES["duduk-baca"].drop)
    expect(built.anda.root.position.x).toBeCloseTo(NEAR[0])
  })

  it("a new tap resolves the one before", async () => {
    const { motion } = people()
    const first = vi.fn()
    void motion.perform("ambil-buku", NEAR).then(first)
    void motion.perform("duduk-baca", NEAR)
    await Promise.resolve()
    expect(first).toHaveBeenCalledTimes(1)
    expect(motion.acting()).toBe(true)
  })

  it("sits in the chair, and gets up where the walk ended before walking on", () => {
    const { built, motion } = people()
    const seat: Point2 = [NEAR[0], NEAR[1] - 0.8]
    void motion.perform("duduk-baca", [NEAR[0], 9], seat)
    motion.walkTo(NEAR, true)
    motion.skip()
    expect(built.anda.root.position.x).toBeCloseTo(seat[0])
    expect(built.anda.root.position.z).toBeCloseTo(seat[1])
    expect(built.held.buku.visible).toBe(false)
    motion.walkTo(ANDA_START, false)
    expect(built.anda.body.position.y).toBeCloseTo(0)
    expect(built.held.buku.visible).toBe(false)
    expect(motion.walking()).toBe(true)
    // It walks from the stand point, not through the chair.
    motion.update(0, 0)
    expect(built.anda.root.position.z).toBeCloseTo(NEAR[1])
  })

  it("never poses at a broken time", () => {
    const { built, motion } = people()
    void motion.perform("menulis", NEAR)
    motion.update(0, Number.NaN)
    motion.update(0, Number.NaN)
    expect(Number.isNaN(built.anda.torso.rotation.x)).toBe(false)
    expect(Number.isNaN(built.anda.body.position.y)).toBe(false)
  })
})

describe("motion: an activity done at once", () => {
  it("keeps the pose when the walk to that same spot comes after", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    motion.walkTo(NEAR, true)
    void motion.perform("duduk-baca", [NEAR[0], NEAR[1] - 2])
    motion.skip()
    motion.walkTo(NEAR, true)
    expect(motion.walking()).toBe(false)
    expect(built.anda.body.position.y).toBeCloseTo(-POSES["duduk-baca"].drop)
    // Somewhere else: up and away.
    motion.walkTo(ANDA_START, true)
    expect(built.anda.body.position.y).toBeCloseTo(0)
    expect(built.anda.root.position.x).toBeCloseTo(ANDA_START[0])
  })
})

describe("motion: the hook as an activity starts", () => {
  it("says which place's activity begins, once, as Anda reaches it", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const onActivity = vi.fn()
    const motion = createMotion(built, { onActivity })
    void motion.perform("menengadah", [1, 1], null, "peta-bintang")
    motion.walkTo(NEAR, false)
    motion.update(0.02, 0.02)
    // Still walking there: the stars wait for Anda.
    expect(onActivity).not.toHaveBeenCalled()
    for (let i = 2; i < 100; i++) motion.update(i * 0.02, 0.02)
    expect(onActivity).toHaveBeenCalledTimes(1)
    expect(onActivity).toHaveBeenCalledWith("peta-bintang")
  })

  it("says nothing for an activity done at once (skip)", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const onActivity = vi.fn()
    const motion = createMotion(built, { onActivity })
    motion.walkTo(NEAR, true)
    void motion.perform("menengadah", [1, 1], null, "peta-bintang")
    motion.skip()
    motion.update(0, 0.02)
    expect(onActivity).not.toHaveBeenCalled()
  })
})

describe("motion: breathing and glancing while standing idle (spec 3H tambahan §2.2)", () => {
  function standing() {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    return { anda: built.anda, motion, base: built.anda.chest.position.y }
  }

  it("breathes only with the ambient motion on, and is still again when it goes off", () => {
    const { anda, motion, base } = standing()
    motion.update(1, 0.1)
    expect(anda.chest.position.y).toBe(base)
    motion.setAmbient(true)
    motion.update(1, 0.1)
    expect(anda.chest.position.y).toBeGreaterThan(base)
    expect(anda.chest.position.y).toBeLessThanOrEqual(base + BREATH_LIFT)
    // Mid-glance: the head turns aside.
    motion.update(0.6, 0.1)
    expect(anda.head.rotation.y).toBeCloseTo(0.35)
    motion.setAmbient(false)
    motion.update(2, 0.1)
    expect(anda.chest.position.y).toBe(base)
    expect(anda.head.rotation.y).toBe(0)
  })

  it("does not breathe while walking", () => {
    const { anda, motion, base } = standing()
    motion.setAmbient(true)
    motion.walkTo(NEAR, false)
    motion.update(1, 0.1)
    expect(motion.walking()).toBe(true)
    expect(anda.chest.position.y).toBe(base)
    expect(anda.head.rotation.y).toBe(0)
  })

  it("does not breathe in an activity's pose", () => {
    const { anda, motion, base } = standing()
    motion.setAmbient(true)
    motion.walkTo(NEAR, true)
    void motion.perform("duduk-baca", [NEAR[0], NEAR[1] + 2])
    motion.skip()
    motion.update(0.6, 0.1)
    expect(anda.chest.position.y).toBe(base)
    expect(anda.head.rotation.y).toBe(0)
  })
})

describe("motion: the walk's stride", () => {
  it("swings each arm against its own leg, the elbows bent a little", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    motion.walkTo(NEAR, false)
    expect(motion.walking()).toBe(true)
    const { arms, legs, elbows } = built.anda
    let seen = 0
    for (let i = 1; i < 60; i++) {
      motion.update(i * 0.02, 0.02)
      if (!motion.walking()) break
      for (const side of [0, 1]) {
        const leg = legs[side].hip.rotation.x
        const arm = arms[side].rotation.x
        if (Math.abs(leg) > 0.05) {
          expect(Math.sign(arm)).toBe(-Math.sign(leg))
          seen++
        }
        expect(-elbows[side].rotation.x).toBeGreaterThan(0)
        expect(-elbows[side].rotation.x).toBeLessThanOrEqual(0.15 + 0.25 + 1e-9)
      }
    }
    expect(seen).toBeGreaterThan(4)
  })
})

describe("handAway (the camera looks from +X +Z)", () => {
  it("is false facing the room or the shelf wall, true facing the window wall", () => {
    expect(handAway(0)).toBe(false) // +Z, out of the armchair
    expect(handAway(-Math.PI / 2)).toBe(false) // -X, the shelves and the door
    expect(handAway(Math.PI)).toBe(true) // -Z, the plant and the cabinet
    expect(handAway(Math.PI / 2)).toBe(true) // +X
  })
})

describe("motion: driven by the keys or the stick (spec 3H tambahan §3.4, §3.5)", () => {
  function driven() {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    return { built, motion, root: built.anda.root }
  }

  it("walks at WALK_SPEED along the direction, and stands when let go", () => {
    const { built, motion, root } = driven()
    const x0 = root.position.x
    // West: the way NEAR lies, free of furniture.
    motion.drive([-1, 0], 1)
    expect(motion.driving()).toBe(true)
    motion.update(0, 0.5)
    expect(root.position.x).toBeCloseTo(x0 - WALK_SPEED * 0.5)
    expect(motion.at()[0]).toBeCloseTo(root.position.x)
    motion.drive(null, 0)
    expect(motion.driving()).toBe(false)
    expect(built.anda.legs[0].hip.rotation.x).toBe(0)
    expect(built.anda.body.position.y).toBe(0)
  })

  it("goes at the share of the speed it is given", () => {
    const { motion, root } = driven()
    const x0 = root.position.x
    motion.drive([-1, 0], 0.5)
    motion.update(0, 0.5)
    expect(root.position.x).toBeCloseTo(x0 - WALK_SPEED * 0.25)
  })

  it("an amount of 0 stops it", () => {
    const { motion } = driven()
    motion.drive([1, 0], 1)
    motion.drive([1, 0], 0)
    expect(motion.driving()).toBe(false)
  })

  it("turns toward the way of travel by at most TURN_SPEED a second", () => {
    const { motion, root } = driven()
    root.rotation.y = 0
    motion.drive([0, -1], 1)
    motion.update(0, 0.1)
    expect(Math.abs(root.rotation.y)).toBeLessThanOrEqual(
      TURN_SPEED * 0.1 + 1e-9
    )
    expect(Math.abs(root.rotation.y)).toBeGreaterThan(0)
    for (let i = 0; i < 20; i++) motion.update(0.1 * (i + 1), 0.1)
    expect(Math.abs(Math.abs(root.rotation.y) - Math.PI)).toBeLessThan(1e-6)
  })

  it("never ends in the wall or the furniture", () => {
    const { motion, root } = driven()
    motion.drive([-1, 0], 1)
    for (let i = 0; i < 400; i++) motion.update(i * 0.02, 0.02)
    expect(root.position.x).toBeGreaterThanOrEqual(0.3 - 1e-9)
  })

  it("ends an activity under way: the promise resolves and the prop goes", async () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    const done = vi.fn()
    void motion.perform("ambil-buku", [NEAR[0], NEAR[1] - 2]).then(done)
    motion.walkTo(NEAR, true)
    motion.update(0, 0.3)
    expect(built.held.buku.visible).toBe(true)
    motion.drive([1, 0], 1)
    await Promise.resolve()
    expect(done).toHaveBeenCalledTimes(1)
    expect(built.held.buku.visible).toBe(false)
    expect(motion.acting()).toBe(false)
  })

  it("from a chair, stands up first, then walks from where the walk ended", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    const root = built.anda.root
    const seat: Point2 = [NEAR[0], NEAR[1] - 0.8]
    void motion.perform("duduk-baca", [NEAR[0], 9], seat)
    motion.walkTo(NEAR, true)
    motion.skip()
    motion.drive([1, 0], 1)
    // Up from the chair at once, but not yet walking.
    expect(root.position.x).toBeCloseTo(NEAR[0])
    expect(root.position.z).toBeCloseTo(NEAR[1])
    motion.update(0, 0.1)
    expect(root.position.x).toBeCloseTo(NEAR[0])
    // Halfway up: the hips still lowered, but less than on the chair.
    expect(built.anda.body.position.y).toBeLessThan(0)
    expect(built.anda.body.position.y).toBeGreaterThan(
      -POSES["duduk-baca"].drop
    )
    for (let i = 1; i <= 3; i++) motion.update(0.1 * i, 0.1)
    motion.update(0.4, 0.1)
    expect(root.position.x).toBeGreaterThan(NEAR[0])
    expect(root.position.z).toBeCloseTo(NEAR[1])
  })

  it("cancels a walk to a spot", () => {
    const { motion } = driven()
    motion.walkTo(NEAR, false)
    expect(motion.walking()).toBe(true)
    motion.drive([0, 1], 1)
    expect(motion.walking()).toBe(false)
  })

  it("does not breathe or glance while driven", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    const base = built.anda.chest.position.y
    motion.setAmbient(true)
    motion.update(1, 0.1)
    expect(built.anda.chest.position.y).toBeGreaterThan(base)
    motion.drive([1, 0], 1)
    motion.update(1.1, 0.1)
    expect(built.anda.chest.position.y).toBe(base)
    expect(built.anda.head.rotation.y).toBe(0)
  })

  it("a tap on a place while driven ends the driving: only the route moves Anda", () => {
    const { built, motion, root } = driven()
    motion.drive([1, 0], 1)
    motion.walkTo(NEAR, false)
    expect(motion.driving()).toBe(false)
    const from = root.position.x
    motion.update(0, 0.1)
    // Westward along the route, not eastward under the held keys too.
    expect(root.position.x).toBeLessThan(from)
    expect(built.anda.legs[0].hip.rotation.x).toBe(0)
    motion.drive([1, 0], 1)
    void motion.perform("ambil-buku", NEAR)
    expect(motion.driving()).toBe(false)
  })

  it("perform while driven ends the driving", () => {
    const { motion, root } = driven()
    motion.drive([1, 0], 1)
    void motion.perform("ambil-buku", [NEAR[0], NEAR[1] - 2])
    expect(motion.driving()).toBe(false)
    const x = root.position.x
    motion.update(0, 0.1)
    expect(root.position.x).toBeLessThanOrEqual(x + 1e-9)
  })

  it("letting go during the stand-up finishes standing", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    const seat: Point2 = [NEAR[0], NEAR[1] - 0.8]
    void motion.perform("duduk-baca", [NEAR[0], 9], seat)
    motion.walkTo(NEAR, true)
    motion.skip()
    motion.drive([1, 0], 1)
    motion.update(0, 0.1)
    motion.drive(null, 0)
    const { anda } = built
    const standing = buildPeople(createKit(new THREE.Scene()), ANDA_START).anda
    expect(anda.body.position.y).toBe(0)
    expect(anda.chest.rotation.x).toBeCloseTo(standing.chest.rotation.x)
    expect(anda.torso.rotation.x).toBeCloseTo(standing.torso.rotation.x)
    for (const i of [0, 1]) {
      expect(anda.arms[i].rotation.x).toBeCloseTo(standing.arms[i].rotation.x)
      expect(anda.elbows[i].rotation.x).toBeCloseTo(
        standing.elbows[i].rotation.x
      )
    }
  })

  it("walkTo the spot already stood on and standing changes nothing", () => {
    const built = buildPeople(createKit(new THREE.Scene()), ANDA_START)
    const motion = createMotion(built)
    built.anda.root.rotation.y = 1.2
    built.anda.head.rotation.y = 0.3
    motion.walkTo([ANDA_START[0] + 0.004, ANDA_START[1]], false)
    expect(motion.walking()).toBe(false)
    expect(built.anda.root.rotation.y).toBe(1.2)
    expect(built.anda.head.rotation.y).toBe(0.3)
  })
})

describe("the scarf and the robe swing (spec 3H lanjutan §3.1)", () => {
  it("trail while walking, then settle once Anda stops", () => {
    const people = buildPeople(createKit(new THREE.Scene()), [4.6, 6.2])
    const motion = createMotion(people)
    motion.drive([-1, 0], 1)
    let t = 0
    for (let i = 0; i < 60; i++) motion.update((t += 1 / 60), 1 / 60)
    expect(people.anda.scarfEnds[0].rotation.x).toBeLessThan(-0.1)
    expect(motion.busy()).toBe(true)
    motion.drive(null, 0)
    for (let i = 0; i < 240; i++) motion.update((t += 1 / 60), 1 / 60)
    expect(people.anda.scarfEnds[0].rotation.x).toBeCloseTo(0, 2)
    expect(motion.busy()).toBe(false)
  })
  it("nods the head with the step", () => {
    const people = buildPeople(createKit(new THREE.Scene()), [4.6, 6.2])
    gait(people.anda, 0)
    expect(people.anda.head.rotation.x).toBeCloseTo(0.06)
    gait(people.anda, null)
    expect(people.anda.head.rotation.x).toBe(0)
  })
})

const fresh = (seed = 1) => {
  const people = buildPeople(createKit(new THREE.Scene()), [4.6, 6.2])
  const motion = createMotion(people, {}, createSchedule(seeded(seed)))
  return { people, motion, anda: people.anda }
}
const runFor = (motion: Motion, from: number, seconds: number, dt = 1 / 30) => {
  let t = from
  for (; t < from + seconds; t += dt) motion.update(t, dt)
  return t
}

describe("blinking and looking (spec 3H lanjutan §3.1)", () => {
  it("blinks with the ambient motion on, never with it off", () => {
    const { motion, anda } = fresh()
    motion.setAmbient(true)
    let shut = 0
    let t = 0
    for (; t < 20; t += 1 / 30) {
      motion.update(t, 1 / 30)
      if (anda.eyes[0].scale.y < 0.5) shut++
    }
    expect(shut).toBeGreaterThan(0)
    motion.setAmbient(false)
    for (; t < 40; t += 1 / 30) {
      motion.update(t, 1 / 30)
      expect(anda.eyes[0].scale.y).toBe(1)
    }
  })
  it("turns the head toward the place Anda stands by, within ±0.8 rad", () => {
    const { motion, anda } = fresh()
    motion.setAmbient(true)
    const stand = spotOf("katalog").stand
    motion.walkTo(stand, true)
    anda.root.rotation.y = 0
    runFor(motion, 0, 2)
    const [fx, fz] = facingOf("katalog")
    const want = Math.atan2(fx - stand[0], fz - stand[1])
    const expected = Math.max(
      -0.8,
      Math.min(0.8, Math.atan2(Math.sin(want), Math.cos(want)))
    )
    expect(anda.head.rotation.y).toBeCloseTo(expected, 1)
  })
})

describe("fidgets (spec 3H lanjutan §3.2)", () => {
  it("plays one 10 to 20 s into standing idle, with the ambient motion on", () => {
    const { motion, anda } = fresh(5)
    motion.setAmbient(true)
    let moved = false
    let t = 0
    for (; t < 22; t += 1 / 30) {
      motion.update(t, 1 / 30)
      const z = anda.arms.map((a) => a.rotation.z)
      const x = anda.arms.map((a) => a.rotation.x)
      if (
        Math.abs(x[0]) + Math.abs(x[1]) > 0.3 ||
        Math.abs(anda.head.rotation.y) > 0.4 ||
        Math.abs(z[0] + 0.07) > 0.2 ||
        Math.abs(z[1] - 0.07) > 0.2
      ) {
        moved = true
      }
    }
    expect(moved).toBe(true)
  })
  it("plays none with the ambient motion off", () => {
    const { motion, anda } = fresh(5)
    runFor(motion, 0, 40)
    expect(anda.arms[1].rotation.z).toBeCloseTo(0.07)
    expect(anda.arms[1].rotation.x).toBeCloseTo(0)
  })
  it("fades out within 0.2 s once Anda walks", () => {
    const { motion, anda } = fresh(5)
    motion.setAmbient(true)
    expect(motion.react("lambai")).toBe(true)
    const t = runFor(motion, 0, 0.5)
    motion.drive([-1, 0], 1)
    runFor(motion, t, 0.25)
    expect(anda.arms[1].rotation.z).toBeCloseTo(0.07, 1)
  })
})

describe("reactions (spec 3H lanjutan §3.3)", () => {
  it("waves at rendah too (the ambient motion off), and keeps the stage drawing while it does", () => {
    const { motion, anda } = fresh()
    expect(motion.react("lambai")).toBe(true)
    expect(motion.busy()).toBe(true)
    runFor(motion, 0, 0.9)
    expect(anda.arms[1].rotation.z).toBeGreaterThan(2)
    runFor(motion, 0.9, 1.2)
    expect(motion.busy()).toBe(false)
    expect(anda.arms[1].rotation.z).toBeCloseTo(0.07)
  })
  it("ignores a reaction while walking, driven, acting or posed", () => {
    const { motion } = fresh()
    motion.drive([1, 0], 1)
    expect(motion.react("lambai")).toBe(false)
    motion.drive(null, 0)
    void motion.perform("ambil-buku", facingOf("rak"), null, "rak")
    expect(motion.react("lompat")).toBe(false)
    motion.skip()
    // In the activity's pose (actFrom kept): still no reaction.
    expect(motion.react("lambai")).toBe(false)
  })
  it("shuts the eyes in a smile through the hop", () => {
    const { motion, anda } = fresh()
    motion.react("lompat")
    runFor(motion, 0, 0.6)
    expect(anda.happyEyes[0].visible).toBe(true)
    runFor(motion, 0.6, 1)
    expect(anda.happyEyes[0].visible).toBe(false)
  })
})
