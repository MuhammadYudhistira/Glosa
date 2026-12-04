import { screen } from "@testing-library/react"
import type * as Router from "@tanstack/react-router"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import { renderWithRouter } from "@/test/router"

const page = vi.hoisted((): { search: Record<string, unknown> } => ({
  search: {},
}))

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const original = await importOriginal<typeof Router>()
  const routeApi = () => ({
    useLoaderData: () => ({ books: [], offline: false }),
    useRouteContext: () => ({ user: { id: "u1" } }),
    useSearch: () => page.search,
  })
  return {
    ...original,
    getRouteApi: routeApi,
    createFileRoute: () => (options: Record<string, unknown>) => ({
      options,
      ...routeApi(),
      useLoaderData: () => ({ words: [], offline: false }),
    }),
  }
})
vi.mock("@/components/lobby/LobbyPopup", () => ({
  LobbyPopup: ({ children }: { children: ReactNode }) => (
    <main>{children}</main>
  ),
}))
vi.mock("@/components/lobby/HighlightsPanel", () => ({
  HighlightsPanel: () => <p>panel sorotan</p>,
}))
vi.mock("@/components/vocabulary/VocabularyList", () => ({
  VocabularyList: () => <p>daftar kata</p>,
}))
vi.mock("@/components/vocabulary/VocabularyNotice", () => ({
  VocabularyNotice: () => null,
}))
vi.mock("@/components/vocabulary/BookLookups", () => ({
  BookLookups: () => null,
}))
vi.mock("@/lib/annotations/highlights-client", () => ({
  useHighlights: () => ({
    state: { status: "ready", highlights: [] },
    retry: vi.fn(),
  }),
}))
vi.mock("@/lib/use-online", () => ({ useOnline: () => true }))
vi.mock("@/lib/vocabulary-loader", () => ({ loadVocabulary: vi.fn() }))
vi.mock("@/lib/vocab/vocab-client", () => ({
  dropWordMeetings: vi.fn(),
  useMeetingsTotal: () => 0,
  useWordMeetings: () => ({}),
}))
vi.mock("@/lib/vocab/vocab-seen", () => ({ rememberVocabSeen: vi.fn() }))
vi.mock("@/lib/local/device", () => ({
  claimLocalData: () => Promise.resolve(),
}))
vi.mock("@/lib/local/saved-words", () => ({
  replaceLocalWords: () => Promise.resolve(),
}))
vi.mock("@/lib/words/word-sync-client", () => ({
  refreshSavedForms: () => Promise.resolve(),
  useLocalWords: (words: Array<unknown>) => words,
  useSavedForms: () => ({}),
  wordSync: () => ({ notify: vi.fn() }),
}))

const { Route: vocabularyRoute } = await import("./vocabulary")
const { Route: highlightsRoute } = await import("./highlights")

type RouteStub = {
  options: {
    component: () => ReactNode
    validateSearch: (search: Record<string, unknown>) => unknown
    beforeLoad: (ctx: { search: unknown }) => void
  }
}
const vocabulary = vocabularyRoute as unknown as RouteStub
const highlights = highlightsRoute as unknown as RouteStub

function renderPage(search: Record<string, unknown>) {
  page.search = vocabulary.options.validateSearch(search) as Record<
    string,
    unknown
  >
  const Page = vocabulary.options.component
  return renderWithRouter(<Page />, "/vocabulary")
}

describe("Kosakata tabs", () => {
  it("opens on Kata: its link is current and the word list shows", async () => {
    renderPage({})
    expect(await screen.findByText("daftar kata")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Kata" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByRole("link", { name: "Sorotan" })).not.toHaveAttribute(
      "aria-current"
    )
    expect(screen.queryByText("panel sorotan")).not.toBeInTheDocument()
  })

  it("shows the highlights panel on the Sorotan tab", async () => {
    renderPage({ tab: "sorotan" })
    expect(await screen.findByText("panel sorotan")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Sorotan" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.queryByText("daftar kata")).not.toBeInTheDocument()
  })

  it("keeps only known values in the search", () => {
    expect(
      vocabulary.options.validateSearch({
        tab: "lain",
        warna: "ungu",
        buku: "b1",
      })
    ).toEqual({ buku: "b1", tab: undefined, warna: undefined })
  })
})

describe("/highlights", () => {
  it("redirects to Kosakata's Sorotan tab and keeps the filter", () => {
    let thrown: unknown
    try {
      highlights.options.beforeLoad({ search: { buku: "b1", warna: "pink" } })
    } catch (error) {
      thrown = error
    }
    expect(thrown).toMatchObject({
      options: {
        to: "/vocabulary",
        search: { tab: "sorotan", buku: "b1", warna: "pink" },
        replace: true,
      },
    })
  })
})
