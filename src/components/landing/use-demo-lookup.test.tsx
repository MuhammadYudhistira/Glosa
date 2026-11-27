import { act, renderHook, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { demoLookupOnce, useDemoLookup } from "./use-demo-lookup"

const load = vi.fn()
vi.mock("./demo-glosses-loader", () => ({ loadGlosses: () => load() }))

const answer = { word: "fortune", entries: [], phrases: [], version: null }

describe("useDemoLookup", () => {
  beforeEach(() => load.mockReset())

  it("answers from the demo's dictionary", async () => {
    load.mockResolvedValue({ "fortune must be": answer })
    const { result } = renderHook(() =>
      useDemoLookup("fortune", ["must", "be"])
    )
    expect(result.current.state.kind).toBe("loading")
    await waitFor(() =>
      expect(result.current.state).toEqual({ kind: "result", result: answer })
    )
  })

  it("says a word it does not know has no meaning yet", async () => {
    load.mockResolvedValue({})
    const { result } = renderHook(() => useDemoLookup("zzz", []))
    await waitFor(() =>
      expect(result.current.state).toEqual({
        kind: "result",
        result: { word: "zzz", entries: [], phrases: [], version: null },
      })
    )
  })

  it("fails when the dictionary does not load, and tries again", async () => {
    load
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ fortune: answer })
    const { result } = renderHook(() => useDemoLookup("fortune", []))
    await waitFor(() => expect(result.current.state.kind).toBe("failed"))
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.state.kind).toBe("result"))
  })

  it("finds a word whose key carries other words after it", async () => {
    load.mockResolvedValue({ "fortune must be": answer })
    const { result } = renderHook(() => useDemoLookup("fortune", []))
    await waitFor(() => expect(result.current.state.kind).toBe("result"))
    expect(result.current.state).toEqual({ kind: "result", result: answer })
  })
})

describe("demoLookupOnce", () => {
  beforeEach(() => load.mockReset())

  it("answers a bare word from a key that has words after it", async () => {
    load.mockResolvedValue({ "fortune must be": answer })
    expect(await demoLookupOnce("fortune")).toEqual({
      kind: "result",
      result: answer,
    })
  })
})
