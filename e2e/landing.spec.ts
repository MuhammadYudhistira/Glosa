import { readFileSync } from "node:fs"
import { type Page, chromium, devices, expect, test } from "@playwright/test"
import { hydrated } from "./helpers/members"

/** The demo's dictionary, read as the page reads it. */
const GLOSSES = JSON.parse(
  readFileSync("src/components/landing/landing-glosses.json", "utf8")
) as Record<string, { entries: Array<{ meanings: Array<string> }> }>

const REGION = "Contoh halaman baca"

/** The viewport rect of a span of words (the first match) inside the demo's page. */
async function textRect(page: Page, text: string) {
  return page
    .getByRole("region", { name: REGION })
    .evaluate((region, needle) => {
      const walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const at = (node as Text).data.indexOf(needle)
        if (at < 0) continue
        const range = document.createRange()
        range.setStart(node, at)
        range.setEnd(node, at + needle.length)
        const { left, right, top, bottom } = range.getBoundingClientRect()
        return { left, right, top, bottom }
      }
      throw new Error(`"${needle}" is not in the demo page`)
    }, text)
}

async function tapWord(page: Page, word: string) {
  const rect = await textRect(page, word)
  await page.mouse.click(
    (rect.left + rect.right) / 2,
    (rect.top + rect.bottom) / 2
  )
}

/** Drags over a run of words on one line, as a mouse does. */
async function selectWords(page: Page, text: string) {
  const rect = await textRect(page, text)
  const y = (rect.top + rect.bottom) / 2
  await page.mouse.move(rect.left + 1, y)
  await page.mouse.down()
  await page.mouse.move((rect.left + rect.right) / 2, y, { steps: 4 })
  await page.mouse.move(rect.right - 1, y, { steps: 4 })
  await page.mouse.up()
}

/** Drags from the start of one word to the end of another, as a mouse does. */
async function dragBetween(page: Page, from: string, to: string) {
  const start = await textRect(page, from)
  const end = await textRect(page, to)
  await page.mouse.move(start.left + 1, (start.top + start.bottom) / 2)
  await page.mouse.down()
  await page.mouse.move(end.right - 1, (end.top + end.bottom) / 2, {
    steps: 8,
  })
  await page.mouse.up()
}

/** The demo must never call the server. */
function watchServerCalls(page: Page): Array<string> {
  const calls: Array<string> = []
  page.on("request", (request) => {
    if (request.url().includes("/_serverFn")) calls.push(request.url())
  })
  return calls
}

test.describe("the reader demo", () => {
  test("a visitor taps a word, saves it and finds the way in", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "the first word opens by itself on wide screens")
    const calls = watchServerCalls(page)
    await page.goto("/")
    await hydrated(page)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Baca buku aslinya, pahami setiap katanya."
    )
    const popup = page.getByRole("dialog")
    await expect(popup).toContainText("acknowledged")
    await page.keyboard.press("Escape")
    await expect(popup).toBeHidden()
    await tapWord(page, "fortune")
    await expect(popup).toContainText("fortune")
    await popup.getByRole("button", { name: "Simpan" }).click()
    await expect(page.getByText("1 kata tersimpan")).toBeVisible()
    expect(calls).toEqual([])
    await page.getByRole("link", { name: "Buat ruang baca" }).first().click()
    await expect(page).toHaveURL(/\/register$/)
  })

  test("the first word opens without moving focus or the page", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "wide screens only")
    await page.goto("/")
    await hydrated(page)
    await expect(page.getByRole("dialog")).toContainText("acknowledged")
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    // Focus is neither in the popup nor on the page: it stayed where it was.
    expect(
      await page.evaluate(
        () =>
          document.activeElement === null ||
          document.activeElement === document.body
      )
    ).toBe(true)
  })

  test("a phone shows the hint, and a tap opens the meaning as a sheet", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "phones only")
    const calls = watchServerCalls(page)
    await page.goto("/")
    await hydrated(page)
    await expect(page.getByText("Ketuk kata mana saja")).toBeVisible()
    await expect(page.getByRole("dialog")).toBeHidden()
    await tapWord(page, "fortune")
    await expect(page.getByRole("dialog")).toContainText("fortune")
    await expect(page.getByText("Ketuk kata mana saja")).toBeHidden()
    expect(calls).toEqual([])
  })

  test("a phone highlights the range left after the handles moved", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "phones only")
    await page.goto("/")
    await hydrated(page)
    // Handle drags fire no pointer events on the page, so move the selection directly.
    const select = (start: string | null, end: string) =>
      page.locator(".landing-reader-page").evaluate(
        (body, [from, to]) => {
          const node = document
            .createTreeWalker(body, NodeFilter.SHOW_TEXT)
            .nextNode() as Text
          const selection = window.getSelection()!
          if (from) {
            const range = document.createRange()
            const at = node.data.indexOf(from)
            range.setStart(node, at)
            range.setEnd(node, at + from.length)
            selection.removeAllRanges()
            selection.addRange(range)
          } else {
            selection.extend(node, node.data.indexOf(to) + to.length)
          }
        },
        [start, end] as const
      )
    await select("truth universally", "")
    await expect(page.getByRole("button", { name: "Highlight" })).toBeVisible()
    await select(null, "acknowledged")
    await expect
      .poll(() => page.evaluate(() => window.getSelection()?.toString()))
      .toBe("truth universally acknowledged")
    // The demo refreshes its range 250 ms after the selection settles; tapping
    // Highlight earlier would use the first range.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          let timer = window.setTimeout(resolve, 400)
          document.addEventListener("selectionchange", () => {
            window.clearTimeout(timer)
            timer = window.setTimeout(resolve, 400)
          })
        })
    )
    await page.getByRole("button", { name: "Highlight" }).tap()
    await expect(page.locator("[data-highlight]")).toHaveText(
      "truth universally acknowledged"
    )
  })

  test("a selection becomes a highlight", async ({ page, isMobile }) => {
    test.skip(isMobile, "the mouse drag is for wide screens")
    const calls = watchServerCalls(page)
    await page.goto("/")
    await hydrated(page)
    await page.keyboard.press("Escape")
    await selectWords(page, "truth universally")
    await page.getByRole("button", { name: "Highlight" }).click()
    await expect(
      page.getByRole("region", { name: REGION }).locator("[data-highlight]")
    ).not.toHaveCount(0)
    await expect(page.getByText("1 sorotan")).toBeVisible()
    expect(calls).toEqual([])
  })

  test("a selection opens the quote card", async ({ page, isMobile }) => {
    test.skip(isMobile, "the mouse drag is for wide screens")
    const calls = watchServerCalls(page)
    await page.goto("/")
    await hydrated(page)
    await page.keyboard.press("Escape")
    await selectWords(page, "truth universally acknowledged")
    await page.getByRole("button", { name: "Bagikan" }).click()
    await expect(
      page.getByRole("dialog", { name: "Bagikan kutipan" })
    ).toBeVisible()
    expect(calls).toEqual([])
  })

  test("a selection made beside the open word stays a selection", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "the mouse drag is for wide screens")
    await page.goto("/")
    await hydrated(page)
    // The first word's popup stays open on purpose: closing it used to
    // rewrite the paragraph and turn the release into a word tap.
    await expect(page.getByRole("dialog")).toContainText("acknowledged")
    await dragBetween(page, "single", "possession")
    await expect(page.getByRole("button", { name: "Highlight" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Simpan" })).toHaveCount(0)
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
      "single man in possession"
    )
  })

  test("the quote card gives the meaning of a saved word", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "the mouse drag is for wide screens")
    const meaning =
      GLOSSES["truth universally acknowledged"].entries[0].meanings[0]
    await page.goto("/")
    await hydrated(page)
    await page.keyboard.press("Escape")
    await tapWord(page, "truth")
    const popup = page.getByRole("dialog")
    await expect(popup).toContainText(meaning)
    await popup.getByRole("button", { name: "Simpan" }).click()
    await page.keyboard.press("Escape")
    await expect(popup).toBeHidden()
    // The saved word is its own span now, so drag from word to word.
    await dragBetween(page, "truth", "universally")
    await page.getByRole("button", { name: "Bagikan" }).click()
    const card = page.getByRole("dialog", { name: "Bagikan kutipan" })
    await expect(card.getByRole("img")).toHaveAccessibleName(
      new RegExp(meaning)
    )
  })

  test("a popup closes when the landing scrolls", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "phone sheets are not beside a word")
    await page.goto("/")
    await hydrated(page)
    const popup = page.getByRole("dialog")
    await expect(popup).toContainText("acknowledged")
    await page.evaluate(() => window.scrollBy(0, 600))
    await expect(popup).toBeHidden()
  })

  test("a phone fetches the dictionary after the page shows, before a tap", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "phones have no word open at first")
    const glosses: Array<string> = []
    page.on("request", (request) => {
      if (/landing-glosses/.test(request.url())) glosses.push(request.url())
    })
    await page.goto("/", { waitUntil: "domcontentloaded" })
    expect(glosses).toEqual([])
    await hydrated(page)
    await expect
      .poll(() => glosses.length, { timeout: 8000 })
      .toBeGreaterThan(0)
  })

  test("the page turns with the arrow key", async ({ page, isMobile }) => {
    test.skip(isMobile, "the keyboard is for wide screens")
    await page.goto("/")
    await hydrated(page)
    await page.keyboard.press("Escape")
    const left = page.getByLabel("Sisa waktu")
    await expect(left).not.toHaveText("")
    const before = (await left.textContent()) ?? ""
    await page.getByRole("region", { name: REGION }).focus()
    await page.keyboard.press("ArrowRight")
    await expect(left).not.toHaveText(before)
  })

  test("the settings switch the page to the dark theme", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "wide screens only")
    await page.goto("/")
    await hydrated(page)
    await page.keyboard.press("Escape")
    await page.getByRole("button", { name: "Tampilan" }).click()
    await page.locator("label", { hasText: "Gelap" }).click()
    await expect(
      page.getByRole("region", { name: REGION, includeHidden: true })
    ).toHaveAttribute("data-theme", "dark")
  })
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

test("the first load leaves the room and the quote card for later", async ({
  page,
}) => {
  const requested: Array<string> = []
  page.on("request", (request) => requested.push(request.url()))
  await page.goto("/")
  await hydrated(page)
  expect(
    requested.filter(
      (url) => ROOM_FILES.test(url) || /QuoteCardDialog/.test(url)
    )
  ).toEqual([])
})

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
    await page
      .locator(".landing-explore")
      .getByRole("button", { name: /Kembali/ })
      .click()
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

  test("the room waits and the page does not slide", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "the room waits on wide screens")
    const requested: Array<string> = []
    page.on("request", (request) => requested.push(request.url()))
    await page.goto("/")
    await hydrated(page)
    // A fixed wait on purpose, as above: the absence of requests is the test.
    await page.waitForTimeout(3500)
    expect(requested.filter((url) => ROOM_FILES.test(url))).toEqual([])
    const duration = await page
      .locator(".landing-reader-page")
      .evaluate((el) => getComputedStyle(el).transitionDuration)
    expect(duration).toBe("0s")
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
