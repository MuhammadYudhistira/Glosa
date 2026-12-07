import * as THREE from "three"
import { beforeAll, describe, expect, it } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { STAND } from "./activities"
import {
  FIDGETS,
  GESTURE_SECONDS,
  type GestureDelta,
  type GestureId,
  ZERO,
  applyGesture,
  gesturePose,
  holdReaction,
  reactionAfterMoment,
} from "./gestures"
import { createKit } from "./kit"
import { applyPose, buildPeople } from "./people"

const IDS: Array<GestureId> = [...FIDGETS, "lambai", "lompat"]
const numbers = (d: GestureDelta) =>
  Object.entries(d).flatMap(([, v]) =>
    typeof v === "number" ? [v] : Array.isArray(v) ? v : []
  )

describe("the gestures (spec 3H lanjutan §3.2, §3.3)", () => {
  it.each(IDS)("%s starts and ends at rest", (id) => {
    for (const u of [0, 1]) {
      const d = gesturePose(id, u)
      for (const n of numbers(d)) expect(n).toBeCloseTo(0, 5)
      expect(d.happy).toBe(false)
    }
  })
  it.each(IDS)("%s keeps the joints within reach", (id) => {
    for (let u = 0; u <= 1; u += 0.05) {
      for (const n of numbers(gesturePose(id, u))) {
        expect(Math.abs(n)).toBeLessThanOrEqual(3)
      }
    }
  })
  it("has the spec's lengths", () => {
    expect(GESTURE_SECONDS).toEqual({
      kacamata: 1.6,
      syal: 1.5,
      regang: 2.2,
      sekeliling: 2.6,
      lambai: 1.8,
      lompat: 1.3,
    })
  })
  it("smiles with the eyes only at the stretch's top and through the hop", () => {
    expect(gesturePose("regang", 0.1).happy).toBe(false)
    expect(gesturePose("regang", 0.5).happy).toBe(true)
    expect(gesturePose("lompat", 0.5).happy).toBe(true)
    expect(gesturePose("lambai", 0.5).happy).toBe(false)
    expect(gesturePose("lambai", 0.5).smile).toBeGreaterThan(0.3)
  })
  it("raises the right arm out to wave, both arms up to hop", () => {
    expect(gesturePose("lambai", 0.5).armsOut[1]).toBeGreaterThan(2)
    expect(gesturePose("lambai", 0.5).armsOut[0]).toBe(0)
    const hop = gesturePose("lompat", 0.45)
    expect(hop.armsOut[0]).toBeGreaterThan(2)
    expect(hop.lift).toBeGreaterThan(0.1)
  })
  it("hops after a new star or a finished book, else plays what waited", () => {
    expect(reactionAfterMoment(["star"], null)).toBe("lompat")
    expect(reactionAfterMoment(["gallery", "shelf"], "lambai")).toBe("lompat")
    expect(reactionAfterMoment(["shelf"], "lambai")).toBe("lambai")
    expect(reactionAfterMoment(["shelf"], null)).toBeNull()
  })
  it("holds a hop over a wave while a moment plays", () => {
    expect(holdReaction(null, "lambai")).toBe("lambai")
    expect(holdReaction("lompat", "lambai")).toBe("lompat")
    expect(holdReaction("lambai", "lompat")).toBe("lompat")
  })
  it("ZERO adds nothing", () => {
    for (const n of numbers(ZERO)) expect(n).toBe(0)
  })
})

describe("applyGesture", () => {
  beforeAll(() => stubCanvas())
  it("adds to the pose, and weight 0 leaves it as it was", () => {
    const { anda } = buildPeople(createKit(new THREE.Scene()), [4, 4])
    applyPose(anda, STAND)
    const before = anda.arms[1].rotation.z
    applyGesture(anda, gesturePose("lambai", 0.5), 0)
    expect(anda.arms[1].rotation.z).toBeCloseTo(before)
    applyGesture(anda, gesturePose("lambai", 0.5), 1)
    expect(anda.arms[1].rotation.z).toBeGreaterThan(before + 2)
    expect(anda.mouth.scale.x).toBeGreaterThan(1.3)
  })
  it("shows the smiling eyes instead of the open ones when happy", () => {
    const { anda } = buildPeople(createKit(new THREE.Scene()), [4, 4])
    applyPose(anda, STAND)
    applyGesture(anda, gesturePose("lompat", 0.5), 1)
    for (const eye of anda.eyes) expect(eye.visible).toBe(false)
    for (const arc of anda.happyEyes) expect(arc.visible).toBe(true)
    applyGesture(anda, ZERO, 1)
    for (const eye of anda.eyes) expect(eye.visible).toBe(true)
    for (const arc of anda.happyEyes) expect(arc.visible).toBe(false)
  })
})
