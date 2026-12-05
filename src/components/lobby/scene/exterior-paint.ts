import type { LightRig } from "./daylight"

type Outside = LightRig["outside"]

/** A hex colour with each channel cut to 16 steps: what a repaint need not follow. */
export const coarse = (color: string) =>
  /^#[0-9a-f]{6}$/i.test(color)
    ? color.slice(1).replace(/../g, (h) => (parseInt(h, 16) >> 4).toString(16))
    : color

/** The sky behind everything: a gradient with the sun or, at night, a crescent moon (mockup `paintBg`). */
export function paintSky(canvas: HTMLCanvasElement, outside: Outside) {
  const g = canvas.getContext("2d")
  if (!g) return
  const w = canvas.width
  const h = canvas.height
  const sky = g.createLinearGradient(0, 0, 0, h)
  outside.bgSky.forEach((color, i) =>
    sky.addColorStop(i / (outside.bgSky.length - 1), color)
  )
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  const [ox, oy, r0, tint] = outside.bgOrb
  const radius = (r0 * w) / 512
  const halo = g.createRadialGradient(
    w * ox,
    h * oy,
    0,
    w * ox,
    h * oy,
    radius * 5
  )
  halo.addColorStop(0, tint)
  halo.addColorStop(1, "rgba(255,255,255,0)")
  g.fillStyle = halo
  g.fillRect(0, 0, w, h)
  const orb = document.createElement("canvas")
  orb.width = orb.height = Math.ceil(radius * 2 + 4)
  const o = orb.getContext("2d")
  if (!o) return
  const c = orb.width / 2
  const night = outside.stars > 0.5
  o.fillStyle = night ? "#f6efd6" : "rgba(255,250,230,.9)"
  o.beginPath()
  o.arc(c, c, radius, 0, 7)
  o.fill()
  if (night) {
    o.globalCompositeOperation = "destination-out"
    o.beginPath()
    o.arc(c + radius * 0.5, c - radius * 0.25, radius * 0.88, 0, 7)
    o.fill()
  }
  g.drawImage(orb, w * ox - c, h * oy - c)
}

/** The glass of the outer windows: lit from inside at dusk and night, a sheen by day (mockup `paintExtGlass`). */
export function paintGlass(canvas: HTMLCanvasElement, outside: Outside) {
  const g = canvas.getContext("2d")
  if (!g) return
  const w = canvas.width
  const h = canvas.height
  const gradient = g.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, outside.glass[0])
  gradient.addColorStop(1, outside.glass[1])
  g.fillStyle = gradient
  g.fillRect(0, 0, w, h)
  if (outside.glow < 0.05) {
    g.fillStyle = "rgba(255,255,255,.28)"
    g.beginPath()
    g.moveTo(0, h * 0.55)
    g.lineTo(w, h * 0.3)
    g.lineTo(w, h * 0.42)
    g.lineTo(0, h * 0.67)
    g.fill()
  }
  g.strokeStyle = "rgba(24,18,14,.9)"
  g.lineWidth = 3
  for (let k = -h; k < w + h; k += 26) {
    g.beginPath()
    g.moveTo(k, 0)
    g.lineTo(k + h * 0.4, h)
    g.stroke()
    g.beginPath()
    g.moveTo(k + h * 0.4, 0)
    g.lineTo(k, h)
    g.stroke()
  }
}
