import * as THREE from "three"
import type { Kit } from "./kit"

/** The sky behind the windows for one mood (see `SkyLook` users in daylight.ts). */
export type SkyLook = {
  colors: readonly [string, string, string]
  orb: string
  orbY: number
  hill: string
  town: boolean
  stars: boolean
}

export type Textures = {
  planks: THREE.CanvasTexture
  stones: THREE.CanvasTexture
  wall: THREE.CanvasTexture
  rug: THREE.CanvasTexture
  clock: THREE.CanvasTexture
  fade: THREE.CanvasTexture
  /** A soft white-to-clear glow, for the sprites of flames, candles and lamps. */
  glow: THREE.CanvasTexture
  /** Repainted per mood: the sky behind the windows, the leaded glass, the rose window. */
  sky: THREE.CanvasTexture
  lead: THREE.CanvasTexture
  rose: THREE.CanvasTexture
  paintSky: (sky: SkyLook) => void
  dispose: () => void
}

const TAU = Math.PI * 2

/** A texture of the same picture with its own repeat, for a surface of another size. */
export function repeated(
  texture: THREE.Texture,
  x: number,
  y: number
): THREE.Texture {
  const copy = texture.clone()
  copy.wrapS = THREE.RepeatWrapping
  copy.wrapT = THREE.RepeatWrapping
  copy.repeat.set(x, y)
  copy.needsUpdate = true
  return copy
}

/** The canvases of the room, from the mockup's `textures` block; none is larger than 1024 px. */
export function buildTextures(kit: Kit): Textures {
  const { rand, canvasTexture } = kit

  const planks = canvasTexture(
    512,
    512,
    (g, w, h) => {
      for (let y = 0; y < h; y += 32) {
        let x = -rand() * 160
        while (x < w) {
          const len = 120 + rand() * 220
          g.fillStyle = `hsl(${20 + rand() * 7},${34 + rand() * 12}%,${20 + rand() * 9}%)`
          g.fillRect(x, y, len, 32)
          g.fillStyle = "rgba(0,0,0,.42)"
          g.fillRect(x, y, 2, 32)
          x += len
        }
        g.fillStyle = "rgba(0,0,0,.45)"
        g.fillRect(0, y, w, 2)
      }
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(0,0,0,${rand() * 0.08})`
        g.fillRect(rand() * w, rand() * h, 30 + rand() * 60, 1)
      }
    },
    [1, 1]
  )

  const stones = canvasTexture(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = "#1f1c1c"
      g.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 42) {
        for (let x = (y / 42) % 2 ? -32 : 0; x < w; x += 64) {
          g.fillStyle = `hsl(${20 + rand() * 12},${4 + rand() * 6}%,${22 + rand() * 16}%)`
          g.beginPath()
          g.roundRect(x + 3, y + 3, 56 + rand() * 4, 36, 10)
          g.fill()
        }
      }
    },
    [1, 1]
  )

  const wall = canvasTexture(512, 1024, (g, w, h) => {
    const gradient = g.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, "#2e4a46")
    gradient.addColorStop(1, "#3c5a54")
    g.fillStyle = gradient
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = `rgba(${rand() < 0.5 ? 0 : 255},${rand() < 0.5 ? 0 : 255},${rand() < 0.5 ? 0 : 255},0.03)`
      g.fillRect(rand() * w, rand() * h, 3, 3)
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = "rgba(0,0,0,.06)"
      g.beginPath()
      g.arc(rand() * w, rand() * h, 20 + rand() * 60, 0, TAU)
      g.fill()
    }
    // The wainscot along the foot of the wall.
    const y0 = h * 0.86
    g.fillStyle = "#2f1b10"
    g.fillRect(0, y0, w, h - y0)
    g.strokeStyle = "#4d3020"
    g.lineWidth = 5
    for (let x = 0; x < w; x += 128) {
      g.strokeRect(x + 12, y0 + 14, 104, h - y0 - 26)
    }
    g.fillStyle = "#5e3a24"
    g.fillRect(0, y0 - 8, w, 10)
    g.fillStyle = "#4a2e1d"
    g.fillRect(0, h * 0.52 - 6, w, 12)
  })

  const rug = canvasTexture(512, 384, (g, w, h) => {
    g.fillStyle = "#4a1a22"
    g.fillRect(0, 0, w, h)
    g.strokeStyle = "#2b1020"
    g.lineWidth = 22
    g.strokeRect(11, 11, w - 22, h - 22)
    g.strokeStyle = "#c79a4a"
    g.lineWidth = 3
    g.strokeRect(26, 26, w - 52, h - 52)
    for (let y = 50; y < h - 40; y += 36) {
      for (let x = 50; x < w - 40; x += 36) {
        g.strokeStyle = "#8a3a3a"
        g.lineWidth = 2
        g.beginPath()
        g.moveTo(x, y - 16)
        g.lineTo(x + 16, y)
        g.lineTo(x, y + 16)
        g.lineTo(x - 16, y)
        g.closePath()
        g.stroke()
        g.fillStyle = "#d9a85a"
        g.fillRect(x - 2.5, y - 2.5, 5, 5)
      }
    }
    g.fillStyle = "#e9d6a6"
    for (let x = 0; x < w; x += 8) {
      g.fillRect(x, 0, 3, 6)
      g.fillRect(x, h - 6, 3, 6)
    }
  })

  const glow = canvasTexture(128, 128, (g) => {
    const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, "rgba(255,255,255,1)")
    gradient.addColorStop(0.22, "rgba(255,226,160,.55)")
    gradient.addColorStop(1, "rgba(255,200,120,0)")
    g.fillStyle = gradient
    g.fillRect(0, 0, 128, 128)
  })

  const fade = canvasTexture(16, 256, (g, w, h) => {
    const gradient = g.createLinearGradient(0, h, 0, 0)
    gradient.addColorStop(0, "#ffffff")
    gradient.addColorStop(1, "#000000")
    g.fillStyle = gradient
    g.fillRect(0, 0, w, h)
  })

  const clock = canvasTexture(256, 256, (g) => {
    g.fillStyle = "#efe2c2"
    g.beginPath()
    g.arc(128, 128, 124, 0, TAU)
    g.fill()
    g.strokeStyle = "#3a2a1a"
    g.lineWidth = 5
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      g.beginPath()
      g.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96)
      g.lineTo(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114)
      g.stroke()
    }
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(128, 128)
    g.lineTo(128, 62)
    g.stroke()
    g.lineWidth = 5
    g.beginPath()
    g.moveTo(128, 128)
    g.lineTo(176, 150)
    g.stroke()
  })

  // The three that follow the mood: drawn empty, painted by paintSky.
  const sky = canvasTexture(512, 512, () => {})
  const lead = canvasTexture(256, 768, () => {})
  const rose = canvasTexture(512, 512, () => {})

  /** The sky, the same sky behind lead, and the rose window: the same sky behind stone. */
  function paintSky(look: SkyLook) {
    for (const [texture, leaded] of [
      [sky, false],
      [lead, true],
    ] as const) {
      const canvas = texture.image as HTMLCanvasElement
      const g = canvas.getContext("2d")
      if (!g) continue
      const w = canvas.width
      const h = canvas.height
      const gradient = g.createLinearGradient(0, 0, 0, h)
      look.colors.forEach((color, i) =>
        gradient.addColorStop(i / (look.colors.length - 1), color)
      )
      g.fillStyle = gradient
      g.fillRect(0, 0, w, h)
      let s = 3
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647
      if (look.stars) {
        for (let i = 0; i < 140; i++) {
          g.fillStyle = `rgba(255,246,216,${0.35 + r() * 0.65})`
          const size = 1 + r() * 2
          g.fillRect(r() * w, r() * h * 0.75, size, size)
        }
      }
      g.fillStyle = look.orb
      g.beginPath()
      g.arc(w * 0.66, h * look.orbY, w * 0.09, 0, TAU)
      g.fill()
      g.fillStyle = look.hill
      g.beginPath()
      g.moveTo(0, h)
      for (let x = 0; x <= w; x += 6) {
        g.lineTo(
          x,
          h * 0.86 -
            Math.sin((x / w) * 6 + 1) * h * 0.03 -
            Math.sin((x / w) * 17) * h * 0.012
        )
      }
      g.lineTo(w, h)
      g.fill()
      if (look.town) {
        s = 11
        for (let i = 0; i < 24; i++) {
          const x = r() * w
          const height = h * (0.02 + r() * 0.05)
          g.fillStyle = look.hill
          g.fillRect(x, h * 0.87 - height, w * 0.04, height + h * 0.05)
          if (r() < 0.75) {
            g.fillStyle = "#ffd27a"
            g.fillRect(
              x + w * 0.014,
              h * 0.87 - height + h * 0.008,
              w * 0.012,
              h * 0.005
            )
          }
        }
      }
      if (leaded) {
        g.strokeStyle = "rgba(24,18,14,.92)"
        g.lineWidth = 3
        for (let k = -h; k < w + h; k += 34) {
          g.beginPath()
          g.moveTo(k, 0)
          g.lineTo(k + h * 0.45, h)
          g.stroke()
          g.beginPath()
          g.moveTo(k + h * 0.45, 0)
          g.lineTo(k, h)
          g.stroke()
        }
      }
    }
    const g = (rose.image as HTMLCanvasElement).getContext("2d")
    if (g) {
      const w = 512
      const c = 256
      g.clearRect(0, 0, w, w)
      g.drawImage(sky.image as HTMLCanvasElement, 0, 0, w, w)
      g.strokeStyle = "rgba(60,52,48,.96)"
      g.lineWidth = 9
      for (const radius of [60, 150, 246]) {
        g.beginPath()
        g.arc(c, c, radius, 0, TAU)
        g.stroke()
      }
      g.lineWidth = 7
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        g.beginPath()
        g.arc(c + Math.cos(a) * 105, c + Math.sin(a) * 105, 45, 0, TAU)
        g.stroke()
        g.beginPath()
        g.moveTo(c + Math.cos(a) * 150, c + Math.sin(a) * 150)
        g.lineTo(c + Math.cos(a) * 246, c + Math.sin(a) * 246)
        g.stroke()
        const b = a + Math.PI / 12
        g.beginPath()
        g.arc(c + Math.cos(b) * 198, c + Math.sin(b) * 198, 30, 0, TAU)
        g.stroke()
      }
      g.fillStyle = "rgba(255,190,90,.35)"
      g.beginPath()
      g.arc(c, c, 56, 0, TAU)
      g.fill()
    }
    sky.needsUpdate = true
    lead.needsUpdate = true
    rose.needsUpdate = true
  }

  const all = [planks, stones, wall, rug, clock, fade, glow, sky, lead, rose]
  return {
    planks,
    stones,
    wall,
    rug,
    clock,
    fade,
    glow,
    sky,
    lead,
    rose,
    paintSky,
    dispose: () => {
      for (const texture of all) texture.dispose()
    },
  }
}
