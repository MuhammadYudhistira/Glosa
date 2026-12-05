import { describe, expect, it, vi } from "vitest"
import {
  type Activity,
  MAX_STEP,
  ambientOnly,
  createFrameLoop,
  moving,
  viewMoved,
} from "./frame-loop"

/** A requestAnimationFrame that runs only when the test says so. */
function fakeFrames() {
  let queue: Array<{ id: number; run: (now: number) => void }> = []
  let next = 1
  let now = 1000
  return {
    request: (run: (now: number) => void) => {
      const id = next++
      queue.push({ id, run })
      return id
    },
    cancel: (id: number) => {
      queue = queue.filter((frame) => frame.id !== id)
    },
    /** How many frames are waiting. */
    pending: () => queue.length,
    /** Runs the frames waiting now, `ms` after the last. */
    flush: (ms = 16) => {
      now += ms
      const due = queue
      queue = []
      for (const frame of due) frame.run(now)
    },
  }
}

function setup(step: (now: number, dt: number) => boolean = () => false) {
  const frames = fakeFrames()
  const draw = vi.fn()
  const stepSpy = vi.fn(step)
  let runs = true
  const loop = createFrameLoop({
    step: stepSpy,
    draw,
    canRun: () => runs,
    request: frames.request,
    cancel: frames.cancel,
  })
  return {
    frames,
    draw,
    step: stepSpy,
    loop,
    hide: (hidden: boolean) => {
      runs = !hidden
    },
  }
}

const IDLE: Activity = {
  walking: false,
  panning: false,
  blending: false,
  measuring: false,
  decor: false,
  acting: false,
  moment: false,
  ambient: false,
}

describe("what keeps the frames coming (spec 3F ยง3.6)", () => {
  it("nothing moving: no more frames", () => {
    expect(moving(IDLE)).toBe(false)
  })

  it.each(Object.keys(IDLE) as Array<keyof Activity>)(
    "%s alone keeps them coming",
    (reason) => {
      expect(moving({ ...IDLE, [reason]: true })).toBe(true)
    }
  )
})

describe("ambientOnly (spec 3H ง5.4)", () => {
  it("is true when only the ambient motion runs", () => {
    expect(ambientOnly({ ...IDLE, ambient: true })).toBe(true)
  })
  it("is false when nothing runs, or anything else does too", () => {
    expect(ambientOnly(IDLE)).toBe(false)
    expect(ambientOnly({ ...IDLE, ambient: true, walking: true })).toBe(false)
    expect(ambientOnly({ ...IDLE, ambient: true, measuring: true })).toBe(false)
  })
})

describe("viewMoved", () => {
  const view = { target: [5, 0, 5] as [number, number, number], zoom: 1.5 }

  it("sees a pan or a zoom", () => {
    expect(viewMoved(view, { ...view, target: [5.01, 0, 5] })).toBe(true)
    expect(viewMoved(view, { ...view, zoom: 1.6 })).toBe(true)
  })

  it("ignores the damping's last, invisible steps", () => {
    expect(viewMoved(view, view)).toBe(false)
    expect(viewMoved(view, { ...view, target: [5.00005, 0, 4.99995] })).toBe(
      false
    )
  })
})

describe("createFrameLoop", () => {
  it("draws nothing until asked", () => {
    const { frames, draw } = setup()
    expect(frames.pending()).toBe(0)
    expect(draw).not.toHaveBeenCalled()
  })

  it("idle: one invalidate draws exactly one frame, then the loop stops", () => {
    const { frames, draw, loop } = setup()
    loop.invalidate()
    loop.invalidate()
    loop.invalidate()
    expect(frames.pending()).toBe(1)
    frames.flush()
    expect(draw).toHaveBeenCalledTimes(1)
    expect(frames.pending()).toBe(0)
    frames.flush()
    expect(draw).toHaveBeenCalledTimes(1)
  })

  it("keeps drawing while something moves, and the frame it stops in too", () => {
    let left = 3
    const { frames, draw, loop } = setup(() => --left > 0)
    loop.invalidate()
    frames.flush()
    frames.flush()
    expect(frames.pending()).toBe(1)
    frames.flush()
    expect(draw).toHaveBeenCalledTimes(3)
    expect(frames.pending()).toBe(0)
  })

  it("a change made while stepping is drawn by that frame, not one more", () => {
    let loop: ReturnType<typeof createFrameLoop> | null = null
    const set = setup(() => {
      loop?.invalidate()
      return false
    })
    loop = set.loop
    loop.invalidate()
    set.frames.flush()
    expect(set.draw).toHaveBeenCalledTimes(1)
    expect(set.frames.pending()).toBe(0)
  })

  it("steps by the time between frames, at most MAX_STEP, and by 0 after a stop", () => {
    let left = 3
    const { frames, step, loop } = setup(() => --left > 0)
    loop.invalidate()
    frames.flush(500)
    frames.flush(20)
    frames.flush(200)
    expect(step.mock.calls.map(([, dt]) => dt)).toEqual([0, 0.02, MAX_STEP])
    // Stopped: the time that passed since does not count.
    left = 1
    frames.flush(5000)
    loop.invalidate()
    frames.flush(16)
    expect(step.mock.calls.at(-1)?.[1]).toBe(0)
  })

  it("resume: the next frame does not count the time since the last one", () => {
    const { frames, step, loop } = setup(() => true)
    loop.invalidate()
    frames.flush()
    frames.flush(30)
    expect(step.mock.calls.at(-1)?.[1]).toBeCloseTo(0.03)
    loop.resume()
    frames.flush(40)
    expect(step.mock.calls.at(-1)?.[1]).toBe(0)
    expect(frames.pending()).toBe(1)
  })

  it("stops where it may not run (a hidden tab) and starts again when asked", () => {
    const { frames, draw, loop, hide } = setup(() => true)
    loop.invalidate()
    frames.flush()
    hide(true)
    frames.flush()
    expect(draw).toHaveBeenCalledTimes(1)
    expect(frames.pending()).toBe(0)
    loop.invalidate()
    expect(frames.pending()).toBe(0)
    hide(false)
    loop.invalidate()
    frames.flush()
    expect(draw).toHaveBeenCalledTimes(2)
  })

  it("dispose cancels the waiting frame and ignores later requests", () => {
    const { frames, draw, loop } = setup(() => true)
    loop.invalidate()
    loop.dispose()
    expect(frames.pending()).toBe(0)
    loop.invalidate()
    expect(frames.pending()).toBe(0)
    expect(draw).not.toHaveBeenCalled()
  })

  it("draws ambient-only frames at most 30 times a second", () => {
    const frames: Array<(now: number) => void> = []
    const draw = vi.fn()
    const loop = createFrameLoop({
      step: () => true,
      draw,
      canRun: () => true,
      throttle: () => true,
      request: (run) => frames.push(run),
      cancel: () => undefined,
    })
    loop.invalidate()
    for (let i = 0; i <= 60; i++) frames.shift()?.(i * (1000 / 60)) // one second at 60 Hz
    expect(draw.mock.calls.length).toBeGreaterThanOrEqual(29)
    expect(draw.mock.calls.length).toBeLessThanOrEqual(31)
  })

  it("steps by the time since the last drawn frame while throttled", () => {
    const frames: Array<(now: number) => void> = []
    const dts: Array<number> = []
    const loop = createFrameLoop({
      step: (_now, dt) => {
        dts.push(dt)
        return true
      },
      draw: () => undefined,
      canRun: () => true,
      throttle: () => true,
      request: (run) => frames.push(run),
      cancel: () => undefined,
    })
    loop.invalidate()
    for (let i = 0; i <= 6; i++) frames.shift()?.(i * (1000 / 60))
    // The skipped frames do not step: the motion does not slow down.
    expect(dts.length).toBeLessThan(5)
    expect(dts.slice(1).every((dt) => Math.abs(dt - 1 / 30) < 0.003)).toBe(true)
  })

  it("draws the first frame after a stop at once, throttled or not", () => {
    const frames: Array<(now: number) => void> = []
    const draw = vi.fn()
    let more = true
    const loop = createFrameLoop({
      step: () => more,
      draw,
      canRun: () => true,
      throttle: () => true,
      request: (run) => frames.push(run),
      cancel: () => undefined,
    })
    loop.invalidate()
    frames.shift()?.(0)
    more = false
    for (let i = 1; i <= 3 && frames.length > 0; i++) frames.shift()?.(i * 40)
    const drawn = draw.mock.calls.length
    loop.invalidate() // a tap, 5 ms later
    frames.shift()?.(3 * 40 + 5)
    expect(draw.mock.calls.length).toBe(drawn + 1)
  })
})
