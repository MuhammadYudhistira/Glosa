import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { LandingPage } from "./LandingPage"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

describe("LandingPage", () => {
  it("leads to sign-up and sign-in", () => {
    render(<LandingPage />)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Baca buku aslinya, pahami setiap katanya."
    )
    for (const link of screen.getAllByRole("link", {
      name: "Buat ruang baca",
    })) {
      expect(link).toHaveAttribute("href", "/register")
    }
    expect(screen.getByRole("link", { name: "Daftar" })).toHaveAttribute(
      "href",
      "/register"
    )
    expect(screen.getAllByRole("link", { name: "Masuk" })).toHaveLength(1)
    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute(
      "href",
      "/login"
    )
  })

  it("links the legal pages and the sources of free books", () => {
    render(<LandingPage />)
    expect(screen.getByRole("link", { name: "Privasi" })).toHaveAttribute(
      "href",
      "/privacy"
    )
    expect(screen.getByRole("link", { name: "Ketentuan" })).toHaveAttribute(
      "href",
      "/terms"
    )
    expect(
      screen.getByRole("link", { name: "Standard Ebooks" })
    ).toHaveAttribute("href", "https://standardebooks.org/")
    expect(
      screen.getByRole("link", { name: "Project Gutenberg" })
    ).toHaveAttribute("href", "https://www.gutenberg.org/")
    expect(screen.getByText(/tidak berafiliasi/)).toBeInTheDocument()
  })

  it("never calls Glosa free", () => {
    const { container } = render(<LandingPage />)
    const text = container.textContent
    // "gratis" may only appear in the paragraph about free books.
    const free = [...text.matchAll(/gratis/gi)]
    expect(free.length).toBeLessThanOrEqual(1)
    expect(screen.getByTestId("landing-get-epub")).toHaveTextContent(/gratis/i)
  })
})
