import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react"
import {
  keyMove,
  swipeVelocity,
  tapAction,
} from "@/components/reader/reader-input"
import { READER_FONT_FILES } from "@/components/reader/reader-fonts"
import type { WordRect } from "@/components/reader/ReaderPopup"
import type { ReaderSettings } from "@/lib/reader-settings"
import { type WordHit, wordAt } from "@/lib/words/word-at"
import { rectOf } from "./demo-highlights"
import {
  type Decoration,
  pageCountOf,
  pageStyle,
  segmentsOf,
} from "./demo-layout"

type Props = {
  paragraphs: ReadonlyArray<string>
  /** Per paragraph. */
  decorations: ReadonlyArray<ReadonlyArray<Decoration>>
  settings: ReaderSettings
  page: number
  onPages: (count: number) => void
  onTurn: (move: "prev" | "next") => void
  onTapWord: (hit: WordHit, rect: WordRect) => void
  onTapHighlight: (id: string, hit: WordHit | null, rect: WordRect) => void
  onSelect: () => void
  /** A mouse press in the page, before the browser starts a selection. */
  onMouseDown?: () => void
  /** For tests: jsdom has no caret from a point. */
  hitTest?: (doc: Document, x: number, y: number) => WordHit | null
}

const NO_MARKS: ReadonlyArray<Decoration> = []

function fontCss(settings: ReaderSettings): string {
  const face = READER_FONT_FILES[settings.font]
  const rule = (url: string, weight: number, style: string) =>
    `@font-face { font-family: "${face.family}"; src: url("${url}") format("woff2"); font-weight: ${weight}; font-style: ${style}; font-display: swap; }`
  return [
    rule(face.regular, 400, "normal"),
    rule(face.bold, 700, "normal"),
    rule(face.italic, 400, "italic"),
  ].join("\n")
}

function classOf(marks: ReadonlyArray<Decoration>): string | undefined {
  const names = marks.map((mark) =>
    mark.kind === "highlight"
      ? `landing-mark-highlight landing-mark-${mark.color}`
      : `landing-mark-${mark.kind}`
  )
  return names.length > 0 ? names.join(" ") : undefined
}

/** How far a press may move and still be a tap, in CSS pixels. */
const TAP_SLOP = 4

/** Whether a press that started at `from` and ended at (x, y) moved like a drag. */
export function isDrag(
  from: { x: number; y: number } | null,
  x: number,
  y: number
): boolean {
  return from !== null && Math.hypot(x - from.x, y - from.y) > TAP_SLOP
}

/** The reading page of the landing's demo: the book's text laid out as the reader does. */
export function DemoPage({
  paragraphs,
  decorations,
  settings,
  page,
  onPages,
  onTurn,
  onTapWord,
  onTapHighlight,
  onSelect,
  onMouseDown,
  hitTest = wordAt,
}: Props) {
  const viewport = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  // Where the press started, and whether it became a drag: a drag never taps.
  const press = useRef<{ x: number; y: number } | null>(null)
  const dragged = useRef(false)
  const paginated = settings.flow === "paginated"
  const face = READER_FONT_FILES[settings.font]

  // Columns as wide as the page, and how many pages they make. Decorations
  // only wrap text in spans and never change the layout, so they stay out.
  const onPagesRef = useRef(onPages)
  useEffect(() => {
    onPagesRef.current = onPages
  })
  useLayoutEffect(() => {
    const frame = viewport.current
    const element = sheet.current
    if (!frame || !element) return
    let live = true
    const measure = () => {
      if (!live) return
      if (!paginated) {
        element.style.removeProperty("--demo-col")
        element.style.removeProperty("--demo-step")
        element.style.removeProperty("--demo-m")
        onPagesRef.current(1)
        return
      }
      const width = element.clientWidth
      if (width === 0) return
      const margin = Number.parseFloat(getComputedStyle(element).marginLeft)
      const gap = 2 * (Number.isFinite(margin) ? margin : 0)
      element.style.setProperty("--demo-col", `${width}px`)
      element.style.setProperty("--demo-m", `${gap / 2}px`)
      element.style.setProperty("--demo-step", `${width + gap}px`)
      onPagesRef.current(pageCountOf(element.scrollWidth, width, gap))
    }
    measure()
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
    observer?.observe(frame)
    // Late fonts change the line breaks.
    const fonts = document.fonts as FontFaceSet | undefined
    void fonts?.ready.then(measure)
    return () => {
      live = false
      observer?.disconnect()
    }
  }, [paginated, paragraphs, settings])

  // A scrolled page starts at the top again after a change of flow.
  useEffect(() => {
    if (viewport.current) viewport.current.scrollTop = 0
  }, [paginated])

  function click(event: MouseEvent<HTMLDivElement>) {
    if (swiped.current) {
      swiped.current = false
      return
    }
    if (dragged.current) {
      dragged.current = false
      return
    }
    if (window.getSelection()?.isCollapsed === false) return
    const { clientX: x, clientY: y } = event
    const target = event.target as Element
    const mark = target.closest("[data-highlight]")
    if (mark instanceof HTMLElement && mark.dataset.highlight) {
      onTapHighlight(
        mark.dataset.highlight,
        hitTest(document, x, y),
        rectOf(mark)
      )
      return
    }
    const hit = hitTest(document, x, y)
    if (hit) {
      onTapWord(hit, rectOf(hit.range))
      return
    }
    if (!paginated) return
    const box = event.currentTarget.getBoundingClientRect()
    const action = tapAction(x, box.left, box.width)
    if (action === "left") onTurn("prev")
    else if (action === "right") onTurn("next")
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    swiped.current = false
    dragged.current = false
    press.current = { x: event.clientX, y: event.clientY }
    if (event.pointerType === "mouse") onMouseDown?.()
    // A mouse drag selects text; only a finger or a pen swipes.
    swipe.current =
      event.pointerType === "mouse"
        ? null
        : { x: event.clientX, y: event.clientY }
  }

  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    const from = press.current
    press.current = null
    // The selection is read here: a re-render before the click can collapse it.
    dragged.current =
      isDrag(from, event.clientX, event.clientY) ||
      window.getSelection()?.isCollapsed === false
    const start = swipe.current
    swipe.current = null
    if (start && paginated) {
      const velocity = swipeVelocity(
        event.clientX - start.x,
        event.clientY - start.y
      )
      if (velocity !== null) {
        swiped.current = true
        onTurn(velocity > 0 ? "next" : "prev")
      }
    }
    onSelect()
  }

  const style = {
    ...pageStyle(settings),
    "--demo-font": `"${face.family}", ${face.fallback}`,
    "--demo-page": String(page),
  } as CSSProperties

  return (
    <div
      ref={viewport}
      className="landing-reader-viewport"
      style={style}
      data-theme={settings.theme}
      data-flow={settings.flow}
      role="region"
      aria-label="Contoh halaman baca"
      tabIndex={0}
      onClick={click}
      onPointerDown={pointerDown}
      onPointerUp={pointerUp}
      onPointerCancel={() => {
        swipe.current = null
        press.current = null
      }}
      onKeyDown={(event) => {
        // A scrolled page keeps the browser's own scrolling keys.
        if (!paginated) return
        const move = keyMove(event.key, event.shiftKey)
        if (!move) return
        event.preventDefault()
        if (move === "left" || move === "prev") onTurn("prev")
        else onTurn("next")
      }}
      onKeyUp={onSelect}
    >
      <style>{fontCss(settings)}</style>
      <div ref={sheet} className="landing-reader-page">
        {paragraphs.map((text, index) => (
          <p key={index} data-paragraph={index}>
            {segmentsOf(text, decorations[index] ?? NO_MARKS).map((segment) => {
              const className = classOf(segment.marks)
              if (!className) return segment.text
              const highlight = segment.marks.find(
                (mark) => mark.kind === "highlight"
              )
              return (
                <span
                  key={segment.start}
                  className={className}
                  data-highlight={highlight?.id}
                >
                  {segment.text}
                </span>
              )
            })}
          </p>
        ))}
      </div>
    </div>
  )
}
