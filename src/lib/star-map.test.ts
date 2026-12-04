import { describe, expect, it } from "vitest"
import type { HabitDay } from "@/lib/habit/types"
import { STAR_COUNT, monthOf, readingDaysOfMonth, starPoint } from "./star-map"

const day = (
  d: string,
  seconds: number,
  goalMinutes: number | null = 10
): HabitDay => ({ day: d, seconds, goalMinutes })

describe("readingDaysOfMonth (spec 3H §3.5)", () => {
  it("counts this month's days whose goal was met, up to today, as dates", () => {
    const days = [
      day("2026-11-30", 900), // last month
      day("2026-12-01", 600), // met (10 min)
      day("2026-12-03", 120), // not met
      day("2026-12-04", 600),
      day("2026-12-04", 600), // the same day twice counts once
      day("2026-12-09", 900), // after today
    ]
    expect(readingDaysOfMonth(days, "2026-12-04")).toEqual([1, 4])
  })
  it("is empty on the first day of a month without reading", () => {
    expect(readingDaysOfMonth([day("2026-11-30", 900)], "2026-12-01")).toEqual(
      []
    )
  })
  it("knows the month of a day", () => {
    expect(monthOf("2026-12-04")).toBe("2026-12")
  })
})

describe("starPoint: one fixed place per date", () => {
  const points = Array.from({ length: STAR_COUNT }, (_, i) => starPoint(i + 1))
  it("puts every star inside the map", () => {
    for (const [x, y] of points)
      expect(Math.hypot(x, y)).toBeLessThanOrEqual(0.9)
  })
  it("keeps stars apart", () => {
    let min = Infinity
    for (let i = 0; i < points.length; i++)
      for (let j = i + 1; j < points.length; j++)
        min = Math.min(
          min,
          Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1])
        )
    expect(min).toBeGreaterThan(0.1)
  })
  it("is the same every call", () => {
    expect(starPoint(17)).toEqual(starPoint(17))
  })
})
