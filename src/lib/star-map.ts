import type { HabitDay } from "@/lib/habit/types"
import { goalSeconds } from "@/lib/reading-habit"

/** "YYYY-MM" of a day "YYYY-MM-DD". */
export const monthOf = (day: string): string => day.slice(0, 7)

/**
 * This month's reading days up to today, as dates (1..31), ascending: the
 * stars on the map (spec 3H §3.5). A reading day is a day whose goal was met
 * (spec 3B §3.2), as for the fire and the streak.
 */
export function readingDaysOfMonth(
  days: ReadonlyArray<HabitDay>,
  today: string
): Array<number> {
  const month = monthOf(today)
  const dates = new Set<number>()
  for (const d of days) {
    if (monthOf(d.day) !== month || d.day > today) continue
    if (d.seconds >= goalSeconds(d.goalMinutes))
      dates.add(Number(d.day.slice(8, 10)))
  }
  return [...dates].sort((a, b) => a - b)
}

export const STAR_COUNT = 31
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/**
 * Where the star of date `n` (1..31) sits on the map, in a unit disc (x right,
 * y up): a sunflower spread, the same every month, so each month's reading
 * days draw their own constellation.
 */
export function starPoint(n: number): readonly [number, number] {
  const r = 0.86 * Math.sqrt((n - 0.5) / STAR_COUNT)
  const a = n * GOLDEN_ANGLE
  return [r * Math.cos(a), r * Math.sin(a)]
}
