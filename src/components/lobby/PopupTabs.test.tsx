import { render, screen } from "@testing-library/react"
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router"
import { describe, expect, it } from "vitest"
import { PopupTabs } from "./PopupTabs"

function renderTabs(current: "kata" | "sorotan") {
  const rootRoute = createRootRoute({
    component: () => (
      <PopupTabs
        label="Kosakata"
        tabs={[
          {
            key: "kata",
            label: "Kata",
            current: current === "kata",
            link: { to: "/" },
          },
          {
            key: "sorotan",
            label: "Sorotan",
            current: current === "sorotan",
            link: { to: "/", search: { tab: "sorotan" } },
          },
        ]}
      />
    ),
  })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  })
  return render(<RouterProvider router={router} />)
}

describe("PopupTabs", () => {
  it("names the group and marks only the current tab", async () => {
    renderTabs("sorotan")
    const nav = await screen.findByRole("navigation", { name: "Kosakata" })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Sorotan" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByRole("link", { name: "Kata" })).not.toHaveAttribute(
      "aria-current"
    )
  })
})
