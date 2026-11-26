// Writes the landing page demo's dictionary: asks the real lookup_word for
// every word of the demo text and keeps the answers in a JSON the demo loads.
//   node scripts/build-landing-glosses.ts --env dev
// Run by hand against dev only: the words with no meaning are logged to
// dict_misses there, which is accepted.
import { writeFileSync } from "node:fs"
import { parseArgs } from "node:util"
import type { LookupResult } from "../src/lib/words/types.ts"
import { demoWords, glossKey } from "../src/components/landing/demo-words.ts"
import { connect, stop } from "./dictionary-files.ts"

const USAGE = "Usage: node scripts/build-landing-glosses.ts --env dev"
const OUTPUT = "src/components/landing/landing-glosses.json"

const { values } = parseArgs({ options: { env: { type: "string" } } })
if (values.env !== "dev") stop(USAGE)
const { supabase } = connect(values.env, USAGE)

const words = demoWords()
const glosses: Record<string, LookupResult> = {}
let empty = 0
for (const [index, { word, next }] of words.entries()) {
  const { data, error } = await supabase.rpc("lookup_word", {
    p_word: word,
    p_next: next,
  })
  if (error) stop(`lookup_word failed for "${word}": ${error.message}`)
  const result = data as unknown as LookupResult
  if (result.entries.length === 0) empty += 1
  glosses[glossKey(word, next)] = result
  if ((index + 1) % 100 === 0) console.log(`${index + 1}/${words.length}`)
}

const sorted = Object.fromEntries(
  Object.entries(glosses).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
)
const json = JSON.stringify(sorted, null, 0) + "\n"
writeFileSync(OUTPUT, json)
console.log(
  `${Object.keys(sorted).length} keys, ${Buffer.byteLength(json)} bytes, ${empty} without a meaning`
)
