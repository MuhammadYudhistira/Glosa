import { Link } from "@tanstack/react-router"
import {
  type ComponentProps,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { AnnotationPopup } from "@/components/reader/AnnotationPopup"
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
  type DemoTap,
  asAnnotation,
  demoTapOf,
  endRectOf,
  highlightDecorations,
  offsetIn,
  partsOfRange,
  rectOf,
  snapToWords,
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
import { loadGlosses } from "./demo-glosses-loader"
import { useDemoAnnotations } from "./use-demo-annotations"
import { useDemoLookup } from "./use-demo-lookup"

const BOOK = { chapterWords: CHAPTER_WORDS, bookWords: BOOK_WORDS }
const noop = () => {}

/** "2 kata tersimpan · 1 sorotan" plus the way to keep them. */
export function Nudge({
  words,
  highlights,
}: {
  words: number
  highlights: number
}) {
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
  loadQuoteCard,
}: {
  /** For tests: jsdom has no caret from a point. */
  hitTest?: (doc: Document, x: number, y: number) => WordHit | null
  /** Whether the first "acknowledged" opens by itself on a wide screen; tests turn it off. */
  openFirst?: boolean
  /** For tests: jsdom does not lay out columns, so this fixes the page count. */
  pagesForTest?: number
  /** For tests: the import of the quote card. */
  loadQuoteCard?: ComponentProps<typeof DemoQuoteCard>["load"]
}) {
  const [settings, setSettings] = useState(DEFAULT_READER_SETTINGS)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [page, setPage] = useState(0)
  const [measured, setMeasured] = useState(1)
  const [tap, setTap] = useState<DemoTap | null>(null)
  const [saved, setSaved] = useState<Record<string, Array<string>>>({})
  const [touched, setTouched] = useState(false)
  // True while the open word is the one that opened by itself: it keeps the focus where it was.
  const [silent, setSilent] = useState(false)
  // The selection as the menu shows it, and its range as it was when made.
  const [selection, setSelection] = useState<{
    menu: TextSelection
    range: Range
  } | null>(null)
  const notes = useDemoAnnotations()
  const { highlights, marked, setMarked, setNoteFor } = notes
  const [sharing, setSharing] = useState<string | null>(null)
  // An id per notice: the same words again restart the timer.
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(
    null
  )
  const noticeCount = useRef(0)
  const say = (text: string) => setNotice({ id: ++noticeCount.current, text })
  const wide = useWideScreen()
  // The server cannot know the screen, so the phone's hint waits for the browser.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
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
    setSilent(false)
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
      setSilent(true)
      return
    }
  }, [openFirst, wide, openTap])

  // The dictionary comes once the page has shown, so a first tap on a phone
  // does not wait for it (spec §4.3).
  useEffect(() => {
    const fetch = () => void loadGlosses().catch(() => {})
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(fetch, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(fetch, 1500)
    return () => window.clearTimeout(id)
  }, [])

  // The popups sit beside a word that a scroll of the landing moves away.
  // Phone sheets are not beside anything; the selection itself stays.
  const wideRef = useRef(wide)
  useEffect(() => {
    wideRef.current = wide
  })
  useEffect(() => {
    const scrolled = () => {
      setSelection(null)
      if (!wideRef.current) return
      setTap(null)
      setMarked(null)
    }
    window.addEventListener("scroll", scrolled, { passive: true })
    return () => window.removeEventListener("scroll", scrolled)
  }, [setMarked])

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
    const range = found.range.cloneRange()
    setSelection({
      menu: {
        cfi: "demo-selection",
        text: found.text,
        rect: endRectOf(range),
      },
      range,
    })
  }

  // Dragging a selection handle on a phone fires no pointer events on the page,
  // so the range is also refreshed when the selection settles (not while a
  // mouse is still dragging; its release does it).
  const onSelectRef = useRef(onSelect)
  useEffect(() => {
    onSelectRef.current = onSelect
  })
  useEffect(() => {
    let timer: number | undefined
    let mouseDown = false
    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouseDown = true
    }
    const up = () => {
      mouseDown = false
    }
    const changed = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (!mouseDown) onSelectRef.current()
      }, 250)
    }
    document.addEventListener("pointerdown", down)
    document.addEventListener("pointerup", up)
    document.addEventListener("pointercancel", up)
    document.addEventListener("selectionchange", changed)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("pointerdown", down)
      document.removeEventListener("pointerup", up)
      document.removeEventListener("pointercancel", up)
      document.removeEventListener("selectionchange", changed)
    }
  }, [])

  function clearSelection() {
    window.getSelection()?.removeAllRanges()
    setSelection(null)
  }

  /** Turns the selection into a highlight; returns its id. */
  function highlightSelection(): string | null {
    if (!selection) return null
    const parts = partsOfRange(
      Array.from(root.current?.querySelectorAll("p[data-paragraph]") ?? []),
      selection.range
    ).map((part) => ({
      paragraph: part.paragraph,
      ...snapToWords(DEMO_PARAGRAPHS[part.paragraph] ?? "", part),
    }))
    if (parts.length === 0) return null
    // The text as highlighted: whole words, a space between paragraphs.
    const text = parts
      .map((part) =>
        (DEMO_PARAGRAPHS[part.paragraph] ?? "").slice(part.start, part.end)
      )
      .join(" ")
    const id = notes.add(text, parts)
    clearSelection()
    return id
  }

  async function copySelection() {
    const text = selection?.menu.text ?? ""
    clearSelection()
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      say("Tidak bisa menyalin")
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

  /** Every setting but the theme moves the text between pages, so the demo goes back to the first. */
  function changeSettings(patch: Partial<ReaderSettings>) {
    setSettings((current) => ({ ...current, ...patch }))
    if (Object.keys(patch).some((key) => key !== "theme")) setPage(0)
  }

  const { markedHighlight, noted } = notes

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
          // Closed before the press starts a selection: closing it later
          // rewrites the paragraph's text and the selection is lost.
          onMouseDown={() => setTap(null)}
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
      {mounted && !wide && !touched && (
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
        moveFocus={!silent}
      />
      <SelectionMenu
        selection={selection?.menu ?? null}
        onHighlight={() => void highlightSelection()}
        onNote={() => {
          const id = highlightSelection()
          if (id) setNoteFor(id)
        }}
        onCopy={() => void copySelection()}
        onShare={() => {
          setSharing(selection?.menu.text ?? null)
          clearSelection()
        }}
        onClose={clearSelection}
      />
      <AnnotationPopup
        tap={marked}
        annotation={markedHighlight ? asAnnotation(markedHighlight) : null}
        onColor={(color) => marked && notes.patch(marked.cfi, { color })}
        onNote={() => {
          setNoteFor(marked?.cfi ?? null)
          setMarked(null)
        }}
        onDelete={() => {
          if (marked) notes.remove(marked.cfi)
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
          if (noted) notes.patch(noted.id, { note: note.trim() })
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
            say("Kartu kutipan tidak bisa dibuka")
            setSharing(null)
          }}
          finalFocus={viewportOf}
          load={loadQuoteCard}
        />
      )}
      {notice !== null && (
        <output className="landing-reader-notice">{notice.text}</output>
      )}
    </section>
  )
}
