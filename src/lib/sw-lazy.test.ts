import { describe, expect, it } from "vitest"
// @ts-expect-error plain .mjs build script without types
import { pickLazy } from "../../scripts/sw-lazy.mjs"

type Chunk = {
  file: string
  isEntry?: boolean
  isDynamicEntry?: boolean
  imports?: Array<string>
  css?: Array<string>
}

const STAGE = "src/components/lobby/scene/stage.ts"
const ROOM = "src/components/landing/Room3D.tsx"
const GLOSSES = "src/components/landing/landing-glosses.json"

function manifest(): Record<string, Chunk> {
  return {
    "main.tsx": {
      file: "assets/index-1.js",
      isEntry: true,
      imports: ["shared.ts"],
    },
    "shared.ts": { file: "assets/shared-1.js" },
    [STAGE]: {
      file: "assets/stage-1.js",
      isDynamicEntry: true,
      imports: ["main.tsx", "three.js", "shared.ts", "stage-only.ts"],
    },
    [ROOM]: {
      file: "assets/Room3D-1.js",
      isDynamicEntry: true,
      css: ["assets/room-1.css"],
      imports: ["main.tsx", "three.js"],
    },
    [GLOSSES]: { file: "assets/landing-glosses-1.js", isDynamicEntry: true },
    "three.js": { file: "assets/three-1.js" },
    "stage-only.ts": { file: "assets/stage-only-1.js" },
    "reader.ts": {
      file: "assets/reader-1.js",
      isDynamicEntry: true,
      imports: ["main.tsx", "reader-only.ts"],
    },
    "reader-only.ts": { file: "assets/reader-only-1.js" },
  }
}

const FILES = [
  "_shell.html",
  "assets/index-1.js",
  "assets/shared-1.js",
  "assets/stage-1.js",
  "assets/Room3D-1.js",
  "assets/room-1.css",
  "assets/three-1.js",
  "assets/stage-only-1.js",
  "assets/landing-glosses-1.js",
  "assets/reader-1.js",
  "assets/reader-only-1.js",
  "assets/sofa-1.glb",
]

describe("pickLazy", () => {
  it("puts the 3D chunks, the landing's glosses, their own imports and the models in LAZY", () => {
    expect(pickLazy(manifest(), FILES).sort()).toEqual(
      [
        "assets/Room3D-1.js",
        "assets/landing-glosses-1.js",
        "assets/room-1.css",
        "assets/sofa-1.glb",
        "assets/stage-1.js",
        "assets/stage-only-1.js",
        "assets/three-1.js",
      ].sort()
    )
  })

  it("keeps chunks the main entry also loads in the precache", () => {
    const lazy = pickLazy(manifest(), FILES)
    expect(lazy).not.toContain("assets/shared-1.js")
    expect(lazy).not.toContain("assets/index-1.js")
    expect(lazy).not.toContain("_shell.html")
  })

  it("keeps chunks another non-3D dynamic entry loads too", () => {
    const m = manifest()
    m["reader.ts"].imports!.push("three.js")
    expect(pickLazy(m, FILES)).not.toContain("assets/three-1.js")
  })

  it("keeps CSS that a chunk kept in the precache also lists", () => {
    const m = manifest()
    m["shared.ts"].css = ["assets/room-1.css"]
    expect(pickLazy(m, FILES)).not.toContain("assets/room-1.css")
  })

  it("throws when a lazy entry is missing from the manifest", () => {
    const m = manifest()
    delete m[STAGE]
    expect(() => pickLazy(m, FILES)).toThrow(/stage\.ts/)
    const n = manifest()
    delete n[ROOM]
    expect(() => pickLazy(n, FILES)).toThrow(/Room3D/)
    const o = manifest()
    delete o[GLOSSES]
    expect(() => pickLazy(o, FILES)).toThrow(/landing-glosses/)
  })
})
