import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { WordHit } from "@/lib/words/word-at"
import type { LookupResult } from "@/lib/words/types"
import { ReaderDemo } from "./ReaderDemo"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

const acknowledgedResult: LookupResult = {
  word: "acknowledged",
  entries: [
    {
      headword: "acknowledge",
      pos: "verb",
      meanings: ["mengakui, membenarkan"],
    },
  ],
  phrases: [],
  version: null,
}

vi.mock("./demo-glosses-loader", () => ({
  loadGlosses: () =>
    Promise.resolve({ "acknowledged that a": acknowledgedResult }),
}))

/** A hit test that finds `word` in the first paragraph, as the browser's caret would. */
function fakeHit(word: string, next: Array<string>) {
  return (doc: Document): WordHit | null => {
    const paragraph = doc.querySelector("p[data-paragraph='0']")
    if (!paragraph) return null
    const walker = doc.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node as Text
      const at = text.data.indexOf(word)
      if (at < 0) continue
      const range = doc.createRange()
      range.setStart(text, at)
      range.setEnd(text, at + word.length)
      return {
        word,
        range,
        sentence: paragraph.textContent,
        next,
      }
    }
    return null
  }
}

describe("ReaderDemo", () => {
  it("opens a word's meaning, saves it and invites to sign up", async () => {
    render(
      <ReaderDemo
        hitTest={fakeHit("acknowledged", ["that", "a"])}
        openFirst={false}
      />
    )
    fireEvent.click(
      screen
        .getByRole("region", { name: "Contoh halaman baca" })
        .querySelector(".landing-reader-page")!,
      { clientX: 200, clientY: 100 }
    )
    expect(await screen.findByText("mengakui, membenarkan")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(screen.getByRole("button", { name: "Tersimpan" })).toHaveAttribute(
      "aria-pressed",
      "true"
    )
    expect(screen.getByText(/1 kata tersimpan/)).toBeInTheDocument()
    expect(
      screen.getByRole("link", {
        name: "Buat ruang baca",
        // The open meaning is a modal sheet: the page behind it is hidden from readers.
        hidden: true,
      })
    ).toHaveAttribute("href", "/register")
  })

  it("shows the toolbar and the footer of the reader", () => {
    render(<ReaderDemo hitTest={() => null} openFirst={false} />)
    expect(
      screen.getByRole("heading", { level: 2, name: "Pride and Prejudice" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Daftar isi dan anotasi" })
    ).toBeDisabled()
    expect(screen.getByLabelText("Bab saat ini")).toHaveTextContent("Bab 1")
  })

  it("turns the page with the arrow keys", () => {
    render(
      <ReaderDemo hitTest={() => null} openFirst={false} pagesForTest={3} />
    )
    const page = screen.getByRole("region", { name: "Contoh halaman baca" })
    const before = screen.getByLabelText("Sisa waktu").textContent
    fireEvent.keyDown(page, { key: "ArrowRight" })
    expect(screen.getByLabelText("Sisa waktu").textContent).not.toBe(before)
  })

  it("does not turn the page when a word is tapped", () => {
    render(
      <ReaderDemo
        hitTest={fakeHit("acknowledged", ["that", "a"])}
        openFirst={false}
        pagesForTest={3}
      />
    )
    const before = screen.getByLabelText("Sisa waktu").textContent
    fireEvent.click(
      screen
        .getByRole("region", { name: "Contoh halaman baca" })
        .querySelector(".landing-reader-page")!,
      { clientX: 5, clientY: 100 }
    )
    expect(screen.getByLabelText("Sisa waktu").textContent).toBe(before)
  })

  it("turns the page with a tap on the edge where there is no word", () => {
    render(
      <ReaderDemo hitTest={() => null} openFirst={false} pagesForTest={3} />
    )
    const region = screen.getByRole("region", { name: "Contoh halaman baca" })
    region.getBoundingClientRect = () =>
      ({ left: 0, width: 1000 }) as unknown as DOMRect
    const before = screen.getByLabelText("Sisa waktu").textContent
    fireEvent.click(region, { clientX: 950, clientY: 100 })
    expect(screen.getByLabelText("Sisa waktu").textContent).not.toBe(before)
  })

  it("underlines the saved word in the page and removes it again", async () => {
    render(
      <ReaderDemo
        hitTest={fakeHit("acknowledged", ["that", "a"])}
        openFirst={false}
      />
    )
    const region = screen.getByRole("region", { name: "Contoh halaman baca" })
    fireEvent.click(region.querySelector(".landing-reader-page")!)
    await screen.findByText("mengakui, membenarkan")
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(region.querySelector(".landing-mark-saved")).not.toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Tersimpan" }))
    expect(region.querySelector(".landing-mark-saved")).toBeNull()
  })
})
