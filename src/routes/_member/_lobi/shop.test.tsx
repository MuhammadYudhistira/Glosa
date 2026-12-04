import type * as Router from "@tanstack/react-router"
import { describe, expect, it, vi } from "vitest"

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const original = await importOriginal<typeof Router>()
  const routeApi = () => ({ useLoaderData: () => ({ offline: false }) })
  return {
    ...original,
    getRouteApi: routeApi,
    createFileRoute: () => (options: Record<string, unknown>) => ({
      options,
      ...routeApi(),
    }),
  }
})
vi.mock("@/components/lobby/ShopPanel", () => ({ ShopPanel: () => null }))
vi.mock("@/lib/shop/shop-client", () => ({
  buyItem: vi.fn(),
  placeItem: vi.fn(),
  previewItem: vi.fn(),
  refreshShop: vi.fn(),
  useShop: () => ({ state: null }),
}))

const { Route } = await import("./shop")

describe("Toko dekorasi route", () => {
  it("redirects to the lobby while the shop is hidden", () => {
    const beforeLoad = (
      Route as unknown as { options: { beforeLoad: () => void } }
    ).options.beforeLoad
    let thrown: unknown
    try {
      beforeLoad()
    } catch (error) {
      thrown = error
    }
    expect(thrown).toMatchObject({ options: { to: "/lobby", replace: true } })
  })
})
