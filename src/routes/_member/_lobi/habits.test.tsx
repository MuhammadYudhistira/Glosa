import { screen } from "@testing-library/react"
import type * as Router from "@tanstack/react-router"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import { renderWithRouter } from "@/test/router"

const page = vi.hoisted((): { search: Record<string, unknown> } => ({
  search: {},
}))
const recapCalls = vi.hoisted(() => ({
  range: [] as Array<unknown>,
  online: [] as Array<boolean>,
}))

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const original = await importOriginal<typeof Router>()
  const routeApi = () => ({
    useLoaderData: () => ({ books: [], offline: false }),
    useSearch: () => page.search,
  })
  return {
    ...original,
    getRouteApi: routeApi,
    createFileRoute: () => (options: Record<string, unknown>) => ({
      options,
      ...routeApi(),
    }),
  }
})
vi.mock("@/components/lobby/LobbyPopup", () => ({
  LobbyPopup: ({ children }: { children: ReactNode }) => (
    <main>{children}</main>
  ),
}))
vi.mock("@/components/lobby/HabitPanel", () => ({
  HabitPanel: () => <p>panel kebiasaan</p>,
}))
vi.mock("@/components/lobby/RecapPanel", () => ({
  RecapPanel: ({ period }: { period: { kind: string; label?: string } }) => (
    <p>panel kilas balik {JSON.stringify(period)}</p>
  ),
}))
vi.mock("@/lib/habit/habit-client", () => ({
  refreshHabit: vi.fn(),
  saveGoals: vi.fn(),
  useReadingHabit: () => ({ today: "2026-12-02", days: [] }),
}))
vi.mock("@/lib/recap/recap-client", () => ({
  useRecap: (range: unknown, enabled: boolean) => {
    recapCalls.range.push(range)
    recapCalls.online.push(enabled)
    return { state: { status: "loading" }, retry: vi.fn() }
  },
}))
vi.mock("@/lib/use-online", () => ({ useOnline: () => true }))

const { Route: habitsRoute } = await import("./habits")
const { Route: recapRoute } = await import("./recap")

type RouteStub = {
  options: {
    component: () => ReactNode
    validateSearch: (search: Record<string, unknown>) => unknown
    beforeLoad: (ctx: { search: unknown }) => void
  }
}
const habits = habitsRoute as unknown as RouteStub
const recap = recapRoute as unknown as RouteStub

function renderPage(search: Record<string, unknown>) {
  page.search = habits.options.validateSearch(search) as Record<string, unknown>
  const Page = habits.options.component
  return renderWithRouter(<Page />, "/habits")
}

describe("Kebiasaan tabs", () => {
  it("opens on Kebiasaan: its link is current and the habit panel shows", async () => {
    renderPage({})
    expect(await screen.findByText("panel kebiasaan")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Kebiasaan" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(
      screen.getByRole("link", { name: "Kilas balik" })
    ).not.toHaveAttribute("aria-current")
    expect(screen.queryByText(/panel kilas balik/)).not.toBeInTheDocument()
  })

  it("shows the recap for the chosen month on the Kilas balik tab", async () => {
    renderPage({ tab: "kilas-balik", periode: "2026-11" })
    expect(await screen.findByText(/panel kilas balik/)).toHaveTextContent(
      '"year":2026,"month":11'
    )
    expect(screen.getByRole("link", { name: "Kilas balik" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.queryByText("panel kebiasaan")).not.toBeInTheDocument()
  })

  it("fetches the recap only while its tab is open", () => {
    recapCalls.online.length = 0
    renderPage({})
    expect(recapCalls.online).toEqual([])
  })

  it("keeps only known values in the search", () => {
    expect(habits.options.validateSearch({ tab: "lain", periode: 5 })).toEqual({
      tab: undefined,
      periode: undefined,
    })
    expect(
      habits.options.validateSearch({ tab: "kilas-balik", periode: "2026-11" })
    ).toEqual({ tab: "kilas-balik", periode: "2026-11" })
  })
})

describe("/recap", () => {
  it("redirects to Kebiasaan's Kilas balik tab and keeps the period", () => {
    let thrown: unknown
    try {
      recap.options.beforeLoad({ search: { periode: "2026-11" } })
    } catch (error) {
      thrown = error
    }
    expect(thrown).toMatchObject({
      options: {
        to: "/habits",
        search: { tab: "kilas-balik", periode: "2026-11" },
        replace: true,
      },
    })
  })
})
