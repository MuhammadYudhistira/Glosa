import { chromium, devices, expect, test } from "@playwright/test"
import { hydrated } from "./helpers/members"

test("a visitor tries a word and finds the way in", async ({ page }) => {
  await page.goto("/")
  await hydrated(page)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Baca buku aslinya, pahami setiap katanya."
  )
  await page.getByRole("button", { name: "fortune" }).click()
  await expect(page.getByRole("button", { name: "fortune" })).toHaveAttribute(
    "aria-expanded",
    "true"
  )
  await expect(page.getByRole("status")).toContainText("fortune")
  await page.getByRole("link", { name: "Buat ruang baca" }).first().click()
  await expect(page).toHaveURL(/\/register$/)
})

test("the footer opens the legal pages", async ({ page }) => {
  await page.goto("/")
  await hydrated(page)
  await page.getByRole("link", { name: "Privasi" }).click()
  await expect(page).toHaveURL(/\/privacy$/)
  await page.goto("/")
  await page.getByRole("link", { name: "Ketentuan" }).click()
  await expect(page).toHaveURL(/\/terms$/)
})

// The dev server also answers "?import" stubs for models (a tiny module that
// exports the URL); the models themselves are what must not be fetched.
const ROOM_FILES =
  /\.glb(\?(?!import)|$)|\/scene\/stage|\/landing\/Room3D|\/deps\/three/

test("a phone loads the 3D room only when asked", async ({
  baseURL,
  isMobile,
}) => {
  test.skip(!isMobile, "phones wait for the button")
  // The mobile project turns WebGL off; this phone draws it on the CPU.
  const browser = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  })
  try {
    const context = await browser.newContext({ ...devices["Pixel 7"], baseURL })
    const page = await context.newPage()
    const requested: Array<string> = []
    page.on("request", (request) => requested.push(request.url()))
    await page.goto("/")
    await hydrated(page)
    // A fixed wait on purpose: the check is that nothing is requested after the
    // idle decision (3 s), and no event marks that moment.
    await page.waitForTimeout(3500)
    expect(requested.filter((url) => ROOM_FILES.test(url))).toEqual([])
    const explore = page.getByRole("button", { name: /Jelajahi ruang baca/ })
    await explore.click()
    await expect(
      page.getByRole("region", { name: "Ruang baca 3D, bisa diputar" })
    ).toBeVisible()
    await expect
      .poll(() => requested.some((url) => /\/landing\/Room3D/.test(url)))
      .toBe(true)
    await page.getByRole("button", { name: /Kembali/ }).click()
    await expect(
      page.getByRole("region", { name: "Ruang baca 3D, bisa diputar" })
    ).toBeHidden()
    await expect(explore).toBeFocused()
  } finally {
    await browser.close()
  }
})

test("a phone without WebGL is told so and stays on the page", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "phones wait for the button")
  await page.goto("/")
  await hydrated(page)
  await page.getByRole("button", { name: /Jelajahi ruang baca/ }).click()
  await expect(page.getByRole("alert")).toContainText(
    "Ruang 3D tidak bisa dibuka"
  )
  await expect(
    page.getByRole("region", { name: "Ruang baca 3D, bisa diputar" })
  ).toBeHidden()
})

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } })

  test("the book stays flat and the room waits", async ({ page, isMobile }) => {
    test.skip(isMobile, "the 3D book is for wide screens")
    const requested: Array<string> = []
    page.on("request", (request) => requested.push(request.url()))
    await page.goto("/")
    await hydrated(page)
    // A fixed wait on purpose, as above: the absence of requests is the test.
    await page.waitForTimeout(3500)
    expect(requested.filter((url) => ROOM_FILES.test(url))).toEqual([])
    const transform = await page
      .locator(".landing-book-body")
      .evaluate((el) => getComputedStyle(el).transform)
    expect(transform).toBe("none")
  })
})

test("the legal pages cover AI meanings, data rights and the law", async ({
  page,
}) => {
  await page.goto("/privacy")
  await expect(
    page.getByRole("heading", { name: "Arti buatan AI" })
  ).toBeVisible()
  await expect(page.getByText(/tidak dikirim ke layanan AI/)).toBeVisible()
  await expect(page.getByRole("heading", { name: "Hakmu" })).toBeVisible()
  await expect(page.getByText(/UU 27\/2022/)).toBeVisible()
  await expect(
    page.getByText(/halaman depan Glosa tidak memakai cookie/i)
  ).toBeVisible()
  await page.goto("/terms")
  for (const name of [
    "Apa adanya",
    "Batasan tanggung jawab",
    "Usia",
    "Kartu kutipan dan sorotan",
    "Laporan hak cipta",
    "Penghentian akun",
    "Hukum yang berlaku",
  ]) {
    await expect(
      page.getByRole("heading", { name: new RegExp(name) })
    ).toBeVisible()
  }
})
