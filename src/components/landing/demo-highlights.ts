import type { WordRect } from "@/components/reader/ReaderPopup"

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
