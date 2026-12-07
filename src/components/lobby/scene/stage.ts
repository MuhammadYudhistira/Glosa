import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import {
  type LightRig,
  type Mood,
  RIGS,
  daylight,
  mixRig,
  msUntilNextMood,
} from "./daylight"
import {
  type RoomChange,
  type RoomSnapshot,
  signalLevels,
} from "../room-memory"
import { NEUTRAL_SIGNALS, type RoomSignals } from "../room-signals"
import { ACTIVITY_OF, BREATH_SECONDS, facingOf, seatOf } from "./activities"
import { buildAtmosphere } from "./atmosphere"
import { buildBookPile } from "./book-pile"
import { buildExterior } from "./exterior"
import {
  type Activity,
  ambientOnly,
  createFrameLoop,
  moving,
  viewMoved,
} from "./frame-loop"
import { buildGallery } from "./gallery"
import {
  type GestureId,
  type Reaction,
  applyGesture,
  gesturePose,
  holdReaction,
  reactionAfterMoment,
} from "./gestures"
import { buildHighlight } from "./highlight"
import { INTRO_SECONDS, introAt } from "./intro"
import { createKit } from "./kit"
import { type HotspotId, type Point2, ROOM, spotOf } from "./layout"
import { MOMENT_SECONDS, easeOut } from "./moment"
import { createMotion, endActivityOnPause, gait, idle } from "./motion"
import { buildPeople, drapeRobe } from "./people"
import { PICK_VOLUMES } from "./pick-volumes"
import { andaFirst, pickAt } from "./picker"
import {
  CAMERA_OFFSET,
  MAX_ZOOM,
  MIN_ZOOM,
  type View,
  type Viewport,
  baseHalfHeight,
  clampView,
  followView,
  introView,
  resizeView,
  startView,
} from "./projection"
import { MEASURE_MS, type Quality, nextQuality } from "./quality"
import { buildWindowLights } from "./lights"
import { buildOutsideLights } from "./outside-lights"
import { buildRoom } from "./room"
import { RAK_CAPACITY, rakBooks } from "./shelf-books"
import { buildSpines } from "./spines"
import { buildStarMap } from "./star-map"
import { buildTextures } from "./textures"

/**
 * normal: the lobby. still: the poster image (high-tier look, one frame).
 * test: the E2E camera-bounds check (still, no shadows or bloom, magenta void).
 */
export type StageMode = "normal" | "still" | "test"

export type StageOptions = {
  /** The element the canvas fills; its size is the viewport. */
  host: HTMLElement
  quality: Quality
  mode: StageMode
  /**
   * The first view; without one, the first view for the host's size as the
   * stage measures it once built (spec 3G §3.7), which it then follows when
   * the host is resized until the camera moves.
   */
  view?: View
  anda: Point2
  onView: (view: View, viewport: Viewport) => void
  onQuality: (quality: Quality) => void
  /** The WebGL context was lost: the lobby falls back to the still image. */
  onLost: () => void
  /** The light; by default the device clock's (spec 3F §3.4). */
  mood?: Mood
  /**
   * For the harness: the intro held at this second (0: the building seen
   * from outside), the camera not movable. Without it the intro plays on `playIntro`.
   */
  debugIntro?: number
  /**
   * For the harness, in the still mode: Anda held standing idle at the top
   * of a breath, or mid-stride.
   */
  debugAnda?: "idle" | "walk"
  /** For the harness, in the still mode: Anda held at u of a gesture. */
  debugGesture?: { id: GestureId; u: number }
}

/** A finished book on the gallery: its cover, or a coloured face without one. */
export type GalleryBook = { id: string; coverUrl: string | null; hue: number }

export type Stage = {
  /** How many books stand on the shelves (budget: 15,000). */
  books: number
  /** Moves the camera; the view is kept inside the map. */
  setView: (view: View) => void
  walkTo: (spot: Point2) => void
  /**
   * Anda does the hotspot's activity once the walk under way ends (spec 3F
   * §4A.1); resolves when it is done. Where the room does not move ("diam",
   * a still image, behind a popup): in the pose at once, resolved. With
   * `instant` (the keyboard) it is so everywhere: no walk, no activity.
   */
  perform: (id: HotspotId, how?: { instant?: boolean }) => Promise<void>
  /** Ends the walk and the activity at once (a second tap); perform's promise resolves. */
  skip: () => void
  /**
   * Walks Anda along a floor direction at `amount` (0..1) of the speed, the
   * camera following (spec 3H tambahan §3); `null` stops. Nothing where the
   * room does not move ("diam", a still image, the test mode).
   */
  drive: (dir: Point2 | null, amount: number) => void
  /** Where Anda stands (x, z). */
  andaAt: () => Point2
  /** The place under a point of the scene, in CSS pixels from its top left (spec 3G §4); null where there is none. */
  pick: (x: number, y: number) => HotspotId | null
  /** A wave or a hop (spec 3H lanjutan §3.3); held while a moment plays, nothing at "diam". */
  react: (id: Reaction) => void
  /** Whether a tap at (x, y) lands on Anda before any place (spec 3H lanjutan §3.5). */
  tapsAnda: (x: number, y: number) => boolean
  /** Brightens one place's floor ring (null: none); the dim rings of every place are always drawn. A change asks for one frame (R1). */
  setHighlight: (id: HotspotId | null) => void
  /** Stops the animation behind a popup; it goes on from the same moment (spec 1F §4.5). */
  setPaused: (paused: boolean) => void
  /** Every book's cover hue, newest first (spec 3H §3.5). */
  setShelves: (hues: ReadonlyArray<number>) => void
  /** The newest finished books, at most GALLERY_SLOTS (spec 3H §3.3). */
  setGallery: (books: ReadonlyArray<GalleryBook>) => void
  /** This month's reading days (dates), and today's date when today is one of them. */
  setStars: (dates: ReadonlyArray<number>, today: number | null) => void
  /** The fire, the desk lamp and the book pile show the member's reading (spec 3H §3.6). */
  setSignals: (signals: RoomSignals) => void
  /** Day, dusk or night: blends over 3 seconds while animating, else at once. */
  setMood: (mood: Mood) => void
  /**
   * What changed since the member's last visit plays for about a second,
   * from the room as it was (spec 3F §4A.2). Where the room does not move
   * ("diam", a still image, behind a popup) it already shows how it is now.
   */
  playMoments: (from: RoomSnapshot, changes: ReadonlyArray<RoomChange>) => void
  /** Plays the intro from outside (spec 3H §4.1); resolves when it ends or is skipped. Resolves at once where nothing moves. */
  playIntro: () => Promise<void>
  skipIntro: () => void
  dispose: () => void
}

const BLEND_SECONDS = 3

function pixelRatio(quality: Quality, mode: StageMode): number {
  return mode === "normal" && quality === "tinggi"
    ? Math.min(window.devicePixelRatio, 2)
    : 1
}

/** Every sprite of a kind of glow shares one material: its opacity is the level. */
function glowOpacity(glows: ReadonlyArray<THREE.Sprite>, level: number) {
  for (const glow of glows) glow.material.opacity = level
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    object.geometry.dispose()
    const materials: Array<THREE.Material> = Array.isArray(object.material)
      ? object.material
      : [object.material]
    for (const material of materials) {
      for (const value of Object.values(material) as Array<unknown>) {
        if (value instanceof THREE.Texture) value.dispose()
      }
      material.dispose()
    }
    if (object instanceof THREE.InstancedMesh) object.dispose()
  })
}

/**
 * The 3D study (spec 3H §3). Rejects when WebGL cannot be created or the
 * scene cannot be built; the lobby then stays a still image.
 */
export async function createStage(options: StageOptions): Promise<Stage> {
  const { host, mode } = options
  const quality: Quality = mode === "test" ? "diam" : options.quality
  const fancy = mode !== "test"

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(pixelRatio(quality, mode))
  renderer.shadowMap.enabled = fancy
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.82
  const canvas = renderer.domElement
  canvas.className = "lobby-canvas"
  canvas.setAttribute("aria-hidden", "true")
  host.append(canvas)

  // A build that fails part-way must not leave the canvas and context behind.
  try {
    return buildStage(options, renderer, quality)
  } catch (error) {
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
    throw error
  }
}

function buildStage(
  options: StageOptions,
  renderer: THREE.WebGLRenderer,
  initial: Quality
): Stage {
  const { host, mode } = options
  let quality = initial
  const fancy = mode !== "test"
  const canvas = renderer.domElement

  const scene = new THREE.Scene()
  // The camera-bounds test sees a plain magenta void; every other mode, the sky.
  scene.background = new THREE.Color(mode === "test" ? "#ff00ff" : "#1b120c")

  // One sky light and one key light (the sun, or the moon at night) that
  // casts the shadows; the lamps and the fire add point lights (tinggi only).
  const hemi = new THREE.HemisphereLight("#fff1d6", "#8a6a4a", 0.6)
  scene.add(hemi)
  const centre = new THREE.Vector3(ROOM.width / 2, 0, ROOM.depth / 2)
  const key = new THREE.DirectionalLight("#fff0cf", 1.5)
  key.target.position.copy(centre)
  key.castShadow = fancy && (mode === "still" || initial === "tinggi")
  key.shadow.mapSize.set(2048, 2048)
  const shadowCamera = key.shadow.camera
  shadowCamera.left = -9
  shadowCamera.right = 9
  shadowCamera.top = 11
  shadowCamera.bottom = -6
  shadowCamera.near = 1
  shadowCamera.far = 80
  shadowCamera.updateProjectionMatrix()
  key.shadow.radius = 4
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  scene.add(key, key.target)

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
  )
  composer.addPass(new RenderPass(scene, camera))
  // A high threshold: only lamps, flames and lit windows bloom, not daylight.
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(256, 256),
    0.45,
    0.5,
    0.95
  )
  bloom.enabled = fancy && quality === "tinggi"
  composer.addPass(bloom)
  const output = new OutputPass()
  composer.addPass(output)

  // Frames run only while something changes (spec 3F §3.6: nothing moves
  // on its own). Made before the parts, whose onChange asks for a frame.
  /** What the last frame's step said was moving: when only the ambient motion is, frames come 30 a second. */
  let lastActivity: Activity | null = null
  const loop = createFrameLoop({
    step,
    draw: () => composer.render(),
    canRun: () => !document.hidden,
    throttle: () => lastActivity !== null && ambientOnly(lastActivity),
  })
  const requestRender = () => loop.invalidate()

  /** Frees what the scene and the passes hold; the caller frees the renderer. */
  function releaseScene() {
    disposeTree(scene)
    key.dispose()
    bloom.dispose()
    output.dispose()
    composer.dispose()
  }

  // A build that throws part-way frees what it made before createStage's
  // catch drops the context (merged geometry, the bloom targets and the
  // shadow map).
  const built = (() => {
    try {
      const kit = createKit(scene)
      const textures = buildTextures(kit)
      const room = buildRoom(kit, textures)
      const windows = buildWindowLights(kit, textures)
      const { anchors } = room
      const exterior = buildExterior(kit, textures)
      return {
        textures,
        room,
        windows,
        exterior,
        atmosphere: buildAtmosphere(kit, {
          dust: room.dust,
          roof: exterior.roof,
          shell: exterior.shell,
        }),
        outsideLights: buildOutsideLights(kit, {
          desk: room.desk.light,
          windows,
        }),
        people: buildPeople(kit, options.anda),
        rak: buildSpines(anchors.rakBooks, RAK_CAPACITY),
        gallery: buildGallery(
          kit,
          { covers: anchors.galleryCovers, spines: anchors.galleryBooks },
          requestRender
        ),
        starMap: buildStarMap(kit, anchors.starMap, requestRender),
        pile: buildBookPile(kit, anchors.pile),
      }
    } catch (error) {
      releaseScene()
      throw error
    }
  })()
  const {
    people,
    room,
    windows,
    textures,
    exterior,
    atmosphere,
    outsideLights,
    rak,
    gallery,
    starMap,
    pile,
  } = built
  outsideLights.setTier(quality)
  if (mode === "test") {
    // The camera-bounds test counts the void: nothing may stand in it.
    for (const name of ["island", "clouds"]) {
      const object = scene.getObjectByName(name)
      if (object) object.visible = false
    }
  } else {
    scene.background = exterior.background
  }
  const motion = createMotion(people, {
    // Anda looks up at the star map: its stars light one by one (spec 3H §3.8).
    onActivity: (id) => {
      if (id === "peta-bintang") starMap.flash()
    },
  })
  motion.update(0, 0)
  // The still image (mode "still") and the camera-bounds test have no rings.
  const highlight = mode === "normal" ? buildHighlight(scene) : null

  // The still image shows a neutral map (spec 3H §3.5); the harness and the
  // app say the real days with setStars.
  if (mode === "still") starMap.set([1, 3, 4, 8, 12, 13, 17], null)

  let signals: RoomSignals = NEUTRAL_SIGNALS
  /** The moment of change under way: the room it starts from, and how far it is (0..1). */
  let moment: {
    from: RoomSnapshot
    changes: ReadonlyArray<RoomChange>
    t: number
  } | null = null

  /**
   * The sky the glass shows is painted again only when the mood changes: for
   * the first rig, and during a blend at every quarter of it (each paint is
   * three canvases), and at its end.
   */
  let paintedSky: LightRig["sky"] | null = null
  let paintedAt = 0

  /** Sets every light to a rig (spec 3F §3.4) and the room to its signals (§3.6). */
  function applyRig(rig: LightRig) {
    hemi.color.set(rig.hemiSky)
    hemi.groundColor.set(rig.hemiGround)
    hemi.intensity = rig.hemi
    key.color.set(rig.sun)
    key.intensity = rig.sunIntensity
    key.position.set(
      centre.x + rig.sunPosition[0],
      centre.y + rig.sunPosition[1],
      centre.z + rig.sunPosition[2]
    )
    if (
      rig.sky !== paintedSky &&
      (blend >= 1 || Math.abs(blend - paintedAt) >= 0.25)
    ) {
      textures.paintSky(rig.sky)
      paintedSky = rig.sky
      paintedAt = blend
    }
    exterior.setLook(rig.outside)
    atmosphere.setLook(rig.outside, rig.outside.glow)
    outsideLights.setLook(rig.outside)
    windows.setLook({
      color: rig.window.color,
      window: rig.window.intensity,
      beam: rig.beam.dir,
      beamColor: rig.beam.color,
      beamStrength: rig.beam.strength,
    })
    // In a moment of change, what changed comes in from the last visit's
    // room.
    const {
      fire,
      desk,
      pile: pileLevel,
    } = signalLevels(signals, moment && { ...moment, k: easeOut(moment.t) })
    const candleGlow = Math.min(1, rig.candles)
    room.candles.light.intensity = 24 * rig.candles
    glowOpacity(room.candles.glows, candleGlow)
    const fireLevel = rig.fire * fire
    room.fire.light.intensity = 22 * fireLevel
    glowOpacity(room.fire.glows, Math.min(1, fireLevel))
    for (const flame of room.fire.flames)
      flame.scale.setScalar(0.35 + 0.65 * fire)
    const deskLevel = 0.35 + 0.65 * desk
    room.desk.light.intensity = 3.5 * rig.candles * deskLevel
    glowOpacity(room.desk.glows, Math.min(1, rig.candles * deskLevel))
    pile.set(pileLevel)
    renderer.toneMappingExposure = rig.exposure
  }

  const firstMood = options.mood ?? daylight(new Date())
  let from = RIGS[firstMood]
  let to = from
  let current = from
  let blend = 1
  applyRig(current)

  const animates = () => mode === "normal" && quality !== "diam"

  const controls = new OrbitControls(camera, canvas)
  controls.enableRotate = false
  controls.screenSpacePanning = true
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.PAN,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  }
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN }
  controls.minZoom = MIN_ZOOM
  controls.maxZoom = MAX_ZOOM
  controls.enableDamping = animates()

  let viewport: Viewport = {
    width: Math.max(1, host.clientWidth),
    height: Math.max(1, host.clientHeight),
  }
  let view = options.view
    ? clampView(options.view, viewport)
    : startView(viewport)

  function placeCamera() {
    camera.position.set(
      view.target[0] + CAMERA_OFFSET[0],
      view.target[1] + CAMERA_OFFSET[1],
      view.target[2] + CAMERA_OFFSET[2]
    )
    controls.target.set(...view.target)
  }

  function frameCamera() {
    const aspect = viewport.width / viewport.height
    const halfHeight = baseHalfHeight(aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.zoom = view.zoom
    camera.updateProjectionMatrix()
    placeCamera()
    camera.lookAt(controls.target)
  }

  let paused = false
  /** The intro under way (spec 3H §4.1); `hold`: stopped at its second, for the harness. */
  let intro: {
    t: number
    hold: boolean
    resolve: () => void
    done: Promise<void>
  } | null = null
  /** The ambient motion (spec 3H §5.4): the high tier of the moving room, not behind a popup. */
  const ambientOn = () => mode === "normal" && quality === "tinggi" && !paused
  const applyAmbient = () => {
    atmosphere.setOn(ambientOn())
    starMap.setAmbient(ambientOn())
    motion.setAmbient(ambientOn())
  }
  applyAmbient()
  // The animation's own time: it moves only while frames run, so nothing
  // jumps after a pause, a hidden tab or an idle spell.
  let clock = performance.now() / 1000
  // The first seconds of each animated tier run frame after frame, so the
  // measured rate is the real one (an idle, stopped loop is never "slow").
  let measuring = animates()
  let measureStart = 0
  let measureFrames = 0
  /** Whether the controls moved the camera in their last update (before clamping). */
  let gliding = false

  function setQuality(next: Quality) {
    quality = next
    measuring = next !== "diam"
    renderer.setPixelRatio(pixelRatio(next, mode))
    bloom.enabled = fancy && next === "tinggi"
    controls.enableDamping = animates()
    // Shadows belong to the high tier (spec 3F §3.5). Of the point lights the
    // low tier keeps the fire's and the chandelier's (at most two, spec 3H §5.3).
    key.castShadow = fancy && next === "tinggi"
    outsideLights.setTier(next)
    applyAmbient()
    // The loop stops at "diam": "Anda" must not stay frozen mid-walk or
    // mid-activity, nor the light mid-blend.
    if (next === "diam") {
      endIntro()
      motion.drive(null, 0)
      motion.finishWalk()
      motion.skip()
      finishBlend()
      finishMoment()
    }
    resize()
    options.onQuality(next)
  }

  /** Steps down a tier when its first seconds run too slowly. */
  function measure(now: number) {
    if (!measuring) return
    if (measureStart === 0) {
      measureStart = now
      measureFrames = 0
      return
    }
    measureFrames += 1
    const elapsed = now - measureStart
    if (elapsed < MEASURE_MS) return
    measureStart = 0
    const next = nextQuality(quality, (measureFrames * 1000) / elapsed)
    if (next === quality) measuring = false
    else setQuality(next)
  }

  /** One frame's change; true while something still moves (see Activity). */
  function step(now: number, dt: number): boolean {
    // Still, "diam" and behind a popup: a frame only shows what was set.
    if (!animates() || paused) {
      lastActivity = null
      return false
    }
    clock += dt
    let relight = false
    if (blend < 1) {
      blend = Math.min(1, blend + dt / BLEND_SECONDS)
      current = mixRig(from, to, blend)
      relight = true
    }
    if (moment) {
      moment.t = Math.min(1, moment.t + dt / MOMENT_SECONDS)
      if (moment.t >= 1) {
        // A new star or a finished book: Anda hops for joy; else what waited goes on (spec 3H lanjutan §3.3).
        const next = reactionAfterMoment(moment.changes, pendingReaction)
        pendingReaction = null
        if (next) motion.react(next)
        moment = null
      }
      relight = true
    }
    if (relight) applyRig(current)
    motion.update(clock, dt)
    atmosphere.update(clock, dt)
    // Both are in a moment of change while they move.
    const showing = gallery.update(dt)
    const mapMoving = starMap.update(clock, dt)
    if (intro) {
      if (!intro.hold) {
        intro.t += dt
        introFrame()
        if (intro.t >= INTRO_SECONDS) endIntro()
      }
    } else {
      gliding = false
      controls.update()
    }
    if (motion.driving()) followAnda(dt)
    measure(now)
    lastActivity = {
      walking: motion.walking() || motion.driving(),
      panning: gliding,
      blending: blend < 1,
      measuring,
      decor: false,
      acting: motion.acting() || motion.busy(),
      // The intro is a moment too: it runs frame after frame (not when held).
      moment:
        moment !== null ||
        showing ||
        mapMoving ||
        (intro !== null && !intro.hold),
      ambient: ambientOn(),
    }
    return moving(lastActivity)
  }

  /** While Anda is driven the camera pans to keep them in the middle 70% (spec 3H tambahan §3.7). */
  function followAnda(dt: number) {
    if (intro) return
    const [x, z] = motion.at()
    const next = clampView(
      followView(view, [x, 1, z], viewport, 1 - Math.exp(-6 * dt)),
      viewport
    )
    if (viewMoved(view, next)) {
      view = next
      frameCamera()
      options.onView(view, viewport)
    }
  }

  /** The shell's opacity and the roof's lift, with the lights that go with them. */
  function showShell(opacity: number, lift: number) {
    exterior.setShell(opacity, lift)
    outsideLights.setShell(opacity)
  }

  /** The intro at its time: the shell fades, the roof lifts, the camera comes in. */
  function introFrame() {
    const f = introAt(intro?.t ?? INTRO_SECONDS)
    showShell(f.shell, f.roofLift)
    view = introView(f.camera, viewport)
    frameCamera()
  }

  /** No promise may wait on an intro that is gone. */
  function dropIntro() {
    if (!intro) return
    const { resolve } = intro
    intro = null
    resolve()
  }

  /** Ends the intro (it ran out, was skipped, or the room stopped moving): the room as it begins. */
  function endIntro() {
    if (!intro) return
    dropIntro()
    showShell(0, 0)
    view = startView(viewport)
    controls.enabled = true
    frameCamera()
    options.onView(view, viewport)
    requestRender()
  }

  function startIntro(t: number, hold: boolean) {
    let resolve = () => {}
    const done = new Promise<void>((next) => {
      resolve = next
    })
    intro = { t, hold, resolve, done }
    controls.enabled = false
    introFrame()
    requestRender()
    return done
  }

  /** A reaction asked for while a moment plays; runs once it ends (a hop wins). */
  let pendingReaction: Reaction | null = null

  /** Ends a moment of change at once: the room as it is now. */
  function finishMoment() {
    pendingReaction = null
    gallery.rest()
    starMap.rest()
    if (!moment) return
    moment = null
    applyRig(current)
  }

  function finishBlend() {
    if (blend >= 1) return
    blend = 1
    current = to
    applyRig(current)
  }

  function setMood(next: Mood) {
    if (animates()) {
      from = current
      to = RIGS[next]
      blend = 0
    } else {
      from = RIGS[next]
      to = from
      blend = 1
      current = from
      applyRig(current)
    }
    requestRender()
  }

  /** At 05, 16 and 19 o'clock the light follows the clock (plan 3F-R1, decision 9). */
  function rollMood() {
    setMood(daylight(new Date()))
    moodTimer = setTimeout(rollMood, msUntilNextMood(new Date()))
  }

  /** After every pan or zoom: keep the view inside the map (spec 1D §3.1). */
  function onControlsChange() {
    // The intro moves the camera itself, past the room's bounds.
    if (intro) return
    const { x, y, z } = controls.target
    const wanted: View = { target: [x, y, z], zoom: camera.zoom }
    // Pushing against the map's edge still glides: the damping runs down.
    gliding = viewMoved(view, wanted)
    const next = clampView(wanted, viewport)
    const same =
      Math.abs(next.zoom - view.zoom) < 1e-9 &&
      next.target.every((value, i) => Math.abs(value - view.target[i]) < 1e-9)
    if (next.zoom !== camera.zoom) {
      camera.zoom = next.zoom
      camera.updateProjectionMatrix()
    }
    view = next
    placeCamera()
    // OrbitControls fires "change" on every update of an orthographic camera;
    // an unchanged view is already on screen.
    if (same) return
    options.onView(view, viewport)
    requestRender()
  }

  function resize() {
    const width = host.clientWidth
    const height = host.clientHeight
    if (width === 0 || height === 0) return
    const before = viewport
    viewport = { width, height }
    renderer.setSize(width, height)
    composer.setPixelRatio(renderer.getPixelRatio())
    composer.setSize(width, height)
    exterior.resizeBackground(width / height)
    if (intro) {
      introFrame()
    } else {
      // A camera still at its first view keeps the new size's first view.
      view = resizeView(view, before, viewport)
      frameCamera()
      options.onView(view, viewport)
    }
    requestRender()
  }

  const onVisibility = () => {
    if (document.hidden) return
    measureStart = 0
    loop.resume()
  }
  const onContextLost = (event: Event) => {
    event.preventDefault()
    options.onLost()
  }

  frameCamera()
  resize()
  if (options.debugIntro !== undefined && mode !== "test") {
    void startIntro(options.debugIntro, true)
  }
  // Only in the still mode, as its doc says: a live loop would move it on.
  const debugAnda = mode === "still" ? options.debugAnda : undefined
  if (debugAnda === "idle") {
    // At the top of a breath (the chest at rest is where it stands now).
    idle(people.anda, people.anda.chest.position.y, BREATH_SECONDS / 2, true)
  } else if (debugAnda === "walk") {
    // Mid-stride, the legs apart, seen from the side (toward screen right).
    gait(people.anda, Math.PI / 2)
    people.anda.root.rotation.y = (3 * Math.PI) / 4
  }
  const debugGesture = mode === "still" ? options.debugGesture : undefined
  if (debugGesture) {
    applyGesture(people.anda, gesturePose(debugGesture.id, debugGesture.u), 1)
    drapeRobe(people.anda)
  }
  // Listeners last, so a build that throws leaves none behind.
  controls.addEventListener("change", onControlsChange)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  document.addEventListener("visibilitychange", onVisibility)
  canvas.addEventListener("webglcontextlost", onContextLost)

  // The clock's timer last of all: nothing after it can throw and leave it running.
  let moodTimer = setTimeout(rollMood, msUntilNextMood(new Date()))

  return {
    get books() {
      return rak.count
    },
    setMood,
    setShelves(hues) {
      rak.set(rakBooks(hues))
      requestRender()
    },
    setGallery(books) {
      gallery.set(books)
      requestRender()
    },
    setStars(dates, today) {
      starMap.set(dates, today)
      requestRender()
    },
    setSignals(next) {
      signals = next
      applyRig(current)
      requestRender()
    },
    setView(next) {
      if (intro) return
      view = clampView(next, viewport)
      frameCamera()
      options.onView(view, viewport)
      requestRender()
    },
    walkTo(spot) {
      motion.walkTo(spot, !animates())
      requestRender()
    },
    perform(id, how) {
      // Where nothing moves (or when asked, from the keyboard), Anda is at the
      // hotspot in the pose at once; the walk there that the page asks for
      // next then finds them in place.
      const instant = how?.instant === true || !animates() || paused
      if (instant) motion.walkTo(spotOf(id).stand, true)
      const done = motion.perform(ACTIVITY_OF[id], facingOf(id), seatOf(id), id)
      if (instant) motion.skip()
      // Wakes the loop: it runs until the activity is done (Activity.acting).
      requestRender()
      return done
    },
    skip() {
      motion.skip()
      requestRender()
    },
    drive(dir, amount) {
      if (!animates()) return
      motion.drive(dir, amount)
      requestRender()
    },
    andaAt() {
      return motion.at()
    },
    pick(x, y) {
      return pickAt({ x, y }, view, viewport, PICK_VOLUMES)
    },
    react(id) {
      if (!animates() || paused) return
      // While the room plays what changed, wait: the moment's end decides (a hop wins).
      if (moment) {
        pendingReaction = holdReaction(pendingReaction, id)
        return
      }
      if (motion.react(id)) requestRender()
    },
    tapsAnda(x, y) {
      return andaFirst({ x, y }, view, viewport, motion.at(), PICK_VOLUMES)
    },
    setHighlight(id) {
      // Only a real change draws a frame: an idle room stays at 0 (R1).
      if (highlight?.set(id)) requestRender()
    },
    playMoments(start, changes) {
      if (!animates() || paused || changes.length === 0) return
      moment = { from: start, changes: [...changes], t: 0 }
      if (changes.includes("gallery")) gallery.arrive()
      if (changes.includes("month")) {
        // The old month's places are not kept: its first dates, as many as it had.
        starMap.play(
          "month",
          Array.from({ length: start.stars }, (_, i) => i + 1)
        )
      } else if (changes.includes("star")) starMap.play("star", [])
      applyRig(current)
      // Wakes the loop: it runs until the moment is over (Activity.moment).
      requestRender()
    },
    playIntro() {
      if (intro) return intro.done
      if (!animates() || paused) {
        showShell(0, 0)
        return Promise.resolve()
      }
      return startIntro(0, false)
    },
    skipIntro() {
      endIntro()
    },
    setPaused(next) {
      if (next === paused) return
      paused = next
      applyAmbient()
      // The intro is not played behind a popup.
      if (next) endIntro()
      // The time spent paused does not count (the loop stopped), and the
      // speed check starts over. An activity under way ends in its pose
      // (its page must not wait behind the popup); a plain walk goes on
      // after it.
      measureStart = 0
      endActivityOnPause(next, motion)
      // A moment behind the popup would go by unseen: the room as it is now.
      if (next) finishMoment()
      requestRender()
    },
    dispose() {
      // No promise may be left waiting on a stage that is gone.
      dropIntro()
      motion.skip()
      loop.dispose()
      clearTimeout(moodTimer)
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      controls.removeEventListener("change", onControlsChange)
      controls.dispose()
      highlight?.dispose()
      outsideLights.dispose()
      atmosphere.dispose()
      exterior.dispose()
      rak.dispose()
      gallery.dispose()
      starMap.dispose()
      pile.dispose()
      releaseScene()
      room.dispose()
      windows.dispose()
      textures.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
