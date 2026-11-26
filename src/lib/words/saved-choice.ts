import { type DictPos, type LookupResult, MAX_MEANINGS } from "./types"

export type SavedChoice = {
  headword: string
  pos: DictPos | null
  meanings: Array<string>
}

/**
 * What Simpan keeps (spec 2 §6.3): the phrase shown first, else the base form
 * with the meanings of all its parts of speech, else the word as tapped.
 */
export function savedChoice(
  result: LookupResult | null,
  tapped: string
): SavedChoice {
  const phrase = result?.phrases.at(0)
  if (phrase) {
    return {
      headword: phrase.headword,
      pos: "phrase",
      meanings: phrase.meanings.slice(0, MAX_MEANINGS),
    }
  }
  const first = result?.entries.at(0)
  if (!result || !first) return { headword: tapped, pos: null, meanings: [] }
  const meanings = result.entries
    .filter((entry) => entry.headword === first.headword)
    .flatMap((entry) => entry.meanings)
  return {
    headword: first.headword,
    pos: first.pos,
    meanings: [...new Set(meanings)].slice(0, MAX_MEANINGS),
  }
}
