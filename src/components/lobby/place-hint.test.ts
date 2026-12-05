import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { DRIVE_HINT_KEY, PLACE_HINT_KEY } from "@/lib/local/keys"
import {
  readPlaceHintSeen,
  rememberPlaceHint,
  useDriveHint,
} from "./place-hint"

describe("place hint memory", () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("is unseen until remembered, then seen", () => {
    expect(readPlaceHintSeen()).toBe(false)
    rememberPlaceHint()
    expect(localStorage.getItem(PLACE_HINT_KEY)).toBe("1")
    expect(readPlaceHintSeen()).toBe(true)
  })

  it("shows again where storage fails, and never throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    expect(readPlaceHintSeen()).toBe(false)
    expect(() => rememberPlaceHint()).not.toThrow()
  })
})

describe("useDriveHint (spec 3H tambahan §3.2)", () => {
  afterEach(() => localStorage.clear())
  const on = { fine: true, placeHintDone: true, live: true, popup: false }

  it("shows on a mouse device once the place hint is done, in the live room", () => {
    const { result } = renderHook(() => useDriveHint(on))
    expect(result.current.shown).toBe(true)
  })

  it.each([
    ["a phone", { fine: false }],
    ["the place hint not done", { placeHintDone: false }],
    ["no live room", { live: false }],
    ["a popup", { popup: true }],
  ])("stays away with %s", (_name, change) => {
    const { result } = renderHook(() => useDriveHint({ ...on, ...change }))
    expect(result.current.shown).toBe(false)
  })

  it("remembers it was seen when it ends, and does not show again", () => {
    const first = renderHook(() => useDriveHint(on))
    act(() => first.result.current.end())
    expect(localStorage.getItem(DRIVE_HINT_KEY)).toBe("1")
    expect(first.result.current.shown).toBe(false)
    first.unmount()
    const again = renderHook(() => useDriveHint(on))
    expect(again.result.current.shown).toBe(false)
  })
})
