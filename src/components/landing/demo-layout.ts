import type { CSSProperties } from "react"
import type { HighlightColor } from "@/lib/annotations/types"
import {
  MARGIN_GAP,
  type ReaderSettings,
  THEME_COLORS,
} from "@/lib/reader-settings"
import type { ReaderLocation } from "@/components/reader/ReaderView"
import type { TimeLeft } from "@/components/reader/ReaderFooter"
import { DEMO_CHAPTER } from "./demo-text"

/** Something drawn over a span of a paragraph's text. */
export type Decoration =
  | {
      start: number
      end: number
      kind: "highlight"
      id: string
      color: HighlightColor
    }
  | { start: number; end: number; kind: "saved" }
  | { start: number; end: number; kind: "active" }

export type Segment = {
  start: number
  end: number
  text: string
  marks: Array<Decoration>
}

/** A paragraph cut at every decoration edge, each piece with the decorations over it. */
export function segmentsOf(
  text: string,
  decorations: ReadonlyArray<Decoration>
): Array<Segment> {
  const marks = decorations
    .map((d) => ({
      ...d,
      start: Math.max(0, d.start),
      end: Math.min(text.length, d.end),
    }))
    .filter((d) => d.end > d.start)
  const cuts = new Set([0, text.length])
  for (const d of marks) {
    cuts.add(d.start)
    cuts.add(d.end)
  }
  const points = [...cuts].sort((a, b) => a - b)
  const segments: Array<Segment> = []
  for (let i = 0; i < points.length - 1; i += 1) {
    const start = points[i]
    const end = points[i + 1]
    segments.push({
      start,
      end,
      text: text.slice(start, end),
      marks: marks.filter((d) => d.start <= start && d.end >= end),
    })
  }
  return segments
}

/** Pages of a column layout `scrollWidth` wide, each `pageWidth` plus `gap`. */
export function pageCountOf(
  scrollWidth: number,
  pageWidth: number,
  gap: number
): number {
  return Math.max(1, Math.ceil(scrollWidth / (pageWidth + gap)))
}

type Book = { chapterWords: number; bookWords: number }

/** The footer's location at the end of `page` (0-based) of `pages`, in chapter 1. */
export function demoLocation(
  page: number,
  pages: number,
  book: Book
): ReaderLocation {
  const fraction = (((page + 1) / pages) * book.chapterWords) / book.bookWords
  return {
    fraction,
    cfi: `demo-${page}`,
    chapter: DEMO_CHAPTER,
    chapterHref: null,
    section: 0,
    pageText: "",
    turned: true,
    atBookEnd: false,
    time: null,
  }
}

/** The page that shows `fraction` of the book; past chapter 1 is its last page. */
export function pageFromFraction(
  fraction: number,
  pages: number,
  book: Book
): number {
  const inChapter = (fraction * book.bookWords) / book.chapterWords
  return Math.min(
    pages - 1,
    Math.max(0, Math.ceil(inChapter * pages - 1e-9) - 1)
  )
}

/** Minutes left after `page` in the chapter and the book, at `wpm`. */
export function demoTimeLeft(
  page: number,
  pages: number,
  book: Book & { wpm: number }
): TimeLeft {
  const read = ((page + 1) / pages) * book.chapterWords
  return {
    chapter: (book.chapterWords - read) / book.wpm,
    book: (book.bookWords - read) / book.wpm,
  }
}

/** The page's CSS variables for these settings (the same values readerCss uses in the app). */
export function pageStyle(
  settings: ReaderSettings
): CSSProperties & Record<`--demo-${string}`, string> {
  const colors = THEME_COLORS[settings.theme]
  return {
    "--demo-bg": colors.background,
    "--demo-text": colors.text,
    "--demo-link": colors.link,
    "--demo-mark": colors.mark,
    "--demo-font-size": `${settings.fontSize}%`,
    "--demo-line-height": String(settings.lineHeight),
    "--demo-gap": MARGIN_GAP[settings.margin],
    "--demo-align": settings.align,
    "--demo-hyphens": settings.hyphenate ? "auto" : "manual",
  }
}
