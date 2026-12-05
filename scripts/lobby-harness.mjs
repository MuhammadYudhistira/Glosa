// The 3D lobby on its own page, without the app (plan 1D, Task 5):
//   node scripts/lobby-harness.mjs serve         open it in a browser
//   node scripts/lobby-harness.mjs shot <file> [all | query]   1440 × 900 screenshot (PNG);
//                                 `all` is the same as `mode=still`;
//                                 `phone` in the query takes it at 390 × 844;
//                                 `mode=normal` in it draws the moving room;
//                                 `drive=<x>,<y>,<seconds>` drives Anda that long (screen direction)
//   node scripts/lobby-harness.mjs moods [dir]   day, dusk and night, desktop and phone (PNG)
//   node scripts/lobby-harness.mjs acts [dir]    Anda in each hotspot's activity pose,
//                                 standing idle and mid-stride; day and night (PNG)
//   node scripts/lobby-harness.mjs still         src/assets/lobby/still/lobby-still*.{avif,webp}
import { mkdirSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { chromium } from "@playwright/test"
import sharp from "sharp"
import { createServer } from "vite"

const PORT = 5199
const PAGE = `http://localhost:${PORT}/scripts/lobby-harness/index.html`
// Chromium without a GPU draws WebGL with SwiftShader, on the CPU.
const GL_ARGS = [
  "--use-gl=angle",
  "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader",
]
// Same size as STILL_SIZE in src/components/lobby/LobbyStill.tsx.
const STILL = { width: 2560, height: 1440 }
const STILL_MAX_BYTES = 250 * 1024

async function render(viewport, query = "mode=still") {
  const browser = await chromium.launch({ args: GL_ARGS })
  try {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 })
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    const failed = new Promise((resolve) => page.once("pageerror", resolve))
    await page.goto(`${PAGE}?${query}`, { timeout: 120_000 })
    const ready = page
      .waitForSelector("body[data-ready]", { timeout: 300_000 })
      .then(() => null)
    ready.catch(() => {}) // no unhandled rejection once the browser closes
    const early = await Promise.race([ready, failed])
    if (early) throw new Error(early.message)
    if (errors.length > 0) throw new Error(errors.join("\n"))
    const books = await page.evaluate(() => document.body.dataset.books)
    console.log(`books on the shelves: ${books}`)
    const driven = await page.evaluate(() => document.body.dataset.andaAt)
    if (driven) console.log(`Anda stopped at (x, z): ${driven}`)
    return await page.screenshot({ timeout: 300_000 })
  } finally {
    await browser.close()
  }
}

async function shot(path, extra) {
  mkdirSync(dirname(path), { recursive: true })
  // `all` is the plain still; anything else is added to the query as it is
  // (e.g. mood=day&focus=4,1,2). A query with its own mode keeps it.
  const query =
    extra === "all"
      ? "mode=still"
      : /(^|&)mode=/.test(extra ?? "")
        ? extra
        : `mode=still${extra ? `&${extra}` : ""}`
  const viewport = /(^|&)phone(=|&|$)/.test(extra ?? "")
    ? { width: 390, height: 844 }
    : { width: 1440, height: 900 }
  await sharp(await render(viewport, query)).toFile(path)
  console.log(`wrote ${path}`)
}

async function moods(dir) {
  mkdirSync(dir, { recursive: true })
  const sizes = {
    desktop: { width: 1440, height: 900 },
    phone: { width: 390, height: 844 },
  }
  for (const mood of ["day", "dusk", "night"]) {
    for (const [name, viewport] of Object.entries(sizes)) {
      const png = await render(viewport, `mode=still&mood=${mood}`)
      await sharp(png).toFile(`${dir}/${mood}-${name}.png`)
      console.log(`wrote ${dir}/${mood}-${name}.png`)
    }
  }
}

async function acts(dir) {
  mkdirSync(dir, { recursive: true })
  // Close on where Anda stands at the start, at waist height.
  const start = "focus=4.6,0.9,6.2"
  const shots = {
    rak: "act=rak&focus=rak",
    "meja-baca": "act=meja-baca&focus=meja-baca",
    katalog: "act=katalog&focus=katalog",
    "peta-bintang": "act=peta-bintang&focus=peta-bintang",
    idle: `anda=idle&${start}`,
    walk: `anda=walk&${start}`,
  }
  for (const mood of ["day", "night"]) {
    for (const [name, query] of Object.entries(shots)) {
      const png = await render(
        { width: 1440, height: 900 },
        `mode=still&mood=${mood}&${query}`
      )
      await sharp(png).toFile(`${dir}/${name}-${mood}.png`)
      console.log(`wrote ${dir}/${name}-${mood}.png`)
    }
  }
}

async function still() {
  // Night and neutral signals (spec 3F §3.5).
  mkdirSync("src/assets/lobby/still", { recursive: true })
  const png = await render(STILL, "mode=still&mood=night")
  for (const width of [STILL.width, STILL.width / 2]) {
    const name = `lobby-still${width === STILL.width ? "" : `-${width}`}`
    const image = sharp(png).resize({ width })
    const avif = await image
      .clone()
      .avif({ quality: 50, effort: 6 })
      .toFile(`src/assets/lobby/still/${name}.avif`)
    const webp = await image
      .clone()
      .webp({ quality: 75 })
      .toFile(`src/assets/lobby/still/${name}.webp`)
    console.log(
      `${name}: avif ${Math.round(avif.size / 1024)} kB, webp ${Math.round(webp.size / 1024)} kB`
    )
    if (avif.size > STILL_MAX_BYTES) {
      throw new Error(`${name}.avif is over 250 kB (spec 1D §10)`)
    }
  }
}

const [command, file, extra] = process.argv.slice(2)
const server = await createServer({
  configFile: false,
  root: process.cwd(),
  logLevel: "warn",
  resolve: { alias: { "@": resolve("src") } },
  server: { port: PORT, strictPort: true },
})
await server.listen()

if (command === "serve") {
  console.log(`${PAGE}   (?mode=still or ?mode=test, ?mood=day|dusk|night)`)
} else {
  try {
    if (command === "shot") await shot(file ?? "lobby.png", extra)
    else if (command === "still") await still()
    else if (command === "moods") await moods(file ?? "scratch/moods")
    else if (command === "acts") await acts(file ?? "scratch/acts")
    else throw new Error(`Unknown command: ${command}`)
  } finally {
    await server.close()
  }
}
