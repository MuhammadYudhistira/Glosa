import type { DictSource } from "@/lib/words/types"

export type DemoWordId = "acknowledged" | "fortune" | "neighbourhood"
export type DemoPiece = string | { id: DemoWordId; text: string }
export type DemoGloss = {
  lemma: string
  pos: string
  senses: Array<string>
  sources: Array<DictSource>
}

/** Pride and Prejudice (Jane Austen, 1813), public domain: the left page. */
export const DEMO_LEFT: Array<DemoPiece> = [
  "It is a truth universally ",
  { id: "acknowledged", text: "acknowledged" },
  ", that a single man in possession of a good ",
  { id: "fortune", text: "fortune" },
  ", must be in want of a wife.",
]

/** The paragraph after it: the right page (wide screens only). */
export const DEMO_RIGHT: Array<DemoPiece> = [
  "However little known the feelings or views of such a man may be on his first entering a ",
  { id: "neighbourhood", text: "neighbourhood" },
  ", this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.",
]

/** Copied from Glosa's dictionary with their sources (spec landing §4.2). */
export const DEMO_GLOSSES: Record<DemoWordId, DemoGloss> = {
  acknowledged: {
    lemma: "acknowledge",
    pos: "verb",
    senses: ["membenarkan", "melihat", "memaklumi"],
    sources: ["wordnet"],
  },
  fortune: {
    lemma: "fortune",
    pos: "noun",
    senses: ["keberuntungan"],
    sources: ["wiktionary"],
  },
  neighbourhood: {
    lemma: "neighbourhood",
    pos: "noun",
    senses: ["kawasan", "daerah", "sekitar"],
    sources: ["wordnet"],
  },
}

/** Open on load, so the demo shows itself at once. */
export const FIRST_WORD: DemoWordId = "acknowledged"
