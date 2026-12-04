import { fireEvent, screen } from "@testing-library/react"
import type * as Router from "@tanstack/react-router"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import { sherlock } from "@/components/shelf/fixtures"
import { renderWithRouter } from "@/test/router"

const page = vi.hoisted(() => ({ books: [] as Array<unknown> }))

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const original = await importOriginal<typeof Router>()
  const routeApi = () => ({
    useLoaderData: () => ({
      books: page.books,
      usage: { used: 0, limit: 100 },
      collections: [],
      offline: false,
    }),
    useSearch: () => ({}),
    useNavigate: () => vi.fn(),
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
vi.mock("@tanstack/react-start", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useServerFn: (fn: unknown) => fn,
}))
vi.mock("@/server/books", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  updateBookGenreFn: vi.fn(),
}))
vi.mock("@/components/shelf/UploadPanel", () => ({ UploadPanel: () => null }))
vi.mock("@/components/lobby/LobbyPopup", () => ({
  LobbyPopup: ({ children }: { children: ReactNode }) => (
    <main>{children}</main>
  ),
}))
vi.mock("@/components/shelf/useLocalShelf", () => ({
  shelfPercentage: () => 0,
  useLocalShelf: () => ({ saved: new Set(), percentages: new Map() }),
}))
vi.mock("@/lib/use-online", () => ({ useOnline: () => true }))

const { Route } = await import("./shelf")

function renderPage(books: Array<unknown>) {
  page.books = books
  const Page = (Route as unknown as { options: { component: () => ReactNode } })
    .options.component
  return renderWithRouter(<Page />, "/shelf")
}
const book = (id: string, genre: string | null) => ({
  ...sherlock,
  id,
  title: `Buku ${id}`,
  genre,
  genreSource: genre ? "user" : null,
})

describe("Rak Saya: books without a genre", () => {
  it("offers Atur on the line and opens Susun buku", async () => {
    renderPage([book("a", null), book("b", null), book("c", "sejarah_budaya")])
    const line = await screen.findByText("2 buku belum diberi genre")
    fireEvent.click(screen.getByRole("button", { name: "Atur" }))
    expect(line).toBeInTheDocument()
    expect(
      await screen.findByRole("dialog", { name: "Susun buku" })
    ).toBeInTheDocument()
  })

  it("leaves the line out when every book has a genre", async () => {
    renderPage([book("c", "sejarah_budaya")])
    await screen.findByRole("main")
    expect(screen.queryByText(/belum diberi genre/)).toBeNull()
    expect(screen.queryByRole("button", { name: "Atur" })).toBeNull()
  })
})
