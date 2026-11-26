import { useState } from "react"
import type { HighlightTap } from "@/components/reader/AnnotationPopup"
import type { DemoHighlight, DemoTap } from "./demo-highlights"

/** A tapped highlight, with the word under the tap if any. */
export type DemoMark = HighlightTap & { word: DemoTap | null }

/** The demo's highlights and what is open on them; nothing is kept. */
export function useDemoAnnotations() {
  const [highlights, setHighlights] = useState<Array<DemoHighlight>>([])
  const [marked, setMarked] = useState<DemoMark | null>(null)
  const [noteFor, setNoteFor] = useState<string | null>(null)

  /** A new yellow highlight; returns its id. */
  function add(text: string, parts: DemoHighlight["parts"]): string {
    const id = crypto.randomUUID()
    setHighlights((all) => [
      ...all,
      { id, color: "yellow", note: "", text, parts },
    ])
    return id
  }

  function patch(id: string, change: Partial<DemoHighlight>) {
    setHighlights((all) =>
      all.map((h) => (h.id === id ? { ...h, ...change } : h))
    )
  }

  function remove(id: string) {
    setHighlights((all) => all.filter((h) => h.id !== id))
  }

  return {
    highlights,
    marked,
    setMarked,
    noteFor,
    setNoteFor,
    markedHighlight: highlights.find((h) => h.id === marked?.cfi) ?? null,
    noted: highlights.find((h) => h.id === noteFor) ?? null,
    add,
    patch,
    remove,
  }
}
