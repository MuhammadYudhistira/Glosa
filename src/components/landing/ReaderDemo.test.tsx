import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { WordHit } from "@/lib/words/word-at"
import type { LookupResult } from "@/lib/words/types"
import { loadGlosses } from "./demo-glosses-loader"
import { isDrag } from "./DemoPage"
import { Nudge, ReaderDemo } from "./ReaderDemo"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

vi.mock("@/components/reader/QuoteCardDialog", () => ({
  QuoteCardDialog: ({ quote }: { quote: string }) => (
    <p role="dialog" aria-label="Kartu">
      {quote}
    </p>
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
  loadGlosses: vi.fn(() =>
    Promise.resolve({ "acknowledged that a": acknowledgedResult })
  ),
}))

/** A whole tap, as a browser sends it: press, release, click. */
function tapOn(element: Element, at = { clientX: 200, clientY: 100 }) {
  fireEvent.pointerDown(element, at)
  fireEvent.pointerUp(element, at)
  fireEvent.click(element, at)
}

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

  it("does not open a word at the end of a drag", () => {
    render(
      <ReaderDemo
        hitTest={fakeHit("acknowledged", ["that", "a"])}
        openFirst={false}
      />
    )
    const page = screen
      .getByRole("region", { name: "Contoh halaman baca" })
      .querySelector(".landing-reader-page")!
    fireEvent.pointerDown(page, { clientX: 100, clientY: 100 })
    fireEvent.pointerUp(page, { clientX: 180, clientY: 100 })
    fireEvent.click(page, { clientX: 180, clientY: 100 })
    expect(screen.queryByRole("dialog")).toBeNull()
    // The next press is a tap again.
    tapOn(page)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("closes the open word when a mouse presses the page", async () => {
    render(
      <ReaderDemo
        hitTest={fakeHit("acknowledged", ["that", "a"])}
        openFirst={false}
      />
    )
    const region = screen.getByRole("region", { name: "Contoh halaman baca" })
    tapOn(region.querySelector(".landing-reader-page")!)
    await screen.findByText("mengakui, membenarkan")
    expect(region.querySelector(".landing-mark-active")).not.toBeNull()
    fireEvent.pointerDown(region, { pointerType: "mouse" })
    expect(region.querySelector(".landing-mark-active")).toBeNull()
  })

  describe("the dictionary", () => {
    afterEach(() => vi.useRealTimers())

    it("is fetched soon after the page shows, without a tap", () => {
      vi.useFakeTimers()
      vi.mocked(loadGlosses).mockClear()
      render(<ReaderDemo hitTest={() => null} openFirst={false} />)
      expect(loadGlosses).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(3000))
      expect(loadGlosses).toHaveBeenCalled()
    })
  })

  describe("selections", () => {
    const QUOTE = "It is a truth"

    /** Selects the start of the first paragraph and lets the page notice it. */
    function select() {
      const page = screen.getByRole("region", { name: "Contoh halaman baca" })
      const text = page.querySelector("p[data-paragraph='0']")!.firstChild!
      const range = document.createRange()
      range.setStart(text, 0)
      range.setEnd(text, QUOTE.length)
      const selection = window.getSelection()!
      selection.removeAllRanges()
      selection.addRange(range)
      fireEvent.pointerUp(page)
      return page
    }

    function highlight() {
      const page = select()
      fireEvent.click(screen.getByRole("button", { name: "Highlight" }))
      return page
    }

    function renderDemo() {
      return render(<ReaderDemo hitTest={() => null} openFirst={false} />)
    }

    it("highlights a selection, opens it by tap and deletes it", () => {
      renderDemo()
      const page = highlight()
      expect(page.querySelector("[data-highlight]")).toHaveTextContent(QUOTE)
      expect(screen.getByText(/1 sorotan/)).toBeInTheDocument()
      tapOn(page.querySelector("[data-highlight]")!)
      fireEvent.click(screen.getByRole("button", { name: "Hapus" }))
      expect(page.querySelector("[data-highlight]")).toBeNull()
    })

    it("changes the colour of a highlight", () => {
      renderDemo()
      const page = highlight()
      tapOn(page.querySelector("[data-highlight]")!)
      fireEvent.click(screen.getByRole("button", { name: "Hijau" }))
      expect(page.querySelector(".landing-mark-green")).not.toBeNull()
    })

    it("keeps a note on the highlight", () => {
      renderDemo()
      const page = select()
      fireEvent.click(screen.getByRole("button", { name: "Catatan" }))
      fireEvent.change(screen.getByRole("textbox", { name: "Isi catatan" }), {
        target: { value: "penting" },
      })
      fireEvent.click(screen.getByRole("button", { name: "Selesai" }))
      tapOn(page.querySelector("[data-highlight]")!)
      expect(screen.getByText("penting")).toBeInTheDocument()
    })

    it("says so when the text cannot be copied", async () => {
      const original = Object.getOwnPropertyDescriptor(navigator, "clipboard")
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("no")) },
      })
      try {
        renderDemo()
        select()
        fireEvent.click(screen.getByRole("button", { name: "Salin" }))
        expect(
          await screen.findByText("Tidak bisa menyalin")
        ).toBeInTheDocument()
      } finally {
        if (original) Object.defineProperty(navigator, "clipboard", original)
        else Reflect.deleteProperty(navigator, "clipboard")
      }
    })

    it("lets the quote card try again after its chunk failed to load", async () => {
      let attempts = 0
      const loadQuoteCard = () => {
        attempts += 1
        return attempts === 1
          ? Promise.reject(new Error("chunk"))
          : import("@/components/reader/QuoteCardDialog")
      }
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {})
      try {
        render(
          <ReaderDemo
            hitTest={() => null}
            openFirst={false}
            loadQuoteCard={loadQuoteCard}
          />
        )
        select()
        fireEvent.click(screen.getByRole("button", { name: "Bagikan" }))
        expect(
          await screen.findByText("Kartu kutipan tidak bisa dibuka")
        ).toBeInTheDocument()
        select()
        fireEvent.click(screen.getByRole("button", { name: "Bagikan" }))
        const card = await screen.findByRole("dialog", { name: "Kartu" })
        expect(within(card).getByText(QUOTE)).toBeInTheDocument()
        expect(attempts).toBe(2)
      } finally {
        consoleError.mockRestore()
      }
    })

    it("closes the selection menu when the landing scrolls", () => {
      renderDemo()
      select()
      expect(
        screen.getByRole("button", { name: "Highlight" })
      ).toBeInTheDocument()
      fireEvent.scroll(window)
      expect(screen.queryByRole("button", { name: "Highlight" })).toBeNull()
    })

    it("highlights whole words when the selection ends inside one", () => {
      renderDemo()
      const page = screen.getByRole("region", { name: "Contoh halaman baca" })
      const text = page.querySelector("p[data-paragraph='0']")!.firstChild!
      const range = document.createRange()
      range.setStart(text, 9) // "It is a t|ruth"
      range.setEnd(text, 11) // "tru|th"
      window.getSelection()!.removeAllRanges()
      window.getSelection()!.addRange(range)
      fireEvent.pointerUp(page)
      fireEvent.click(screen.getByRole("button", { name: "Highlight" }))
      expect(page.querySelector("[data-highlight]")).toHaveTextContent(
        /^truth$/
      )
    })

    it("opens the quote card of a selection", async () => {
      renderDemo()
      select()
      fireEvent.click(screen.getByRole("button", { name: "Bagikan" }))
      const card = await screen.findByRole("dialog", { name: "Kartu" })
      expect(within(card).getByText(QUOTE)).toBeInTheDocument()
    })

    it("changes the look from the settings", () => {
      renderDemo()
      fireEvent.click(screen.getByRole("button", { name: "Tampilan" }))
      fireEvent.click(screen.getByRole("radio", { name: "Gelap" }))
      expect(
        screen.getByRole("region", {
          name: "Contoh halaman baca",
          hidden: true,
        })
      ).toHaveAttribute("data-theme", "dark")
    })
  })
})

describe("isDrag", () => {
  it("lets a press move a little and still be a tap", () => {
    expect(isDrag({ x: 10, y: 10 }, 13, 12)).toBe(false)
    expect(isDrag({ x: 10, y: 10 }, 20, 10)).toBe(true)
    expect(isDrag(null, 20, 10)).toBe(false)
  })
})

describe("Nudge", () => {
  it("counts the saved words and the highlights together", () => {
    render(<Nudge words={2} highlights={1} />)
    expect(screen.getByText(/2 kata tersimpan · 1 sorotan/)).toBeInTheDocument()
  })
  it("says nothing before anything is kept", () => {
    const { container } = render(<Nudge words={0} highlights={0} />)
    expect(container).toBeEmptyDOMElement()
  })
})
