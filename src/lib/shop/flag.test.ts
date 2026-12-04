import { expect, it } from "vitest"
import { SHOP_ENABLED } from "./flag"

it("keeps the decor shop hidden until its new design (spec 3H §4.4)", () => {
  expect(SHOP_ENABLED).toBe(false)
})
