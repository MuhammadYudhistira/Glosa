import { expect, test } from "@playwright/test"
import { seedBook } from "./helpers/books"
import { makeEpub } from "./helpers/epub"
import {
  HABIT_ZONE,
  seedReadingTime,
  setDailyGoal,
  storedGoals,
  storedSeconds,
  todayInZone,
} from "./helpers/habit"
import {
  createConfirmedMember,
  hydrated,
  signInAndOnboard,
  userIdOf,
} from "./helpers/members"
import { markIntroSeen } from "./helpers/lobby"
import { startReading, turnPages } from "./helpers/reading"

test.use({ timezoneId: HABIT_ZONE })

test("reading a page reaches the server as today's time", async ({ page }) => {
  // Opening a book takes up to 30 s on a busy server.
  test.setTimeout(120_000)
  const { userId } = await startReading(page)
  // A page shown for more than five seconds counts.
  await page.waitForTimeout(7_000)
  await turnPages(page, "PageDown", 1)
  // Leaving the reader through the app hands over and sends the time at once.
  // (A full page load here could cut off the page's time on its way into this
  // device's storage, and nothing would ever be sent.)
  await page.getByRole("link", { name: "Kembali ke rak" }).click()
  await expect(page).not.toHaveURL(/\/read\//)
  await expect
    .poll(() => storedSeconds(userId, todayInZone()), { timeout: 20_000 })
    .toBeGreaterThanOrEqual(5)
})

test("the star map opens Kebiasaan baca with today's streak", async ({
  page,
}) => {
  const member = await createConfirmedMember()
  await signInAndOnboard(page, member)
  const userId = await userIdOf(member.email)
  const bookId = await seedBook(userId)
  const today = todayInZone()
  await seedReadingTime(userId, bookId, today, 600)

  await markIntroSeen(page)
  await page.goto("/lobby")
  await hydrated(page)
  const scene = page.getByRole("region", { name: "Adegan ruang baca" })
  await scene
    .getByRole("button", { name: "Peta bintang", exact: true })
    .press("Enter")
  await expect(page).toHaveURL(/\/habits$/)
  await expect(
    page.getByRole("heading", { name: "Kebiasaan baca" })
  ).toBeVisible()
  await expect(page.getByText("hari membaca beruntun")).toBeVisible()
  const label = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: HABIT_ZONE,
  }).format(new Date())
  await expect(page.getByLabel(`${label}: 10 menit`)).toHaveAttribute(
    "data-state",
    "read"
  )
})

test("the reader says once that today's goal is reached", async ({ page }) => {
  // Signing in, opening a book and eight seconds of reading: more than the
  // default minute on a busy server.
  test.setTimeout(120_000)
  const member = await createConfirmedMember()
  await signInAndOnboard(page, member)
  const userId = await userIdOf(member.email)
  const bookId = await seedBook(userId)
  await setDailyGoal(userId, 5)
  // Four seconds short of the goal, read on another device.
  await seedReadingTime(userId, bookId, todayInZone(), 296, 5)

  await page.goto(`/read/${bookId}`)
  await expect(page.getByRole("status", { name: "Posisi baca" })).toHaveText(
    /^\d+%$/,
    { timeout: 30_000 }
  )
  await expect(
    page.getByRole("img", { name: "4 dari 5 menit hari ini" })
  ).toBeVisible({ timeout: 20_000 })
  await turnPages(page, "PageDown", 1)
  await page.waitForTimeout(8_000)
  await turnPages(page, "PageDown", 1)
  await expect(
    page.getByText("Target hari ini tercapai. Selamat membaca terus.")
  ).toBeVisible({ timeout: 15_000 })
  expect(
    await page.evaluate(() => localStorage.getItem("glosa:habit-toast"))
  ).toBe(todayInZone())
})

test("the goals set in the panel are kept", async ({ page }) => {
  const member = await createConfirmedMember()
  await signInAndOnboard(page, member)
  await page.goto("/habits")
  await hydrated(page)
  await page.getByLabel("Target menit per hari").selectOption("20")
  await page.getByLabel("Target buku per tahun").fill("12")
  await page.getByLabel("Target buku per tahun").press("Enter")
  await expect(page.getByText("0 / 12 buku selesai")).toBeVisible()
  // The panel shows the goals before the server has them: the reload waits
  // for the save to land, or it could load the old ones.
  const userId = await userIdOf(member.email)
  await expect
    .poll(() => storedGoals(userId), { timeout: 20_000 })
    .toEqual({ daily: 20, yearly: 12 })
  await page.reload()
  await hydrated(page)
  await expect(page.getByLabel("Target menit per hari")).toHaveValue("20")
  await expect(page.getByLabel("Target buku per tahun")).toHaveValue("12")
})

test("scrolling in the Gulir flow keeps counting reading time", async ({
  page,
}) => {
  const member = await createConfirmedMember()
  await signInAndOnboard(page, member)
  const userId = await userIdOf(member.email)
  const book = { title: "Buku Gulir", author: "Penguji" }
  const paragraph =
    "Kalimat ini mengisi halaman supaya bab ini lebih panjang dari layar, sehingga pembaca harus menggulir. "
  const bookId = await seedBook(userId, {
    ...book,
    file: await makeEpub({
      ...book,
      subjects: [],
      cover: false,
      chapters: [
        {
          title: "Bab 1",
          body: `<h1>Bab 1</h1>${`<p>${paragraph.repeat(4)}</p>`.repeat(40)}`,
        },
      ],
    }),
  })
  await page.goto(`/read/${bookId}`)
  await expect(
    page.getByRole("status", { name: "Posisi baca", includeHidden: true })
  ).toHaveText(/^\d+%$/, { timeout: 30_000 })
  await page.getByRole("button", { name: "Tampilan" }).click()
  const panel = page.getByRole("dialog", { name: "Tampilan" })
  await panel.getByText("Gulir", { exact: true }).click()
  await page.keyboard.press("Escape")
  await expect(panel).toBeHidden()

  const size = page.viewportSize()
  if (!size) throw new Error("no viewport")
  await page.mouse.move(size.width / 2, size.height / 2)
  // A few lines every two seconds: each stop is a relocate, none a new page.
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 60)
    await page.waitForTimeout(2_000)
  }
  await page.goto("/lobby")
  await expect
    .poll(() => storedSeconds(userId, todayInZone()), { timeout: 20_000 })
    .toBeGreaterThanOrEqual(8)
})
