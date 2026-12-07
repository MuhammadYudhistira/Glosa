import { describe, expect, it } from "vitest"
import {
  BLINK_MAX,
  BLINK_MIN,
  BLINK_SECONDS,
  FIDGET_MAX,
  FIDGET_MIN,
  createSchedule,
  seeded,
} from "./gesture-schedule"

const DT = 1 / 30

describe("blinking (spec 3H lanjutan §3.1)", () => {
  it("blinks every 3 to 6 s, for 0.14 s", () => {
    const s = createSchedule(seeded(1))
    const starts: Array<number> = []
    let shut = false
    let shutFrames = 0
    for (let t = 0; t < 120; t += DT) {
      const now = s.blink(t)
      if (now && !shut) starts.push(t)
      if (now) shutFrames++
      shut = now
    }
    const gaps = starts.slice(1).map((t, i) => t - starts[i])
    expect(gaps.length).toBeGreaterThan(15)
    for (const gap of gaps) {
      expect(gap).toBeGreaterThanOrEqual(BLINK_MIN - DT)
      expect(gap).toBeLessThanOrEqual(BLINK_MAX + BLINK_SECONDS + 2 * DT)
    }
    expect(shutFrames / starts.length).toBeCloseTo(BLINK_SECONDS / DT, 0)
  })
  it("does not blink for a missed stretch of time", () => {
    const s = createSchedule(seeded(2))
    s.blink(0)
    expect(s.blink(1000)).toBe(false)
  })
})

describe("fidgets (spec 3H lanjutan §3.2, §3.4)", () => {
  const firsts = (seed: number) => {
    const s = createSchedule(seeded(seed))
    for (let t = 0; t < 30; t += DT) if (s.fidget(t, true)) return t
    return null
  }
  it("starts the first one 10 to 20 s into standing idle", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const t = firsts(seed)
      expect(t).not.toBeNull()
      expect(t!).toBeGreaterThanOrEqual(FIDGET_MIN - DT)
      expect(t!).toBeLessThanOrEqual(FIDGET_MAX + DT)
    }
  })
  it("never repeats one right after itself", () => {
    const s = createSchedule(seeded(3))
    const picked: Array<string> = []
    for (let t = 0; t < 1200; t += DT) {
      const f = s.fidget(t, true)
      if (f) picked.push(f)
    }
    expect(picked.length).toBeGreaterThan(30)
    for (let i = 1; i < picked.length; i++) {
      expect(picked[i]).not.toBe(picked[i - 1])
    }
  })
  it("stretches twice as often after a minute idle", () => {
    const share = (from: number, to: number) => {
      let stretch = 0
      let all = 0
      for (let seed = 1; seed <= 200; seed++) {
        const s = createSchedule(seeded(seed))
        for (let t = 0; t < to; t += 0.1) {
          const f = s.fidget(t, true)
          if (f && t >= from) {
            all++
            if (f === "regang") stretch++
          }
        }
      }
      return stretch / all
    }
    // With weight 2 and no consecutive repeats, stationary share rises from 1/4 to 1/3 (1.33x).
    expect(share(60, 180)).toBeGreaterThan(share(0, 60) * 1.25)
  })
  it("starts over once Anda moves", () => {
    const s = createSchedule(seeded(4))
    for (let t = 0; t < 9; t += DT) s.fidget(t, true)
    s.fidget(9, false)
    for (let t = 9; t < 9 + FIDGET_MIN - 0.5; t += DT) {
      expect(s.fidget(t, true)).toBeNull()
    }
  })
})
