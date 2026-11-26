import { Link } from "@tanstack/react-router"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  AnnotationPopup,
  type HighlightTap,
} from "@/components/reader/AnnotationPopup"
import { NoteEditor } from "@/components/reader/NoteEditor"
import { ReaderFooter } from "@/components/reader/ReaderFooter"
import { ReaderSettingsPanel } from "@/components/reader/ReaderSettingsPanel"
import { ReaderToolbar } from "@/components/reader/ReaderToolbar"
import {
  SelectionMenu,
  type TextSelection,
} from "@/components/reader/SelectionMenu"
import { type WordTap, WordPopup } from "@/components/reader/WordPopup"
import { selectedRange } from "@/lib/annotations/selection"
import {
  DEFAULT_READER_SETTINGS,
  type ReaderSettings,
} from "@/lib/reader-settings"
import { useWideScreen } from "@/lib/use-wide-screen"
import { findSavedSpans, savedFormsOf } from "@/lib/words/saved-marks"
import { savedChoice } from "@/lib/words/saved-choice"
import {
  type WordHit,
  nextWords,
  sentenceAround,
  wordAt,
} from "@/lib/words/word-at"
import { DemoPage } from "./DemoPage"
import { DemoQuoteCard } from "./DemoQuoteCard"
import {
  type DemoHighlight,
  asAnnotation,
  endRectOf,
  highlightDecorations,
  offsetIn,
  partsOfRange,
  rectOf,
} from "./demo-highlights"
import {
  type Decoration,
  demoLocation,
  demoTimeLeft,
  pageFromFraction,
} from "./demo-layout"
import {
  BOOK_WORDS,
  CHAPTER_WORDS,
  DEMO_PARAGRAPHS,
  DEMO_TITLE,
  DEMO_WPM,
} from "./demo-text"
import { useDemoLookup } from "./use-demo-lookup"

const BOOK = { chapterWords: CHAPTER_WORDS, bookWords: BOOK_WORDS }
const noop = () => {}

type DemoTap = WordTap & { paragraph: number; start: number; end: number }
type DemoMark = HighlightTap & { word: DemoTap | null }

/** A word hit in the page with its place in the text, or null outside a paragraph. */
function demoTapOf(hit: WordHit, rect: WordTap["rect"]): DemoTap | null {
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

/** "2 kata tersimpan · 1 sorotan" plus the way to keep them. */
function Nudge({ words, highlights }: { words: number; highlights: number }) {
  if (words + highlights === 0) return null
  const parts = [
    words > 0 ? `${words} kata tersimpan` : null,
    highlights > 0 ? `${highlights} sorotan` : null,
  ].filter((part) => part !== null)
  return (
    <p className="landing-reader-nudge">
      {parts.join(" · ")} — <Link to="/register">Buat ruang baca</Link> untuk
      menyimpannya
    </p>
  )
}

/**
 * The landing's reader: the app's reading page with a short text from a book,
 * no server and nothing kept (spec 2026-11-26). The props are for tests.
 */
export function ReaderDemo({
  hitTest = wordAt,
  openFirst = true,
  pagesForTest,
}: {
  /** For tests: jsdom has no caret from a point. */
  hitTest?: (doc: Document, x: number, y: number) => WordHit | null
  /** Whether the first "acknowledged" opens by itself on a wide screen; tests turn it off. */
  openFirst?: boolean
  /** For tests: jsdom does not lay out columns, so this fixes the page count. */
  pagesForTest?: number
}) {
  const [settings, setSettings] = useState(DEFAULT_READER_SETTINGS)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [page, setPage] = useState(0)
  const [measured, setMeasured] = useState(1)
  const [tap, setTap] = useState<DemoTap | null>(null)
  const [saved, setSaved] = useState<Record<string, Array<string>>>({})
  const [touched, setTouched] = useState(false)
  const [selection, setSelection] = useState<TextSelection | null>(null)
  const [highlights, setHighlights] = useState<Array<DemoHighlight>>([])
  const [marked, setMarked] = useState<DemoMark | null>(null)
  const [noteFor, setNoteFor] = useState<string | null>(null)
  const [sharing, setSharing] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const wide = useWideScreen()
  const root = useRef<HTMLElement>(null)
  const opened = useRef(false)

  const pages = pagesForTest ?? measured
  const shown = Math.max(0, Math.min(page, pages - 1))

  const lookup = useDemoLookup(tap?.word ?? null, tap?.next ?? [])
  const result = lookup.state.kind === "result" ? lookup.state.result : null
  const choice = tap ? savedChoice(result, tap.word) : null
  const isSaved = choice !== null && Object.hasOwn(saved, choice.headword)

  const openTap = useCallback((hit: WordHit, rect: WordTap["rect"]) => {
    const next = demoTapOf(hit, rect)
    if (!next) return
    setTouched(true)
    setTap(next)
  }, [])

  // On a wide screen the first "acknowledged" opens, so the page shows what a tap does.
  useEffect(() => {
    if (!openFirst || !wide || opened.current) return
    const paragraph = root.current?.querySelector("p[data-paragraph='0']")
    if (!paragraph) return
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node as Text
      const at = text.data.indexOf("acknowledged")
      if (at < 0) continue
      opened.current = true
      const end = at + "acknowledged".length
      const range = document.createRange()
      range.setStart(text, at)
      range.setEnd(text, end)
      const start = offsetIn(paragraph, text, at)
      const whole = DEMO_PARAGRAPHS[0]
      openTap(
        {
          word: "acknowledged",
          range,
          sentence: sentenceAround(whole, start, start + end - at),
          next: nextWords(whole, start + end - at),
        },
        rectOf(range)
      )
      return
    }
  }, [openFirst, wide, openTap])

  // A notice goes away by itself.
  useEffect(() => {
    if (notice === null) return
    const timer = window.setTimeout(() => setNotice(null), 4000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function toggleSave() {
    if (!tap || !choice) return
    const headword = choice.headword
    setSaved((current) => {
      if (Object.hasOwn(current, headword)) {
        return Object.fromEntries(
          Object.entries(current).filter(([key]) => key !== headword)
        )
      }
      return { ...current, [headword]: [...new Set([headword, tap.word])] }
    })
  }

  const decorations = useMemo(() => {
    const forms = savedFormsOf(saved)
    return DEMO_PARAGRAPHS.map((text, index): Array<Decoration> => {
      const marks: Array<Decoration> = findSavedSpans(text, forms).map(
        (span) => ({ ...span, kind: "saved" })
      )
      if (tap && tap.paragraph === index) {
        marks.push({ start: tap.start, end: tap.end, kind: "active" })
      }
      marks.push(...highlightDecorations(highlights, index))
      return marks
    })
  }, [saved, tap, highlights])

  const turn = (move: "prev" | "next") =>
    setPage(
      Math.max(0, Math.min(pages - 1, shown + (move === "next" ? 1 : -1)))
    )

  const viewportOf = () =>
    root.current?.querySelector<HTMLElement>(".landing-reader-viewport") ?? null

  /** The selection inside the page, as the reader's menu takes it. */
  function onSelect() {
    const found = selectedRange(document)
    const body = root.current?.querySelector(".landing-reader-page")
    if (!found || !body?.contains(found.range.commonAncestorContainer)) {
      setSelection(null)
      return
    }
    setSelection({
      cfi: "demo-selection",
      text: found.text,
      rect: endRectOf(found.range),
    })
  }

  function clearSelection() {
    window.getSelection()?.removeAllRanges()
    setSelection(null)
  }

  /** Turns the selected text into a highlight; returns its id. */
  function highlightSelection(): string | null {
    const found = selectedRange(document)
    if (!found) return null
    const parts = partsOfRange(
      Array.from(root.current?.querySelectorAll("p[data-paragraph]") ?? []),
      found.range
    )
    if (parts.length === 0) return null
    const id = crypto.randomUUID()
    setHighlights((all) => [
      ...all,
      { id, color: "yellow", note: "", text: found.text, parts },
    ])
    clearSelection()
    return id
  }

  async function copySelection() {
    const text = selection?.text ?? ""
    clearSelection()
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      setNotice("Tidak bisa menyalin")
    }
  }

  function tapHighlight(
    id: string,
    hit: WordHit | null,
    rect: WordTap["rect"]
  ) {
    setMarked({
      cfi: id,
      rect,
      word: hit ? demoTapOf(hit, rectOf(hit.range)) : null,
    })
  }

  function patchHighlight(id: string, patch: Partial<DemoHighlight>) {
    setHighlights((all) =>
      all.map((h) => (h.id === id ? { ...h, ...patch } : h))
    )
  }

  /** Every setting but the theme moves the text between pages, so the demo goes back to the first. */
  function changeSettings(patch: Partial<ReaderSettings>) {
    setSettings((current) => ({ ...current, ...patch }))
    if (Object.keys(patch).some((key) => key !== "theme")) setPage(0)
  }

  const markedHighlight = highlights.find((h) => h.id === marked?.cfi) ?? null
  const noted = highlights.find((h) => h.id === noteFor) ?? null

  return (
    <section ref={root} className="landing-reader" aria-label="Demo Glosa">
      <div className="landing-reader-window">
        <ReaderToolbar
          preview
          titleLevel="h2"
          title={DEMO_TITLE}
          hidden={false}
          syncStatus="synced"
          bookmarked={false}
          onBookmark={noop}
          onToc={noop}
          onSettings={() => setSettingsOpen(true)}
        />
        <DemoPage
          paragraphs={DEMO_PARAGRAPHS}
          decorations={decorations}
          settings={settings}
          page={shown}
          onPages={setMeasured}
          onTurn={turn}
          onTapWord={openTap}
          onTapHighlight={tapHighlight}
          onSelect={onSelect}
          hitTest={hitTest}
        />
        <ReaderFooter
          hidden={false}
          location={demoLocation(shown, pages, BOOK)}
          timeLeft={demoTimeLeft(shown, pages, { ...BOOK, wpm: DEMO_WPM })}
          onSeek={(fraction) =>
            setPage(pageFromFraction(fraction, pages, BOOK))
          }
        />
      </div>
      {!wide && !touched && (
        <p className="landing-reader-hint">Ketuk kata mana saja</p>
      )}
      <Nudge words={Object.keys(saved).length} highlights={highlights.length} />
      <WordPopup
        key={tap ? `${tap.word} ${tap.rect.left} ${tap.rect.top}` : "no-word"}
        tap={tap}
        lookup={lookup.state}
        saved={isSaved}
        onToggleSave={toggleSave}
        onRetry={lookup.retry}
        onClose={() => setTap(null)}
        finalFocus={viewportOf}
      />
      <SelectionMenu
        selection={selection}
        onHighlight={() => void highlightSelection()}
        onNote={() => {
          const id = highlightSelection()
          if (id) setNoteFor(id)
        }}
        onCopy={() => void copySelection()}
        onShare={() => {
          setSharing(selection?.text ?? null)
          clearSelection()
        }}
        onClose={() => setSelection(null)}
      />
      <AnnotationPopup
        tap={marked}
        annotation={markedHighlight ? asAnnotation(markedHighlight) : null}
        onColor={(color) => marked && patchHighlight(marked.cfi, { color })}
        onNote={() => {
          setNoteFor(marked?.cfi ?? null)
          setMarked(null)
        }}
        onDelete={() => {
          setHighlights((all) => all.filter((h) => h.id !== marked?.cfi))
          setMarked(null)
        }}
        onMeaning={() => {
          if (marked?.word) {
            setTouched(true)
            setTap(marked.word)
          }
          setMarked(null)
        }}
        onShare={() => {
          setSharing(markedHighlight?.text ?? null)
          setMarked(null)
        }}
        onClose={() => setMarked(null)}
        finalFocus={viewportOf}
      />
      <NoteEditor
        key={noted?.id ?? "no-note"}
        annotation={noted ? asAnnotation(noted) : null}
        onClose={(note) => {
          if (noted) patchHighlight(noted.id, { note: note.trim() })
          setNoteFor(null)
        }}
        finalFocus={viewportOf}
      />
      <ReaderSettingsPanel
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        onChange={changeSettings}
        allowSpread={false}
      />
      {sharing !== null && (
        <DemoQuoteCard
          key={sharing}
          quote={sharing}
          savedForms={savedFormsOf(saved)}
          onClose={() => setSharing(null)}
          onFail={() => {
            setNotice("Kartu kutipan tidak bisa dibuka")
            setSharing(null)
          }}
          finalFocus={viewportOf}
        />
      )}
      {notice !== null && (
        <output className="landing-reader-notice">{notice}</output>
      )}
    </section>
  )
}
