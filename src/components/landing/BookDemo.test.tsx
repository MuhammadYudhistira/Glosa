import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { BookDemo } from "./BookDemo"
import { DEMO_GLOSSES } from "./landing-demo"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

describe("BookDemo", () => {
  it("opens on the first word with its meaning", () => {
    render(<BookDemo />)
    expect(
      screen.getByRole("button", { name: "acknowledged" })
    ).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("status")).toHaveTextContent(
      DEMO_GLOSSES.acknowledged.senses[0]
    )
  })

  it("shows one word at a time and closes it on a second tap", () => {
    render(<BookDemo />)
    const fortune = screen.getByRole("button", { name: "fortune" })
    fireEvent.click(fortune)
    expect(fortune).toHaveAttribute("aria-expanded", "true")
    expect(
      screen.getByRole("button", { name: "acknowledged" })
    ).toHaveAttribute("aria-expanded", "false")
    expect(screen.getByRole("status")).toHaveTextContent(
      DEMO_GLOSSES.fortune.senses[0]
    )
    fireEvent.click(fortune)
    expect(fortune).toHaveAttribute("aria-expanded", "false")
    expect(
      screen.queryByRole("link", { name: /Simpan ke kosakata/ })
    ).toBeNull()
  })

  it("sends saving to sign-up and credits the source", () => {
    render(<BookDemo />)
    expect(
      screen.getByRole("link", { name: /Simpan ke kosakata/ })
    ).toHaveAttribute("href", "/register")
    expect(
      screen.getByText(/Wiktionary · CC BY-SA|WordNet Bahasa|Dibuat AI/)
    ).toBeInTheDocument()
  })
})
