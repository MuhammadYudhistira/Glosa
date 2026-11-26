import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { WordCredit } from "./WordCredit"

describe("WordCredit", () => {
  it("names the sources in a fixed order", () => {
    render(<WordCredit sources={["ai", "wiktionary"]} page="fortune" />)
    const credit = screen.getByText(/Dibuat AI/).closest("p")
    expect(credit).toHaveTextContent("Wiktionary · CC BY-SA · Dibuat AI")
    expect(
      screen.getByRole("link", { name: "Wiktionary · CC BY-SA" })
    ).toHaveAttribute("href", "https://en.wiktionary.org/wiki/fortune")
  })

  it("shows nothing without a source", () => {
    const { container } = render(<WordCredit sources={[]} page="x" />)
    expect(container).toBeEmptyDOMElement()
  })
})
