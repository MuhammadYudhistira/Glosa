// Writes dist/client/sw.js from pwa/sw.template.js after `vite build`, with the
// files to precache: the app shell, every built asset (scripts, styles, woff2
// fonts; the lobby images and models are among them, hashed) and the public
// icons.
import { createHash } from "node:crypto"
import { readFile, readdir, stat, writeFile } from "node:fs/promises"
import { join, relative, sep } from "node:path"
import { pickLazy } from "./sw-lazy.mjs"

const CLIENT_DIR = "dist/client"
// Source maps, woff (every browser here takes woff2), build metadata in dot
// folders (not served), the worker itself, crawler files and licence notes.
const SKIP = [
  /\.map$/,
  /\.woff$/,
  /(^|\/)\./,
  /^sw\.js$/,
  /^robots\.txt$/,
  /^og-landing\.jpg$/,
  /^landing\/pride-and-prejudice-cover\.jpg$/,
  /\.xml$/,
  /(^|\/)LICENSE\.md$/,
]

async function filesIn(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name)
      return entry.isDirectory() ? filesIn(path) : [path]
    })
  )
  return nested.flat()
}

const files = (await filesIn(CLIENT_DIR))
  .map((path) => relative(CLIENT_DIR, path).split(sep).join("/"))
  .filter((path) => !SKIP.some((pattern) => pattern.test(path)))
  .sort()
if (!files.includes("_shell.html")) {
  throw new Error(
    "dist/client/_shell.html is missing: is the SPA shell enabled in vite.config.ts?"
  )
}

// The 3D room is not precached: the worker caches it on first use.
const manifest = JSON.parse(
  await readFile(join(CLIENT_DIR, ".vite/manifest.json"), "utf8")
)
const lazy = new Set(pickLazy(manifest, files))
const precache = files.filter((file) => !lazy.has(file))

const hash = createHash("sha256")
const sizes = { precache: 0, lazy: 0 }
for (const file of files) {
  const path = join(CLIENT_DIR, file)
  hash.update(file).update(await readFile(path))
  sizes[lazy.has(file) ? "lazy" : "precache"] += (await stat(path)).size
}
const version = hash.digest("hex").slice(0, 12)

const template = await readFile("pwa/sw.template.js", "utf8")
const source = template
  .replace('"__GLOSA_VERSION__"', JSON.stringify(version))
  .replace(
    "__GLOSA_PRECACHE__",
    JSON.stringify(precache.map((file) => `/${file}`))
  )
  .replace(
    "__GLOSA_LAZY__",
    JSON.stringify([...lazy].sort().map((file) => `/${file}`))
  )
if (source.includes("__GLOSA_")) {
  throw new Error("pwa/sw.template.js still has a placeholder")
}
await writeFile(join(CLIENT_DIR, "sw.js"), source)
const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1)
console.log(
  `sw.js: ${precache.length} files precached (${mb(sizes.precache)} MB), ${lazy.size} cached on first use (${mb(sizes.lazy)} MB), version ${version}`
)
