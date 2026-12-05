import * as THREE from "three"
import { STAR_COUNT, starPoint } from "@/lib/star-map"
import type { Kit } from "./kit"
import { STAR_MAP } from "./layout"
import { MOMENT_SECONDS, easeOut } from "./moment"

const GOLD = "#ffd36b"
/** The size of a lit star, and of today's, in metres. */
const STAR_SIZE = 0.32
const TODAY_SIZE = 0.55
/** The ambient shimmer of today's star: 1 ± this, one round in PERIOD seconds. */
const SHIMMER = 0.15
const PERIOD = 2
/** How far the old month's stars rise while they fade, in metres. */
const RISE = 0.4
/** The stars' flash for Anda's activity, in seconds. */
const FLASH_SECONDS = 0.6

export type StarMap = {
  /** This month's reading days (dates 1..31), and today's date when today is one of them. */
  set: (dates: ReadonlyArray<number>, today: number | null) => void
  /** A moment (spec 3H §3.9): the newest star lights; or the old month's stars rise and fade. */
  play: (change: "star" | "month", fromDates: ReadonlyArray<number>) => void
  /** Anda's activity at the stairs (spec 3H §3.8): the stars light one by one. */
  flash: () => void
  /** Today's star shimmers only while the ambient motion is on (spec 3H §5.4). */
  setAmbient: (on: boolean) => void
  /** Moves a moment on by dt seconds at time t; true while one still moves. */
  update: (t: number, dt: number) => boolean
  /** Ends any moment at once: the map as it is now. */
  rest: () => void
  dispose: () => void
}

/**
 * The star map on the chimney breast (spec 3H §3.5), in `anchor`: x, y across
 * the map from its centre, z out of it. One sprite per date, lit when read,
 * a thin line joining the month's stars in date order, and today's own bigger
 * star. Sprites carry `userData.star` (the date), `.today` and `.ghost` (an
 * old month's star on its way up).
 */
export function buildStarMap(
  kit: Kit,
  anchor: THREE.Group,
  onChange: () => void
): StarMap {
  const owned: Array<{ dispose: () => void }> = []
  const own = <T extends { dispose: () => void }>(item: T): T => {
    owned.push(item)
    return item
  }
  // A soft round glow, white to clear, tinted by each star's material.
  const texture = own(
    kit.canvasTexture(64, 64, (g) => {
      const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      gradient.addColorStop(0, "rgba(255,255,255,1)")
      gradient.addColorStop(0.25, "rgba(255,255,255,0.7)")
      gradient.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = gradient
      g.fillRect(0, 0, 64, 64)
    })
  )
  const paint = () =>
    new THREE.SpriteMaterial({
      map: texture,
      color: GOLD,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  const place = (sprite: THREE.Sprite, n: number, lift = 0) => {
    const [u, v] = starPoint(n)
    sprite.position.set(u * STAR_MAP.r, v * STAR_MAP.r + lift, 0)
  }
  const sprite = (n: number, size: number) => {
    const made = new THREE.Sprite(own(paint()))
    made.userData.base = size
    made.scale.setScalar(size)
    made.raycast = () => {}
    place(made, n)
    anchor.add(made)
    return made
  }

  const stars = Array.from({ length: STAR_COUNT }, (_, i) => {
    const star = sprite(i + 1, STAR_SIZE)
    star.userData.star = i + 1
    star.visible = false
    return star
  })
  const today = sprite(1, TODAY_SIZE)
  today.userData.today = true
  today.visible = false

  const lineMaterial = own(
    new THREE.LineBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  )
  const line = new THREE.Line(new THREE.BufferGeometry(), lineMaterial)
  line.userData.constellation = true
  line.visible = false
  line.raycast = () => {}
  anchor.add(line)

  let dates: ReadonlyArray<number> = []
  let ambient = false
  let disposed = false
  /** The moment under way: its kind and how far it is, 0..1. */
  let moment: {
    kind: "star" | "month" | "flash"
    t: number
    ghosts: Array<THREE.Sprite>
  } | null = null

  const starOf = (n: number) => stars[n - 1]
  const litStars = () => dates.map(starOf)

  const removeGhosts = () => {
    for (const ghost of moment?.ghosts ?? []) {
      ghost.removeFromParent()
      ghost.material.dispose()
    }
  }
  const settle = () => {
    removeGhosts()
    moment = null
    for (const star of stars) {
      star.scale.setScalar(star.userData.base)
      star.material.opacity = 1
    }
  }

  const seconds = (kind: "star" | "month" | "flash") =>
    kind === "flash" ? FLASH_SECONDS : MOMENT_SECONDS

  const pose = () => {
    if (!moment) return
    const k = Math.min(1, moment.t / seconds(moment.kind))
    if (moment.kind === "star") {
      const newest = dates.at(-1)
      if (newest !== undefined) {
        starOf(newest).scale.setScalar(STAR_SIZE * easeOut(k))
      }
    } else if (moment.kind === "month") {
      for (const ghost of moment.ghosts) {
        const rise = easeOut(k)
        place(ghost, ghost.userData.ghost, RISE * rise)
        ghost.material.opacity = 1 - k
      }
    } else {
      const lit = litStars()
      lit.forEach((star, i) => {
        // Each star's pulse lasts two steps of the round, so they overlap.
        const p = k * (lit.length + 1) - i
        const pulse = p > 0 && p < 2 ? Math.sin((Math.PI * p) / 2) : 0
        star.scale.setScalar(STAR_SIZE * (1 + 0.8 * pulse))
      })
    }
  }

  const shimmer = (t: number) => {
    const size = TODAY_SIZE
    today.scale.setScalar(
      ambient && today.visible
        ? size * (1 + SHIMMER * Math.sin((2 * Math.PI * t) / PERIOD))
        : size
    )
  }

  const draw = () => {
    const lit = new Set(dates)
    for (const star of stars) star.visible = lit.has(star.userData.star)
    const points = dates.flatMap((n) => {
      const [u, v] = starPoint(n)
      return [u * STAR_MAP.r, v * STAR_MAP.r, 0]
    })
    line.geometry.dispose()
    line.geometry = new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.Float32BufferAttribute(points, 3)
    )
    line.visible = dates.length >= 2
  }

  return {
    set(next, todayDate) {
      if (disposed) return
      settle()
      dates = [...new Set(next)]
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= STAR_COUNT)
        .sort((a, b) => a - b)
      draw()
      today.visible = todayDate !== null && dates.includes(todayDate)
      if (todayDate !== null) place(today, todayDate)
      shimmer(0)
      onChange()
    },
    play(kind, fromDates) {
      if (disposed) return
      settle()
      moment = { kind, t: 0, ghosts: [] }
      if (kind === "month") {
        moment.ghosts = fromDates.map((n) => {
          // Not owned: removeGhosts frees it when the moment ends.
          const ghost = new THREE.Sprite(paint())
          ghost.userData.ghost = n
          ghost.scale.setScalar(STAR_SIZE)
          ghost.raycast = () => {}
          place(ghost, n)
          anchor.add(ghost)
          return ghost
        })
      }
      pose()
      onChange()
    },
    flash() {
      if (disposed || dates.length === 0) return
      settle()
      moment = { kind: "flash", t: 0, ghosts: [] }
      pose()
      onChange()
    },
    setAmbient(on) {
      if (on === ambient) return
      ambient = on
      shimmer(0)
      onChange()
    },
    update(t, dt) {
      shimmer(t)
      if (!moment) return false
      moment.t += dt
      if (moment.t >= seconds(moment.kind)) {
        settle()
        onChange()
        return false
      }
      pose()
      onChange()
      return true
    },
    rest() {
      if (!moment) return
      settle()
      onChange()
    },
    dispose() {
      disposed = true
      settle()
      for (const item of owned) item.dispose()
      line.geometry.dispose()
      anchor.clear()
    },
  }
}
