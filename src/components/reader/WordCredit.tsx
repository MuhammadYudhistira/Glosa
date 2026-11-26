import { Fragment } from "react"
import type { DictSource } from "@/lib/words/types"

const WIKTIONARY = "https://en.wiktionary.org/wiki/"
const WORDNET_BAHASA = "https://wn-msa.sourceforge.net/"
const SOURCE_ORDER: ReadonlyArray<DictSource> = ["wiktionary", "wordnet", "ai"]

/**
 * Where the shown meanings came from (spec kamus tiga sumber §5), on one
 * line in a fixed order. Entries cached before the source column came are
 * Wiktionary's, and so are phrasal verbs and phrases.
 */
export function WordCredit({
  sources,
  page,
}: {
  sources: ReadonlyArray<DictSource>
  page: string
}) {
  const shown = SOURCE_ORDER.filter((source) => sources.includes(source))
  if (shown.length === 0) return null
  return (
    <p className="word-credit">
      {shown.map((source, i) => (
        <Fragment key={source}>
          {i > 0 && " · "}
          {source === "wiktionary" && (
            <a
              href={`${WIKTIONARY}${encodeURIComponent(page)}`}
              target="_blank"
              rel="noreferrer"
            >
              Wiktionary · CC BY-SA
            </a>
          )}
          {source === "wordnet" && (
            <a href={WORDNET_BAHASA} target="_blank" rel="noreferrer">
              WordNet Bahasa
            </a>
          )}
          {source === "ai" && "Dibuat AI"}
        </Fragment>
      ))}
    </p>
  )
}
