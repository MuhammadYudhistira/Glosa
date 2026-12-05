import { expect, test, type Locator, type Page } from "@playwright/test"
import { SHERLOCK, markOpened, seedBook } from "./helpers/books"
import { markIntroSeen } from "./helpers/lobby"
import {
  createConfirmedMember,
  hydrated,
  signInAndOnboard,
  userIdOf,
} from "./helpers/members"

// These projects run without WebGL, so the lobby shows its still image (plan
// 1D, decision 7). On phones that image is cropped at the sides; hotspots are
// pressed with the keyboard, which reaches every one of them (spec 1D §6).
// The study has four places (spec 3H §3.4); the exterior intro plays only in a
// live room, so these tests mark it seen anyway.

const PLACES = ["Rak buku", "Kursi baca", "Meja tulis", "Peta bintang"]

/** A signed-in member with The Adventures of Sherlock Holmes on the trolley. */
async function memberWithBook(page: Page): Promise<string> {
  await markIntroSeen(page)
  const member = await createConfirmedMember()
  await signInAndOnboard(page, member)
  return seedBook(await userIdOf(member.email))
}

async function newMember(page: Page) {
  await markIntroSeen(page)
  await signInAndOnboard(page, await createConfirmedMember())
}

async function openLobby(page: Page) {
  await page.goto("/lobby")
  await hydrated(page)
  return page.getByRole("region", { name: "Adegan ruang baca" })
}

const place = (scene: Locator, name: string) =>
  scene.getByRole("button", { name, exact: true })

test("the room has exactly four places, unlabelled, and the greeting covers none", async ({
  page,
  isMobile,
}) => {
  await newMember(page)
  const scene = await openLobby(page)
  await expect(scene).toHaveAttribute("data-quality", "diam")
  const buttons = scene.locator("button.lobby-hotspot")
  await expect(buttons).toHaveCount(4)
  for (const name of PLACES) await expect(place(scene, name)).toBeAttached()
  // No label is drawn: a button shows nothing but a dot (still image) or its focus ring.
  const labelled = await buttons.evaluateAll(
    (list) =>
      list.filter((button) => {
        const style = getComputedStyle(button)
        return (
          style.backgroundColor !== "rgba(0, 0, 0, 0)" ||
          style.borderTopWidth !== "0px"
        )
      }).length
  )
  expect(labelled).toBe(0)
  await expect(page.locator(".lobby-hotspot-measure")).toHaveCount(0)
  if (!isMobile) {
    const welcome = page
      .getByText("Rakmu masih kosong. Bawa buku pertamamu ke sini!")
      .filter({ visible: true })
    await expect(welcome).toBeVisible()
  }
})

test("the reading chair opens the last book, and says so when there is none", async ({
  page,
}) => {
  const bookId = await memberWithBook(page)
  await markOpened(bookId)
  const scene = await openLobby(page)
  await place(scene, "Kursi baca").press("Enter")
  await expect(page).toHaveURL(new RegExp(`/read/${bookId}$`))
})

test("with no book read yet the reading chair points to the shelf", async ({
  page,
}) => {
  await newMember(page)
  const scene = await openLobby(page)
  await place(scene, "Kursi baca").press("Enter")
  await expect(scene.getByText(/Belum ada buku yang dibaca/)).toBeAttached()
  await expect(page).toHaveURL(/\/lobby$/)
})

test("the writing desk opens Kosakata, whose Sorotan tab lists highlights", async ({
  page,
}) => {
  await newMember(page)
  const scene = await openLobby(page)
  await place(scene, "Meja tulis").press("Enter")
  await expect(page).toHaveURL(/\/vocabulary$/)
  const popup = page.getByRole("main", { name: "Kosakata" })
  await expect(popup).toBeVisible()
  await popup.getByRole("link", { name: "Sorotan" }).click()
  await expect(page).toHaveURL(/\/vocabulary\?tab=sorotan$/)
  await expect(popup.getByText(/Belum ada sorotan/)).toBeVisible()
})

test("the star map opens Kebiasaan, whose Kilas balik tab shows the recap", async ({
  page,
}) => {
  await newMember(page)
  const scene = await openLobby(page)
  await place(scene, "Peta bintang").press("Enter")
  await expect(page).toHaveURL(/\/habits$/)
  await page
    .getByRole("main", { name: "Kebiasaan baca" })
    .getByRole("link", { name: "Kilas balik" })
    .click()
  await expect(page).toHaveURL(/\/habits\?tab=kilas-balik$/)
  await expect(page.getByRole("heading", { name: "Kilas balik" })).toBeVisible()
})

test("the bookshelf opens the shelf, and Atur sorts the books with no genre", async ({
  page,
}) => {
  await memberWithBook(page)
  const scene = await openLobby(page)
  await place(scene, "Rak buku").press("Enter")
  await expect(page).toHaveURL(/\/shelf$/)
  await expect(
    page.getByText("1 buku belum diberi genre").first()
  ).toBeVisible()
  await page.getByRole("button", { name: "Atur", exact: true }).click()

  const dialog = page.getByRole("dialog", { name: "Susun buku" })
  await dialog
    .getByLabel(`Genre untuk ${SHERLOCK.title}`)
    .selectOption("fiksi_sastra")
  await expect(dialog.getByText("Dipindahkan ke Fiksi & Sastra.")).toBeVisible()
  await expect(
    dialog.getByText("Kotak buku baru kosong. Semua buku sudah punya rak.")
  ).toBeVisible()
})

test("old addresses lead to their new places", async ({ page }) => {
  await newMember(page)
  await page.goto("/shop")
  await expect(page).toHaveURL(/\/lobby$/)
  await page.goto("/highlights")
  await expect(page).toHaveURL(/\/vocabulary\?tab=sorotan$/)
  await page.goto("/recap?periode=2026-11")
  await expect(page).toHaveURL(/\/habits\?tab=kilas-balik&periode=2026-11$/)
})

test("on desktop the search opens a book's details beside the scene", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "the panels are for desktop")
  const bookId = await memberWithBook(page)
  await openLobby(page)
  await page.getByLabel("Cari di rakmu").fill("sherlock")
  await page
    .getByRole("list", { name: "Hasil pencarian" })
    .getByRole("button", { name: new RegExp(SHERLOCK.title) })
    .click()
  const detail = page.getByRole("region", { name: SHERLOCK.title })
  await detail.getByRole("link", { name: "Mulai membaca" }).click()
  await expect(page).toHaveURL(new RegExp(`/read/${bookId}$`))
})

test("on phones the sheet continues the last book and the tab bar leads to the shelf", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "the sheet and the tab bar are for phones")
  const bookId = await memberWithBook(page)
  await markOpened(bookId)
  await openLobby(page)

  const sheet = page.getByRole("region", { name: "Lanjutkan membaca" })
  await expect(sheet).toContainText(SHERLOCK.title)
  await sheet.getByRole("link", { name: "Mulai membaca" }).click()
  await expect(page).toHaveURL(new RegExp(`/read/${bookId}$`))

  await openLobby(page)
  await page
    .getByRole("navigation", { name: "Navigasi utama" })
    .getByRole("link", { name: "Rak Saya" })
    .click()
  await expect(page).toHaveURL(/\/shelf$/)
})

test("focusing a place shows its name card with its state; Buka opens its page", async ({
  page,
}) => {
  await memberWithBook(page)
  const scene = await openLobby(page)
  const card = page.locator(".lobby-card")
  await expect(card).toHaveCount(0)
  const shelf = place(scene, "Rak buku")
  await shelf.focus()
  await expect(card).toContainText("Rak buku")
  // The card is named by its place.
  await expect(page.getByRole("group", { name: "Rak buku" })).toBeVisible()
  await expect(card).toContainText("1 buku · 1 belum diberi genre")
  await expect(shelf).toHaveAccessibleDescription(
    "1 buku · 1 belum diberi genre"
  )
  await card.getByRole("button", { name: "Buka" }).click()
  await expect(page).toHaveURL(/\/shelf$/)
})

test("Enter on a focused place opens its page at once, with no second step", async ({
  page,
}) => {
  await newMember(page)
  const scene = await openLobby(page)
  await place(scene, "Peta bintang").press("Enter")
  await expect(page).toHaveURL(/\/habits$/)
})

// Without WebGL the scene is at "diam" quality: Anda does not walk or perform
// there (spec 3F §4A.1), so a hotspot acts at once. The walk and the activity
// that follows it are covered by the unit tests only; SwiftShader also ends at
// "diam", so E2E cannot reach a moving quality.
test.describe("a hotspot at still quality", () => {
  const starMap = (scene: Locator) => place(scene, "Peta bintang")

  test("a click and a double click on Peta bintang each open Kebiasaan", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "a phone taps once for the name card first")
    await newMember(page)
    const scene = await openLobby(page)
    await expect(scene).toHaveAttribute("data-quality", "diam")
    await starMap(scene).click()
    await expect(page).toHaveURL(/\/habits$/)

    const again = await openLobby(page)
    await expect(again).toHaveAttribute("data-quality", "diam")
    await starMap(again).dblclick()
    await expect(page).toHaveURL(/\/habits$/)
  })

  test("on a phone a tap on a place shows its card, and a second tap opens it", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a mouse opens at once")
    await newMember(page)
    const scene = await openLobby(page)
    const card = page.locator(".lobby-card")
    await starMap(scene).click()
    await expect(card).toContainText("Peta bintang")
    await expect(card).toContainText("Kebiasaan dan kilas balik bacaanmu")
    await expect(page).toHaveURL(/\/lobby$/)
    await starMap(scene).click()
    await expect(page).toHaveURL(/\/habits$/)
  })

  test("on a phone a tap on empty space closes the card", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "a mouse has no card")
    await newMember(page)
    const scene = await openLobby(page)
    const card = page.locator(".lobby-card")
    await starMap(scene).click()
    await expect(card).toBeVisible()
    const box = (await scene.boundingBox())!
    await page.mouse.click(box.x + 4, box.y + 4)
    await expect(card).toHaveCount(0)
  })

  test("Anda has no controls at still quality: no joystick, and a held key draws no card", async ({
    page,
    isMobile,
  }) => {
    await newMember(page)
    const scene = await openLobby(page)
    await expect(scene).toHaveAttribute("data-quality", "diam")
    if (isMobile) {
      await expect(page.locator(".lobby-joystick")).toHaveCount(0)
      return
    }
    const before = await page.evaluate(() =>
      sessionStorage.getItem("glosa:lobby-anda")
    )
    await page.mouse.move(2, 2)
    await page.keyboard.down("d")
    await page.waitForTimeout(600)
    await page.keyboard.up("d")
    await expect(page.locator(".lobby-card")).toHaveCount(0)
    expect(
      await page.evaluate(() => sessionStorage.getItem("glosa:lobby-anda"))
    ).toBe(before)
  })
})
