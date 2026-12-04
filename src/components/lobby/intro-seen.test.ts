import { beforeEach, expect, it } from "vitest"
import { INTRO_SEEN_KEY } from "@/lib/local/keys"
import { readIntroSeen, rememberIntroSeen } from "./intro-seen"

beforeEach(() => localStorage.clear())

it("is unseen until remembered, then seen on this device", () => {
  expect(readIntroSeen()).toBe(false)
  rememberIntroSeen()
  expect(readIntroSeen()).toBe(true)
  expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe("1")
})
