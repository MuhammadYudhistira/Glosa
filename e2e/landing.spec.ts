import { expect, test } from "@playwright/test"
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
