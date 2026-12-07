import {
  ACTIVITY_SECONDS,
  type ActivityId,
  HELD,
  STAND,
  WALK_SPEED,
  breath,
  facingOf,
  idleLook,
  poseAt,
  walkSpeed,
} from "./activities"
import { type Schedule, createSchedule } from "./gesture-schedule"
import {
  GESTURE_SECONDS,
  type GestureId,
  type Reaction,
  ZERO,
  applyGesture,
  gesturePose,
} from "./gestures"
import {
  ANDA_RADIUS,
  type HotspotId,
  type Point2,
  WALK_BOUNDS,
  walkBlockers,
} from "./layout"
import { type Figure, type People, applyPose, drapeRobe } from "./people"
import { RUN_START, type Run, finishRun, stepRun } from "./run"
import { NEAR_PLACE_M, TURN_SPEED, nearestPlace, steerStep } from "./steer"
import {
  REST,
  type Spring,
  atRest,
  robeTarget,
  scarfTarget,
  springStep,
} from "./sway"
import {
  type Box2,
  advance,
  findPath,
  nearestWalkable,
  sameBoxes,
  walkable,
} from "./walk"

/** How fast the stride swings, in radians per second. */
const CADENCE = 9
const BOB = 0.03
/** The head nods with each step (spec 3H lanjutan §3.1). */
const NOD = 0.06
const SWAY = (4 * Math.PI) / 180

/** How far the legs swing either way at full stride, and the arms with them. */
const LEG_SWING = 0.45
const ARM_SWING = 0.7 * LEG_SWING
/** The elbows, a little bent at rest, bend this much more as the arm swings ahead. */
const ELBOW_SWING = 0.25

/**
 * Each arm swings against the leg on its own side; a knee and an elbow bend
 * as their limb swings ahead.
 */
function stride(figure: Figure, swing: number) {
  const [left, right] = figure.legs
  left.hip.rotation.x = swing
  right.hip.rotation.x = -swing
  left.knee.rotation.x = Math.max(0, -swing) * 0.8
  right.knee.rotation.x = Math.max(0, swing) * 0.8
  const ahead = [swing * 0.7, -swing * 0.7]
  figure.arms.forEach((arm, i) => {
    arm.rotation.x = -ahead[i]
    const bend =
      STAND.elbows[i] + (ELBOW_SWING * Math.max(0, ahead[i])) / ARM_SWING
    figure.elbows[i].rotation.x = -bend
  })
}

/**
 * The body bobs ±BOB (lowest with the legs apart, highest as they pass) and
 * the hips sway ±4° toward the leg they stand on, while the chest keeps
 * level, so the head stays steady; `phase` null stands still.
 */
export function gait(figure: Figure, phase: number | null) {
  const sway = phase === null ? 0 : SWAY * Math.sin(phase)
  figure.body.position.y = phase === null ? 0 : BOB * Math.cos(2 * phase)
  figure.body.rotation.z = sway
  figure.chest.rotation.z = -sway
  figure.torso.rotation.x = 0
  figure.head.rotation.z = 0
  figure.head.rotation.x = phase === null ? 0 : NOD * Math.cos(2 * phase)
  stride(figure, phase === null ? 0 : Math.sin(phase) * LEG_SWING)
  drapeRobe(figure)
}

/**
 * Standing idle at time t (spec 3H tambahan §2.2): with `on`, the chest
 * rises and falls with the breath and the head glances aside now and then;
 * else both are still. `chestY`: the chest's place at rest.
 */
export function idle(figure: Figure, chestY: number, t: number, on: boolean) {
  figure.chest.position.y = chestY + (on ? breath(t) : 0)
  figure.head.rotation.y = on ? idleLook(t) : 0
}

const easeOut = (k: number) => 1 - Math.pow(1 - k, 3)

/** How long Anda takes to stand up from a pose before walking (spec 3H tambahan §3.5). */
const STAND_UP_SECONDS = 0.3

/**
 * Whether Anda, turned `turn` about Y, holds the working hand (`arms[1]`,
 * on the figure's +X side) away from the camera, which always looks from
 * +X +Z (CAMERA_OFFSET). Then the figure is mirrored for the activity, so
 * the watering can or the reaching arm shows.
 */
export function handAway(turn: number): boolean {
  return Math.cos(turn) - Math.sin(turn) < 0
}

/**
 * The pause rule (spec 3F §4.5): pausing ends an activity under way in its
 * pose, so its page does not wait behind the popup. A plain walk is left to
 * go on after the pause, and un-pausing does nothing.
 */
export function endActivityOnPause(
  paused: boolean,
  motion: Pick<Motion, "acting" | "skip">
): void {
  if (paused && motion.acting()) motion.skip()
}

export type Motion = {
  /** Poses everything at time t (seconds); dt is the time since the last frame. */
  update: (t: number, dt: number) => void
  /** Sends "Anda" to a spot around the furniture, walking or at once; nowhere when no path leads there. */
  walkTo: (spot: Point2, instant: boolean) => void
  /** Ends a walk under way at its spot (the loop is about to stop). */
  finishWalk: () => void
  /** Whether a walk is under way (the stage keeps drawing until it ends). */
  walking: () => boolean
  /**
   * What else Anda walks around (the placed shop items' footprints). One
   * standing inside a new footprint steps out to the nearest free point; a
   * walk under way finds a new way to its spot.
   */
  setExtraBlockers: (boxes: Array<Box2>) => void
  /**
   * Does an activity once the walk under way ends (spec 3F §4A.1): turns to
   * `facing`, slides into `seat` when it is done sitting, and blends into its
   * pose, which it then keeps. Resolves when the pose is reached, or on
   * skip. A run still under way is resolved first. `place`: the hotspot it
   * is done for, told to `onActivity` as the activity starts.
   */
  perform: (
    activity: ActivityId,
    facing: Point2,
    seat?: Point2 | null,
    place?: HotspotId | null
  ) => Promise<void>
  /** Ends the walk and the activity at once, in the activity's pose; its promise resolves. */
  skip: () => void
  /** Back on the feet where the walk ended, empty-handed (every walk starts so). */
  rest: () => void
  /** Whether a run is on its way or acting (the stage keeps drawing until it ends). */
  acting: () => boolean
  /** Something of Anda still moves on its own: the scarf and the robe settling, or a reaction under way. The stage keeps drawing. */
  busy: () => boolean
  /**
   * A wave or a hop (spec 3H lanjutan §3.3), standing idle only: true when it
   * starts; ignored on the way, driven, or in an activity or its pose.
   */
  react: (id: Reaction) => boolean
  /**
   * The ambient motion (spec 3H tambahan §2.2): while on, Anda breathes and
   * glances aside when standing idle; off, both stop.
   */
  setAmbient: (on: boolean) => void
  /**
   * Walks Anda along a floor direction (length 1) at `amount` (0..1) of the
   * walking speed, until told `null` or 0 (spec 3H tambahan §3.4). Cancels a
   * walk to a spot and an activity; from a pose, Anda stands up first.
   */
  drive: (dir: Point2 | null, amount: number) => void
  /** Whether Anda is being driven. */
  driving: () => boolean
  /** Where Anda stands, on the floor (x, z). */
  at: () => Point2
}

export type MotionHooks = {
  /** An activity starts, Anda there (not when done at once): e.g. the stars flash for "peta-bintang". */
  onActivity?: (place: HotspotId) => void
}

/** The study's light animation: Anda walking and doing the hotspots' activities (spec 3F §3.1, §4A.1); the ring stays still (§3.6). */
export function createMotion(
  people: People,
  hooks: MotionHooks = {},
  schedule: Schedule = createSchedule()
): Motion {
  const figure = people.anda
  const root = figure.root
  const chestY = figure.chest.position.y
  let ambient = false
  let route: Array<Point2> = []
  let leg = 0
  let legProgress = 0
  let extra: Array<Box2> = []
  const blockers = () => [...walkBlockers(), ...extra]
  /** Metres per second, set once per walk from its length (at most 0.9 s). */
  let speed = walkSpeed(0)

  /** The tap under way: its run, what it does, and the promise to resolve. */
  let run: Run | null = null
  let activity: ActivityId | null = null
  let place: HotspotId | null = null
  let facing: Point2 = [0, 0]
  let seat: Point2 | null = null
  let resolve: (() => void) | null = null
  /** Where the activity began (the walk's end) and which way Anda faced then; null when standing. */
  let actFrom: { at: Point2; turn: number } | null = null
  /** The way Anda is driven (a floor direction and a share of the speed), or null. */
  let driven: { dir: Point2; amount: number } | null = null
  /** Standing up from the activity's pose before walking: seconds left, and which pose. */
  let standUp = 0
  let standFrom: ActivityId | null = null
  /** Stride phase this frame, or null when not walking: drives the scarf and robe springs. */
  let stepPhase: number | null = null
  let scarf: [Spring, Spring] = [REST, REST]
  let robe: Spring = REST
  /** The gesture under way: which, when it began, and when it began to fade (interrupted); null: none. */
  let gesture: { id: GestureId; start: number; fadeAt: number | null } | null =
    null
  /** The head's turn toward a place, eased (spec 3H lanjutan §3.1). */
  let lookYaw = 0
  /** The last update's time, for a reaction asked between frames. */
  let now = 0
  const FADE_SECONDS = 0.2
  const LOOK_MAX = 0.8
  const LOOK_RATE = 4
  const isReaction = (id: GestureId) => id === "lambai" || id === "lompat"

  /** Turns Anda along leg `i` of the route, unless it has no length. */
  function face(i: number) {
    if (i < 0 || i + 1 >= route.length) return
    const a = route[i]
    const b = route[i + 1]
    const dx = b[0] - a[0]
    const dz = b[1] - a[1]
    if (Math.hypot(dx, dz) > 1e-6) root.rotation.y = Math.atan2(dx, dz)
  }

  function arrive() {
    const end = route.at(-1)
    if (end) root.position.set(end[0], 0, end[1])
    route = []
    gait(figure, null)
  }

  function walk(t: number, dt: number) {
    if (route.length === 0) return
    const step = advance(route, leg, legProgress, dt * speed)
    leg = step.leg
    legProgress = step.progress
    if (step.done) {
      arrive()
      return
    }
    root.position.set(step.at[0], 0, step.at[1])
    face(leg)
    stepPhase = t * CADENCE
    gait(figure, stepPhase)
  }

  /** Resolves the run's promise, once. */
  function settle() {
    const done = resolve
    resolve = null
    done?.()
  }

  /** Shows the activity `k` of the way (0: standing where the walk ended, 1: in its pose). */
  function act(k: number) {
    if (activity === null) return
    // A broken time must not leave the joints at NaN.
    const progress = Number.isFinite(k) ? Math.min(1, Math.max(0, k)) : 0
    actFrom ??= {
      at: [root.position.x, root.position.z],
      turn: root.rotation.y,
    }
    const eased = easeOut(progress)
    const [x0, z0] = actFrom.at
    const [x1, z1] = seat ?? actFrom.at
    root.position.set(x0 + (x1 - x0) * eased, 0, z0 + (z1 - z0) * eased)
    // Toward what the activity faces, the short way round, within its first half.
    const dx = facing[0] - x1
    const dz = facing[1] - z1
    if (Math.hypot(dx, dz) > 1e-6) {
      const target = Math.atan2(dx, dz)
      const turn = target - actFrom.turn
      const short = Math.atan2(Math.sin(turn), Math.cos(turn))
      root.rotation.y = actFrom.turn + short * Math.min(1, eased * 2)
      // Unseen at the start: standing, the figure is the same both ways.
      root.scale.x = handAway(target) ? -1 : 1
    }
    applyPose(figure, poseAt(activity, progress))
    const held = HELD[activity]
    for (const [name, thing] of Object.entries(people.held)) {
      thing.visible = name === held
    }
  }

  /** The prop shows only during the activity; the pose stays after. */
  function dropProp() {
    for (const thing of Object.values(people.held)) thing.visible = false
  }

  /** Moves the run under way on by dt: the walk there, then the activity. */
  function play(dt: number) {
    if (!run || run.phase === "done") return
    const before = run.phase
    run = stepRun(run, dt, route.length > 0)
    if (run.phase === "walk") return
    if (before === "walk" && place !== null) hooks.onActivity?.(place)
    act(run.t / ACTIVITY_SECONDS)
    if (run.phase === "done") {
      dropProp()
      settle()
    }
  }

  /** Rises from the activity's pose, then walks along the driven way (spec 3H tambahan §3.4). */
  function driveStep(t: number, dt: number) {
    if (!driven) return
    if (standUp > 0) {
      standUp = Math.max(0, standUp - dt)
      if (standFrom) {
        applyPose(figure, poseAt(standFrom, standUp / STAND_UP_SECONDS))
      }
      return
    }
    const { dir, amount } = driven
    const at: Point2 = [root.position.x, root.position.z]
    const next = steerStep(
      at,
      dir,
      WALK_SPEED * amount * dt,
      WALK_BOUNDS,
      blockers(),
      ANDA_RADIUS
    )
    root.position.set(next[0], 0, next[1])
    // Turn toward the way of travel, the short way round, at a limited rate.
    const target = Math.atan2(dir[0], dir[1])
    const turn = target - root.rotation.y
    const short = Math.atan2(Math.sin(turn), Math.cos(turn))
    const most = TURN_SPEED * dt
    root.rotation.y += Math.max(-most, Math.min(most, short))
    root.scale.x = 1
    const moved = next[0] !== at[0] || next[1] !== at[1]
    stepPhase = moved ? t * CADENCE : null
    gait(figure, stepPhase)
  }

  /** The scarf's ends and the robe trail the walk and settle after it (spec 3H lanjutan §3.1). */
  function swing(dt: number) {
    scarf = [
      springStep(scarf[0], scarfTarget(stepPhase, 0), dt),
      springStep(scarf[1], scarfTarget(stepPhase, 1), dt),
    ]
    robe = springStep(robe, robeTarget(stepPhase), dt)
    drapeRobe(figure)
    figure.scarfEnds[0].rotation.x = scarf[0].x
    figure.scarfEnds[1].rotation.x = scarf[1].x
    for (const panel of [
      figure.robe.left,
      figure.robe.right,
      figure.robe.back,
    ]) {
      panel.rotation.x += robe.x
    }
  }
  const swinging = () => !atRest(scarf[0]) || !atRest(scarf[1]) || !atRest(robe)

  /** The head toward the place Anda stands by, else the idle glance (spec 3H lanjutan §3.1). */
  function look(t: number, dt: number, still: boolean) {
    if (!ambient || !still) {
      lookYaw = 0
      figure.head.rotation.y = 0
      return
    }
    const nearby = nearestPlace(
      [root.position.x, root.position.z],
      NEAR_PLACE_M
    )
    if (nearby) {
      const [fx, fz] = facingOf(nearby)
      const world = Math.atan2(fx - root.position.x, fz - root.position.z)
      const turn = world - root.rotation.y
      const short = Math.atan2(Math.sin(turn), Math.cos(turn))
      const target = Math.max(-LOOK_MAX, Math.min(LOOK_MAX, short))
      lookYaw += (target - lookYaw) * Math.min(1, dt * LOOK_RATE)
      figure.head.rotation.y = lookYaw
      return
    }
    lookYaw += (0 - lookYaw) * Math.min(1, dt * LOOK_RATE)
    figure.head.rotation.y = lookYaw + idleLook(t)
  }

  /** Starts a fidget when due, fades one out when Anda moves, and adds the one under way. */
  function gestureStep(t: number, still: boolean) {
    const free = ambient && still && gesture === null
    const fidget = schedule.fidget(t, ambient && still)
    if (free && fidget) gesture = { id: fidget, start: t, fadeAt: null }
    if (!gesture) {
      applyGesture(figure, ZERO, 1)
      return
    }
    if (!still && gesture.fadeAt === null) gesture.fadeAt = t
    const u = (t - gesture.start) / GESTURE_SECONDS[gesture.id]
    const weight =
      gesture.fadeAt === null
        ? 1
        : Math.max(0, 1 - (t - gesture.fadeAt) / FADE_SECONDS)
    if (u >= 1 || weight <= 0) {
      gesture = null
      applyGesture(figure, ZERO, 1)
      return
    }
    applyGesture(figure, gesturePose(gesture.id, u), weight)
  }

  /** The eyes: a blink now and then with the ambient motion, not while smiling. */
  function blinkEyes(t: number) {
    const shut = ambient && schedule.blink(t) && figure.eyes[0].visible
    for (const eye of figure.eyes) eye.scale.y = shut ? 0.1 : 1
  }

  function react(id: Reaction): boolean {
    const running = run !== null && run.phase !== "done"
    if (route.length > 0 || actFrom !== null || driven !== null || running) {
      return false
    }
    gesture = { id, start: now, fadeAt: null }
    return true
  }

  function update(t: number, dt: number) {
    now = t
    stepPhase = null
    walk(t, dt)
    play(dt)
    driveStep(t, dt)
    const running = run !== null && run.phase !== "done"
    // Standing idle: not on the way, not driven, not in an activity's pose.
    const still =
      route.length === 0 && actFrom === null && driven === null && !running
    // A clean base each frame while standing: the gestures add to it.
    if (still) applyPose(figure, STAND)
    idle(figure, chestY, t, ambient && still)
    look(t, dt, still)
    gestureStep(t, still)
    blinkEyes(t)
    swing(dt)
  }

  function rest() {
    for (const thing of Object.values(people.held)) thing.visible = false
    // Up from the chair, back where the walk ended.
    if (actFrom) root.position.set(actFrom.at[0], 0, actFrom.at[1])
    actFrom = null
    root.scale.x = 1
    applyPose(figure, STAND)
  }

  /** Ends the driving; letting go while still rising from a pose, stands up at once. */
  function stopDriving() {
    if (driven === null) return
    driven = null
    if (standUp > 0) rest()
    standUp = 0
    standFrom = null
    gait(figure, null)
  }

  function drive(dir: Point2 | null, amount: number) {
    if (dir === null || !(amount > 0)) {
      stopDriving()
      return
    }
    const starting = driven === null
    driven = { dir, amount: Math.min(1, amount) }
    if (!starting) return
    // The walk to a spot is cancelled; so is the activity under way.
    route = []
    if (run !== null && run.phase !== "done") {
      run = finishRun()
      // In the pose at once, so Anda stands up from it.
      if (actFrom) act(1)
      dropProp()
      settle()
    }
    if (actFrom && activity) {
      standFrom = activity
      standUp = STAND_UP_SECONDS
      // Back where the walk ended; the pose then eases to standing in update.
      rest()
      applyPose(figure, poseAt(activity, 1))
    } else {
      gait(figure, null)
    }
  }

  function walkTo([x, z]: Point2, instant: boolean) {
    // A tap on a place ends the driving: only the route moves Anda now.
    stopDriving()
    // Already standing there: the page's walk to where driving stopped.
    if (
      route.length === 0 &&
      actFrom === null &&
      Math.hypot(root.position.x - x, root.position.z - z) < 0.01
    ) {
      return
    }
    // Already there, in the activity's pose: the page's walk to the
    // hotspot can come after an activity done at once.
    if (
      actFrom &&
      route.length === 0 &&
      Math.hypot(actFrom.at[0] - x, actFrom.at[1] - z) < 1e-6
    ) {
      return
    }
    rest()
    // A new walk while acting: the activity plays again at its end.
    if (run?.phase === "act") run = RUN_START
    const from: Point2 = [root.position.x, root.position.z]
    const blocked = blockers()
    const path = findPath(from, [x, z], WALK_BOUNDS, blocked, ANDA_RADIUS)
    if (path.length === 0) {
      // Standing where furniture now stands (a spot kept from an older
      // layout): no path leads out, so Anda steps straight to the spot.
      if (
        walkable(from, WALK_BOUNDS, blocked, ANDA_RADIUS) ||
        !walkable([x, z], WALK_BOUNDS, blocked, ANDA_RADIUS)
      ) {
        return
      }
      route = [from, [x, z]]
      face(0)
      arrive()
      return
    }
    route = [from, ...path]
    if (instant) {
      face(route.length - 2)
      arrive()
      return
    }
    let length = 0
    for (let i = 1; i < route.length; i++) {
      length += Math.hypot(
        route[i][0] - route[i - 1][0],
        route[i][1] - route[i - 1][1]
      )
    }
    speed = walkSpeed(length)
    leg = 0
    legProgress = 0
    face(0)
  }

  function finishWalk() {
    if (route.length === 0) return
    face(route.length - 2)
    arrive()
  }

  function setExtraBlockers(boxes: Array<Box2>) {
    // The same footprints again: leave a walk under way as it is.
    if (sameBoxes(extra, boxes)) return
    extra = boxes
    const blocked = blockers()
    // Seated, Anda gets up where the walk ended: that spot must be free.
    const here: Point2 = actFrom?.at ?? [root.position.x, root.position.z]
    const free = nearestWalkable(here, WALK_BOUNDS, blocked, ANDA_RADIUS)
    if (free !== here) {
      rest()
      root.position.set(free[0], 0, free[1])
    }
    const end = route.at(-1)
    if (end) {
      // The old way may cross the new item: walk on from here.
      route = []
      gait(figure, null)
      walkTo(end, false)
    }
  }

  function perform(
    next: ActivityId,
    toward: Point2,
    sitAt: Point2 | null = null,
    forPlace: HotspotId | null = null
  ): Promise<void> {
    stopDriving()
    settle()
    rest()
    activity = next
    place = forPlace
    facing = toward
    seat = sitAt
    run = RUN_START
    return new Promise<void>((done) => {
      resolve = done
    })
  }

  function skip() {
    finishWalk()
    if (run && run.phase !== "done") {
      run = finishRun()
      act(1)
    }
    dropProp()
    settle()
  }

  return {
    update,
    walkTo,
    finishWalk,
    walking: () => route.length > 0,
    setExtraBlockers,
    perform,
    skip,
    rest,
    acting: () => run !== null && run.phase !== "done",
    busy: () =>
      gesture !== null && isReaction(gesture.id) ? true : swinging(),
    react,
    drive,
    driving: () => driven !== null,
    at: () => [root.position.x, root.position.z],
    setAmbient(on) {
      ambient = on
      // Off at once: the loop may stop before the next update.
      if (!on) {
        lookYaw = 0
        if (gesture && !isReaction(gesture.id)) gesture = null
        const running = run !== null && run.phase !== "done"
        const still =
          route.length === 0 && actFrom === null && driven === null && !running
        if (still && !gesture) applyPose(figure, STAND)
        idle(figure, chestY, 0, false)
        if (!gesture) applyGesture(figure, ZERO, 1)
        for (const eye of figure.eyes) eye.scale.y = 1
      }
    },
  }
}
