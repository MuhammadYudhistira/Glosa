import type { WordRect } from "@/components/reader/ReaderPopup"
import type { WordTap } from "@/components/reader/WordPopup"
import { type WordHit, wordBounds } from "@/lib/words/word-at"
import type { Annotation, HighlightColor } from "@/lib/annotations/types"
import type { Decoration } from "./demo-layout"

export type DemoHighlight = {
  id: string
  color: HighlightColor
  note: string
  text: string
  parts: Array<{ paragraph: number; start: number; end: number }>
}

/** Where `offset` in `node` is, counted in characters from the start of `paragraph`. */
export function offsetIn(
  paragraph: Element,
  node: Node,
  offset: number
): number {
  const range = paragraph.ownerDocument.createRange()
  range.selectNodeContents(paragraph)
  range.setEnd(node, offset)
  return range.toString().length
}

/** The box of a range or element for a popup; empty where the DOM cannot measure (jsdom). */
export function rectOf(target: Range | Element): WordRect {
  const box =
    typeof target.getBoundingClientRect === "function"
      ? target.getBoundingClientRect()
      : null
  return {
    left: box?.left ?? 0,
    top: box?.top ?? 0,
    width: box?.width ?? 0,
    height: box?.height ?? 0,
  }
}

/**
 * The last line of a range, for a menu; empty where the DOM cannot measure.
 * Like `endRect` in lib/annotations/selection, but jsdom has no getClientRects.
 */
export function endRectOf(range: Range): WordRect {
  const lines =
    typeof range.getClientRects === "function"
      ? Array.from(range.getClientRects())
      : []
  const last = lines.at(-1)
  return last
    ? { left: last.left, top: last.top, width: last.width, height: last.height }
    : rectOf(range)
}

/** A selection as a part per paragraph it touches. */
export function partsOfRange(
  paragraphs: ReadonlyArray<Element>,
  range: Range
): DemoHighlight["parts"] {
  const parts: DemoHighlight["parts"] = []
  for (const p of paragraphs) {
    if (!range.intersectsNode(p)) continue
    const index = Number((p as HTMLElement).dataset.paragraph)
    const length = p.textContent.length
    const start = p.contains(range.startContainer)
      ? offsetIn(p, range.startContainer, range.startOffset)
      : 0
    const end = p.contains(range.endContainer)
      ? offsetIn(p, range.endContainer, range.endOffset)
      : length
    if (end > start) parts.push({ paragraph: index, start, end })
  }
  return parts
}

/**
 * A part widened to whole words: a highlight that ends inside a word would cut
 * it in two spans, and a tap on either half would look up only that half.
 */
export function snapToWords(
  text: string,
  part: { start: number; end: number }
): { start: number; end: number } {
  let { start, end } = part
  const first = wordBounds(text, start)
  if (first && first.start < start && start < first.end) start = first.start
  const last = end > 0 ? wordBounds(text, end - 1) : null
  if (last && last.start < end && end < last.end) end = last.end
  return { start, end }
}

export function highlightDecorations(
  highlights: ReadonlyArray<DemoHighlight>,
  paragraph: number
): Array<Decoration> {
  return highlights.flatMap((h) =>
    h.parts
      .filter((part) => part.paragraph === paragraph)
      .map((part) => ({
        start: part.start,
        end: part.end,
        kind: "highlight" as const,
        id: h.id,
        color: h.color,
      }))
  )
}

/** A demo highlight in the shape the reader's popups take. */
export function asAnnotation(h: DemoHighlight): Annotation {
  const now = new Date(0).toISOString()
  return {
    id: h.id,
    bookId: "demo",
    kind: "highlight",
    cfi: h.id,
    color: h.color,
    note: h.note,
    excerpt: h.text,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  }
}

/** A tapped word with its place in the text. */
export type DemoTap = WordTap & {
  paragraph: number
  start: number
  end: number
}

/** A word hit in the page with its place in the text, or null outside a paragraph. */
export function demoTapOf(hit: WordHit, rect: WordRect): DemoTap | null {
  const paragraph =
    hit.range.startContainer.parentElement?.closest("p[data-paragraph]")
  if (!paragraph) return null
  const start = offsetIn(
    paragraph,
    hit.range.startContainer,
    hit.range.startOffset
  )
  return {
    word: hit.word,
    sentence: hit.sentence,
    next: hit.next,
    cfi: null,
    rect,
    paragraph: Number((paragraph as HTMLElement).dataset.paragraph),
    start,
    end: start + hit.range.toString().length,
  }
}
