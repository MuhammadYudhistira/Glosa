// Picks the build files the service worker leaves out of its precache: the 3D
// room (three.js, the stage chunk, the landing's Room3D chunk and the .glb
// models) and the landing demo's glosses (a ~225 KB JSON only the landing
// reads). They are cached the first time they are used instead, so a visitor
// who never opens the room never downloads it. Pure, so it can be tested.

/** Dynamic entries (manifest keys) that start the 3D room or load the landing's glosses. */
export const LAZY_ENTRIES = [
  "src/components/lobby/scene/stage.ts",
  "src/components/landing/Room3D.tsx",
  "src/components/landing/landing-glosses.json",
]

/** Every chunk a root loads on its own, the root included. */
function staticClosure(manifest, roots) {
  const seen = new Set()
  const stack = [...roots]
  while (stack.length > 0) {
    const key = stack.pop()
    if (seen.has(key)) continue
    seen.add(key)
    stack.push(...(manifest[key]?.imports ?? []))
  }
  return seen
}

/**
 * @param manifest the client build's Vite manifest (dist/client/.vite/manifest.json)
 * @param files every built file, relative to dist/client, with "/" separators
 * @returns the files (a subset of `files`) to cache on first use
 */
export function pickLazy(manifest, files) {
  for (const entry of LAZY_ENTRIES) {
    if (!manifest[entry]) {
      throw new Error(
        `${entry} is not in the client build manifest: it would silently go back into the precache`
      )
    }
  }
  const lazyRoots = new Set(LAZY_ENTRIES)
  // Chunks the app needs outside the 3D room: the main entry, and every other
  // dynamic entry, with what they import statically.
  const otherRoots = Object.keys(manifest).filter(
    (key) =>
      !lazyRoots.has(key) &&
      (manifest[key].isEntry || manifest[key].isDynamicEntry)
  )
  const kept = staticClosure(manifest, otherRoots)

  // CSS a kept chunk lists stays in the precache, even if a lazy chunk lists it too.
  const keptCss = new Set()
  for (const key of kept)
    for (const css of manifest[key]?.css ?? []) keptCss.add(css)

  const lazy = new Set()
  for (const key of staticClosure(manifest, LAZY_ENTRIES)) {
    if (kept.has(key)) continue
    const chunk = manifest[key]
    if (chunk.file) lazy.add(chunk.file)
    for (const css of chunk.css ?? []) if (!keptCss.has(css)) lazy.add(css)
  }
  for (const file of files) if (file.endsWith(".glb")) lazy.add(file)
  return files.filter((file) => lazy.has(file))
}
