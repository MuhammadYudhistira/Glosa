import * as THREE from "three"
import type { LightRig } from "./daylight"
import type { Kit } from "./kit"
import type { WindowLights } from "./lights"
import type { Quality } from "./quality"

export type OutsideLights = {
  /** The tier decides which lights exist: all at "tinggi", the moon and spills never below it. */
  setTier: (quality: Quality) => void
  /**
   * The shell's opacity (0: not shown). While it is shown the two lights
   * spilling from the windows are on, and the desk's and the window's own go
   * out, so that no more than four point lights shine (spec 3H §5.3).
   */
  setShell: (opacity: number) => void
  setLook: (outside: LightRig["outside"]) => void
  dispose: () => void
}

/** The mockup's numbers plus 4 on x and z. */
const SPILLS: ReadonlyArray<readonly [number, number, number]> = [
  [3.4, 2.4, 10.75],
  [10.75, 3.0, 4.4],
]

/**
 * The lights that belong to the outside (mockup: `moon` and `spills`): a moon
 * (a directional light, no shadows) and the light the lit windows throw on
 * the lawn, both for the high tier only. It also keeps the budget of point
 * lights: the room's desk light and the window light sit out the intro.
 */
export function buildOutsideLights(
  kit: Kit,
  parts: { desk: THREE.PointLight; windows: WindowLights }
): OutsideLights {
  const { scene } = kit
  const { desk, windows } = parts

  const moon = new THREE.DirectionalLight("#a9bcff", 0)
  moon.position.set(-4, 12, 22)
  moon.target.position.set(4, 0, 4)
  moon.castShadow = false
  scene.add(moon, moon.target)
  const spills = SPILLS.map((at) => {
    const light = new THREE.PointLight("#ffaa55", 0, 9, 1.4)
    light.name = "spill"
    light.position.set(...at)
    scene.add(light)
    return light
  })

  let tier: Quality = "tinggi"
  let opacity = 0
  let moonLevel = 0
  let glow = 0

  function apply() {
    const shown = opacity > 0.001
    moon.visible = tier === "tinggi"
    moon.intensity = moonLevel * (0.3 + 0.7 * opacity)
    for (const spill of spills) {
      spill.visible = tier === "tinggi" && shown
      spill.intensity = 14 * glow * opacity
    }
    desk.visible = tier !== "rendah" && !shown
    windows.setTier(tier)
    windows.hold(shown)
  }
  apply()

  return {
    setTier(quality) {
      tier = quality
      apply()
    },
    setShell(next) {
      opacity = next
      apply()
    },
    setLook(outside) {
      moonLevel = outside.moon
      glow = outside.glow
      apply()
    },
    dispose() {
      moon.removeFromParent()
      moon.target.removeFromParent()
      moon.dispose()
      for (const spill of spills) {
        spill.removeFromParent()
        spill.dispose()
      }
    },
  }
}
