# Landing Reader Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti buku 3D di hero landing dengan tiruan setia halaman baca aplikasi yang bisa dicoba. Fitur yang bisa dicoba: ketuk kata, Simpan, sorot/catatan/salin/kartu kutipan, pindah halaman, dan pengaturan. Semua tanpa server.

**Architecture:**
- Jendela baca (`ReaderDemo`) merangkai komponen reader asli (`ReaderToolbar`, `ReaderFooter`, `WordPopup`, `SelectionMenu`, `AnnotationPopup`, `NoteEditor`, `ReaderSettingsPanel`, `QuoteCardDialog`) di atas halaman DOM biasa (`DemoPage`).
- Teks Bab 1 dirender dari model `paragraf + dekorasi`, yaitu sorotan, kata tersimpan, dan kata aktif, sebagai `<span>`.
- Arti setiap kata diambil dari JSON statis hasil script yang memanggil `lookup_word` asli di DB dev.

**Tech Stack:** TanStack Start/Router, React 19, Tailwind v4 + `src/styles.css`, vitest + Testing Library, Playwright.

Spec: `docs/superpowers/specs/2026-11-26-landing-reader-demo-design.md`. Spec landing lama (`2026-11-21-landing-page-design.md`) tetap berlaku untuk bagian lain.

## Global Constraints

- **Bahasa:**
  - teks UI berbahasa Indonesia, komentar kode berbahasa Inggris, array ditulis `Array<T>`;
  - `src/lib/wording.test.ts` harus tetap hijau: tidak ada "perpustakaan", "lobi", "anggota", "buku tamu", "petugas" di teks UI, dan tidak ada variabel bernama `lobi`.
- **Harga:** tidak ada kata "gratis" yang merujuk ke Glosa, dan tidak ada harga, testimoni, statistik, atau angka pengguna.
- **Tanpa dependensi npm baru.** Ikon memakai `lucide-react`.
- **Demo tanpa server:**
  - tidak ada panggilan server function (`/_serverFn`) dari demo;
  - demo tidak mengimpor `@/lib/words/lookup` atau `@/server/*` secara statis (impor tipe boleh);
  - tanpa cookie, pelacak, atau aset dari CDN luar.
- **HP** = lebar < 1024 px (`WIDE_QUERY = "(min-width: 1024px)"`, `src/lib/use-wide-screen.ts`).
- **Gerak:** hanya `transform` dan `opacity` yang dianimasikan, dengan easing `cubic-bezier(0.22, 0.8, 0.24, 1)`. Pada `prefers-reduced-motion: reduce`, tidak ada animasi pindah halaman.
- **Muatan awal `/`** tidak boleh memuat three.js, `src/components/lobby/scene/stage.ts`, `src/components/landing/Room3D.tsx`, file `.glb`, `QuoteCardDialog`, atau `landing-glosses.json`. JSON dimuat lewat dynamic import setelah halaman tampil; `QuoteCardDialog` lewat `React.lazy` saat Bagikan.
- **Komponen reader asli:** props baru selalu opsional. Tanpa props itu, perilaku di aplikasi tidak berubah dan tes lama tetap hijau.
- **Nama yang dipakai tes lain tetap:** link "Masuk" (satu-satunya link bernama persis "Masuk" di `/`), link "Buat ruang baca" ke `/register`, dan tombol "Jelajahi ruang baca".
- **Tes unit:** dari PowerShell, `npx vitest run --maxWorkers=2 <path>`. Di Git Bash setiap file gagal dengan "no tests".
- **Lint/tipe/format/build:**
  - `npm run lint`, `npx tsc --noEmit`, `npm run check`, `npm run build`;
  - jalankan `npx prettier --write <file>` pada file TS/TSX yang disentuh;
  - **jangan pernah menjalankan prettier pada `src/styles.css`** (prettier memformat ulang seluruh file).
- **E2E:**
  - paling banyak `--workers=2`;
  - sebelum E2E, `Invoke-WebRequest http://localhost:3000/login` harus gagal atau ber-title Glosa;
  - bila port 3000 dipegang proyek lain, pakai :3100.
- **Commit:**
  - LF, UTF-8, tanpa push;
  - pesan `feat(landing): ...` / `fix(landing): ...` / `test(landing): ...` / `refactor(reader): ...`, diakhiri baris kosong lalu `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - di PowerShell, tulis pesan ke file sementara lalu `git commit -F <file>`.

## Peta file

| File | Tugas |
|---|---|
| `src/lib/words/saved-choice.ts` (baru) | `savedChoice` dipindah dari `lookup.ts` (fungsi murni), di-re-export dari `lookup.ts` |
| `src/components/landing/demo-text.ts` (baru) | Paragraf Bab 1 + angka kata untuk progres |
| `src/components/landing/demo-layout.ts` (baru) | Fungsi murni: `segmentsOf`, `pageCountOf`, `demoLocation`, `demoTimeLeft`, `pageFromFraction`, `pageStyle` |
| `scripts/build-landing-glosses.ts` (baru) | Script sekali jalan: `lookup_word` untuk setiap kata → JSON |
| `src/components/landing/landing-glosses.json` (baru, hasil script) | Jawaban kamus untuk teks demo |
| `src/components/landing/demo-words.ts` (baru) | Daftar `{word, next}` dari teks demo dan kunci JSON (dipakai script, hook, dan tes) |
| `src/components/landing/use-demo-lookup.ts` (baru) | `WordLookupState` dari JSON |
| `src/components/reader/ReaderToolbar.tsx` | Props opsional `preview` |
| `src/components/reader/ReaderSettingsPanel.tsx` | Props opsional `allowSpread` |
| `src/components/reader/reader-fonts.ts` | Export `READER_FONT_FILES` (nama ekspor baru untuk objek yang sudah ada) |
| `src/components/landing/DemoPage.tsx` (baru) | Halaman: render paragraf + dekorasi, kolom per halaman, ketuk/geser/panah |
| `src/components/landing/ReaderDemo.tsx` (baru) | Jendela baca: keadaan demo + semua popup + ajakan |
| `src/components/landing/demo-highlights.ts` (baru) | Fungsi murni: rentang seleksi ↔ bagian per paragraf, tambah/ubah/hapus sorotan |
| `src/components/landing/LandingHero.tsx` | `BookDemo` → `ReaderDemo` |
| `public/landing/pride-and-prejudice-cover.jpg` (baru) | Sampul Standard Ebooks (CC0) untuk kartu kutipan |
| `src/styles.css` | Blok `.landing-reader*`; blok `.landing-book*` dihapus |
| Dihapus | `BookDemo.tsx`, `BookDemo.test.tsx`, `use-book-tilt.ts`, `landing-demo.ts`, `landing-demo.test.ts` |
| `e2e/landing.spec.ts` | Tes demo buku diganti tes jendela baca |

---

### Task 1: Fungsi murni demo (teks, tata letak, pilihan simpan)

**Files:**
- Create: `src/lib/words/saved-choice.ts`, `src/lib/words/saved-choice.test.ts`
- Modify: `src/lib/words/lookup.ts`: hapus badan `savedChoice` beserta tipe `SavedChoice`, lalu tambahkan `export { savedChoice, type SavedChoice } from "./saved-choice"`. Import yang ada di file lain tidak perlu diubah.
- Create: `src/components/landing/demo-text.ts`, `src/components/landing/demo-layout.ts`, `src/components/landing/demo-layout.test.ts`

**Interfaces:**
- Produces:
  - `savedChoice(result: LookupResult | null, tapped: string): SavedChoice` dari `@/lib/words/saved-choice`;
  - `DEMO_TITLE`, `DEMO_AUTHOR`, `DEMO_CHAPTER`, `DEMO_PARAGRAPHS: ReadonlyArray<string>`, `CHAPTER_WORDS`, `BOOK_WORDS`, `DEMO_WPM` dari `demo-text.ts`;
  - `Decoration`, `Segment`, `segmentsOf`, `pageCountOf`, `demoLocation`, `demoTimeLeft`, `pageFromFraction`, `pageStyle` dari `demo-layout.ts`.

- [ ] **Step 1: Pindahkan `savedChoice`.**
  - Buat `src/lib/words/saved-choice.ts` berisi tipe `SavedChoice` dan fungsi `savedChoice`, disalin persis dari `lookup.ts`. Import yang dibutuhkan: `MAX_MEANINGS`, `DictPos`, `LookupResult` dari `./types`.
  - File ini **tidak boleh** mengimpor `lookup.ts`, `@/lib/local/*`, atau `@/server/*`.
  - Di `lookup.ts`, ganti definisinya dengan re-export.
  - Pindahkan tes `savedChoice` yang ada di `src/lib/words/lookup.test.ts` (bila ada) ke `saved-choice.test.ts` dengan import dari `./saved-choice`. Bila tidak ada, tulis tes ini:

```ts
import { describe, expect, it } from "vitest"
import { savedChoice } from "./saved-choice"

const result = {
  word: "acknowledged",
  entries: [
    { headword: "acknowledge", pos: "verb" as const, meanings: ["mengakui", "membenarkan"] },
    { headword: "acknowledged", pos: "adj" as const, meanings: ["diakui"] },
  ],
  phrases: [],
  version: null,
}

describe("savedChoice", () => {
  it("keeps the base form with the meanings of its parts of speech", () => {
    expect(savedChoice(result, "acknowledged")).toEqual({
      headword: "acknowledge",
      pos: "verb",
      meanings: ["mengakui", "membenarkan"],
    })
  })
  it("prefers a phrase", () => {
    const phrase = { ...result, phrases: [{ headword: "in want of", meanings: ["membutuhkan"] }] }
    expect(savedChoice(phrase, "want").headword).toBe("in want of")
  })
  it("falls back to the word as tapped", () => {
    expect(savedChoice(null, "zzz")).toEqual({ headword: "zzz", pos: null, meanings: [] })
  })
})
```

- [ ] **Step 2: `demo-text.ts`.**
  - Ambil teks Bab 1 *Pride and Prejudice* dari Standard Ebooks (`https://standardebooks.org/ebooks/jane-austen/pride-and-prejudice/text/single-page`), lengkap sampai akhir bab.
  - Satu string per paragraf, tanpa markup, dengan tanda kutip dan em-dash seperti di sumber.
  - Hitung jumlah kata Bab 1 dan seluruh buku dari halaman yang sama (kata = `/[\p{L}\p{M}'’-]+/gu`), lalu tulis angkanya sebagai konstanta. Catat cara menghitungnya di komentar.

```ts
// Chapter 1 of Pride and Prejudice (Jane Austen, 1813), public domain, text from
// Standard Ebooks. The word counts come from the same edition and feed the
// footer's progress, so the demo's percentages are the book's real ones.
export const DEMO_TITLE = "Pride and Prejudice"
export const DEMO_AUTHOR = "Jane Austen"
export const DEMO_CHAPTER = "Bab 1"
/** Words per minute for the demo's "lagi di bab ini". */
export const DEMO_WPM = 200
export const CHAPTER_WORDS = 0 // measured value
export const BOOK_WORDS = 0 // measured value
export const DEMO_PARAGRAPHS: ReadonlyArray<string> = [
  "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
  // … the rest of chapter 1, one string per paragraph
]
```

- [ ] **Step 3: Tes `demo-layout` (gagal).** `src/components/landing/demo-layout.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import { DEFAULT_READER_SETTINGS, THEME_COLORS } from "@/lib/reader-settings"
import {
  demoLocation,
  demoTimeLeft,
  pageCountOf,
  pageFromFraction,
  pageStyle,
  segmentsOf,
} from "./demo-layout"

describe("segmentsOf", () => {
  it("returns the plain text without decorations", () => {
    expect(segmentsOf("abc", [])).toEqual([{ start: 0, end: 3, text: "abc", marks: [] }])
  })
  it("splits at every boundary and stacks overlapping marks", () => {
    const segments = segmentsOf("It is a truth", [
      { start: 0, end: 5, kind: "highlight", id: "h1", color: "yellow" },
      { start: 3, end: 7, kind: "saved" },
    ])
    expect(segments.map((s) => [s.text, s.marks.map((m) => m.kind)])).toEqual([
      ["It ", ["highlight"]],
      ["is", ["highlight", "saved"]],
      [" a", ["saved"]],
      [" truth", []],
    ])
  })
  it("clamps decorations to the text and ignores empty ones", () => {
    expect(segmentsOf("ab", [{ start: 1, end: 9, kind: "active" }, { start: 1, end: 1, kind: "saved" }]))
      .toEqual([
        { start: 0, end: 1, text: "a", marks: [] },
        { start: 1, end: 2, text: "b", marks: [{ start: 1, end: 2, kind: "active" }] },
      ])
  })
})

describe("pages", () => {
  it("counts pages of a column layout", () => {
    expect(pageCountOf(1000, 300, 20)).toBe(4) // 1000 / 320, rounded up
    expect(pageCountOf(0, 300, 20)).toBe(1)
  })
  it("maps a page to the book's fraction and back", () => {
    const location = demoLocation(0, 4, { chapterWords: 1000, bookWords: 100000 })
    expect(location.fraction).toBeCloseTo(0.0025) // first page ends 1/4 into chapter 1
    expect(location.chapter).toBe("Bab 1")
    expect(pageFromFraction(location.fraction, 4, { chapterWords: 1000, bookWords: 100000 })).toBe(0)
    expect(pageFromFraction(0.5, 4, { chapterWords: 1000, bookWords: 100000 })).toBe(3)
  })
  it("says the minutes left in the chapter and the book", () => {
    expect(demoTimeLeft(1, 4, { chapterWords: 1000, bookWords: 100000, wpm: 200 })).toEqual({
      chapter: 2.5, // half the chapter, 500 words
      book: 497.5,
    })
  })
})

describe("pageStyle", () => {
  it("turns the settings into the page's CSS variables", () => {
    const style = pageStyle({ ...DEFAULT_READER_SETTINGS, theme: "dark", fontSize: 120 })
    expect(style["--demo-bg"]).toBe(THEME_COLORS.dark.background)
    expect(style["--demo-text"]).toBe(THEME_COLORS.dark.text)
    expect(style["--demo-font-size"]).toBe("120%")
    expect(style["--demo-line-height"]).toBe("1.5")
  })
})
```

- [ ] **Step 4:** jalankan `npx vitest run --maxWorkers=2 src/components/landing/demo-layout.test.ts src/lib/words/saved-choice.test.ts`. Diharapkan: demo-layout GAGAL (modul belum ada); saved-choice LULUS bila Step 1 benar.

- [ ] **Step 5: `demo-layout.ts`.**

```ts
import type { CSSProperties } from "react"
import type { HighlightColor } from "@/lib/annotations/types"
import { MARGIN_GAP, type ReaderSettings, THEME_COLORS } from "@/lib/reader-settings"
import type { ReaderLocation } from "@/components/reader/ReaderView"
import type { TimeLeft } from "@/components/reader/ReaderFooter"
import { DEMO_CHAPTER } from "./demo-text"

/** Something drawn over a span of a paragraph's text. */
export type Decoration =
  | { start: number; end: number; kind: "highlight"; id: string; color: HighlightColor }
  | { start: number; end: number; kind: "saved" }
  | { start: number; end: number; kind: "active" }

export type Segment = { start: number; end: number; text: string; marks: Array<Decoration> }

/** A paragraph cut at every decoration edge, each piece with the decorations over it. */
export function segmentsOf(text: string, decorations: ReadonlyArray<Decoration>): Array<Segment> {
  const marks = decorations
    .map((d) => ({ ...d, start: Math.max(0, d.start), end: Math.min(text.length, d.end) }))
    .filter((d) => d.end > d.start)
  const cuts = new Set([0, text.length])
  for (const d of marks) {
    cuts.add(d.start)
    cuts.add(d.end)
  }
  const points = [...cuts].sort((a, b) => a - b)
  const segments: Array<Segment> = []
  for (let i = 0; i < points.length - 1; i += 1) {
    const start = points[i]
    const end = points[i + 1]
    segments.push({
      start,
      end,
      text: text.slice(start, end),
      marks: marks.filter((d) => d.start <= start && d.end >= end),
    })
  }
  return segments
}

/** Pages of a column layout `scrollWidth` wide, each `pageWidth` plus `gap`. */
export function pageCountOf(scrollWidth: number, pageWidth: number, gap: number): number {
  return Math.max(1, Math.ceil(scrollWidth / (pageWidth + gap)))
}

type Book = { chapterWords: number; bookWords: number }

/** The footer's location at the end of `page` (0-based) of `pages`, in chapter 1. */
export function demoLocation(page: number, pages: number, book: Book): ReaderLocation {
  const fraction = (((page + 1) / pages) * book.chapterWords) / book.bookWords
  return {
    fraction,
    cfi: `demo-${page}`,
    chapter: DEMO_CHAPTER,
    chapterHref: null,
    section: 0,
    pageText: "",
    turned: true,
    atBookEnd: false,
    time: null,
  }
}

/** The page that shows `fraction` of the book; past chapter 1 is its last page. */
export function pageFromFraction(fraction: number, pages: number, book: Book): number {
  const inChapter = (fraction * book.bookWords) / book.chapterWords
  return Math.min(pages - 1, Math.max(0, Math.ceil(inChapter * pages) - 1))
}

/** Minutes left after `page` in the chapter and the book, at `wpm`. */
export function demoTimeLeft(page: number, pages: number, book: Book & { wpm: number }): TimeLeft {
  const read = ((page + 1) / pages) * book.chapterWords
  return {
    chapter: (book.chapterWords - read) / book.wpm,
    book: (book.bookWords - read) / book.wpm,
  }
}

/** The page's CSS variables for these settings (the same values readerCss uses in the app). */
export function pageStyle(settings: ReaderSettings): CSSProperties & Record<`--demo-${string}`, string> {
  const colors = THEME_COLORS[settings.theme]
  return {
    "--demo-bg": colors.background,
    "--demo-text": colors.text,
    "--demo-link": colors.link,
    "--demo-mark": colors.mark,
    "--demo-font-size": `${settings.fontSize}%`,
    "--demo-line-height": String(settings.lineHeight),
    "--demo-gap": MARGIN_GAP[settings.margin],
    "--demo-align": settings.align,
    "--demo-hyphens": settings.hyphenate ? "auto" : "manual",
  }
}
```

  Bila `demoLocation` atau `ReaderLocation` membutuhkan field yang tidak ada di daftar ini (tipe berubah), isi field itu dengan nilai netral (`null`/`false`) dan sebutkan di laporan.

- [ ] **Step 6:** jalankan tes Step 4 lagi dan `npx vitest run --maxWorkers=2 src/lib/words`. Diharapkan: LULUS.
- [ ] **Step 7:** prettier untuk file yang disentuh, lalu lint, tsc, check. Commit `feat(landing): pure helpers for the reader demo (text, layout, saved choice)`.

---

### Task 2: Data arti untuk semua kata demo

**Files:**
- Create: `src/components/landing/demo-words.ts`, `src/components/landing/demo-words.test.ts`
- Create: `scripts/build-landing-glosses.ts`, `src/components/landing/landing-glosses.json`
- Create: `src/components/landing/use-demo-lookup.ts`, `src/components/landing/use-demo-lookup.test.tsx`

**Interfaces:**
- Consumes: `DEMO_PARAGRAPHS` (Task 1); `nextWords`, `wordBounds` dari `@/lib/words/word-at`; `normalizeWord`, `isLookupWord` dari `@/lib/words/normalize`.
- Produces:
  - `demoWords(): Array<{ word: string; next: Array<string> }>`;
  - `glossKey(word: string, next: ReadonlyArray<string>): string`;
  - `type Glosses = Record<string, LookupResult>`;
  - `useDemoLookup(word: string | null, next: ReadonlyArray<string>): { state: WordLookupState; retry: () => void }`.

- [ ] **Step 1: Tes `demo-words` (gagal).**

```ts
import { describe, expect, it } from "vitest"
import glosses from "./landing-glosses.json"
import { demoWords, glossKey } from "./demo-words"

describe("demoWords", () => {
  it("lists every word of the demo with the words after it", () => {
    const words = demoWords()
    expect(words[0]).toEqual({ word: "it", next: ["is", "a"] })
    expect(words.some((w) => w.word === "acknowledged")).toBe(true)
  })
  it("has a dictionary answer for every word the demo can tap", () => {
    const missing = demoWords().filter((w) => !(glossKey(w.word, w.next) in glosses))
    expect(missing).toEqual([])
  })
})
```

  Catatan: `normalizeWord` menentukan bentuk persis kata (huruf kecil, apostrof). Sesuaikan ekspektasi `words[0]` dengan keluaran `normalizeWord` dan `nextWords` yang sebenarnya, lalu catat di laporan.

- [ ] **Step 2: `demo-words.ts`.**

```ts
import { isLookupWord, normalizeWord } from "@/lib/words/normalize"
import { nextWords } from "@/lib/words/word-at"
import { DEMO_PARAGRAPHS } from "./demo-text"

const TOKEN = /[\p{L}\p{M}'’-]+/gu

/** Every lookup the demo can make: each word with the words after it, as wordAt gives them. */
export function demoWords(): Array<{ word: string; next: Array<string> }> {
  const seen = new Set<string>()
  const words: Array<{ word: string; next: Array<string> }> = []
  for (const text of DEMO_PARAGRAPHS) {
    for (const match of text.matchAll(TOKEN)) {
      const word = normalizeWord(match[0])
      if (!isLookupWord(word)) continue
      const next = nextWords(text, match.index + match[0].length)
      const key = glossKey(word, next)
      if (seen.has(key)) continue
      seen.add(key)
      words.push({ word, next })
    }
  }
  return words
}

/** The JSON's key for a lookup. */
export function glossKey(word: string, next: ReadonlyArray<string>): string {
  return [word, ...next].join(" ")
}
```

  Pastikan batas kata `TOKEN` sama dengan `wordBounds` di `word-at.ts`. Bila `wordBounds` memotong kata berbeda (misalnya tanda hubung atau apostrof), pakai `wordBounds` per posisi dan catat di laporan.

- [ ] **Step 3: Script `scripts/build-landing-glosses.ts`.**
  - Ikuti pola `scripts/fill-dictionary.ts`: dijalankan dengan `node scripts/build-landing-glosses.ts --env dev`, memakai `connect()` dari `./dictionary-files.ts`, dan memakai `parseArgs`.
  - Untuk setiap `demoWords()`, panggil `supabase.rpc("lookup_word", { p_word: word, p_next: next })`, berurutan, dan simpan `result` di bawah `glossKey`.
  - Tulis `src/components/landing/landing-glosses.json` dengan kunci terurut dan `JSON.stringify(obj, null, 0)` + `\n`, lalu cetak jumlah kunci dan ukuran file.
  - Import `demo-words.ts` dengan path relatif `../src/components/landing/demo-words.ts`. Bila Node gagal karena alias `@/` di `demo-words.ts`, ganti import di `demo-words.ts` dan `demo-text.ts` dengan path relatif ke `src/lib/words/*.ts` (pola yang sama dengan `src/lib/words/types.ts`, yang bisa dijalankan Node apa adanya), lalu catat di laporan.
  - Catatan: `lookup_word` mencatat kata tanpa arti ke `dict_misses` di dev. Itu diterima.
  - Bila RPC ditolak untuk service role, berhenti dan laporkan NEEDS_CONTEXT.
  - Jalankan script, lalu commit JSON-nya. Bila `.env.local` tidak ada atau DB dev tidak bisa dihubungi, laporkan BLOCKED.

- [ ] **Step 4:** jalankan `npx vitest run --maxWorkers=2 src/components/landing/demo-words.test.ts`. Diharapkan: LULUS.

- [ ] **Step 5: Tes `useDemoLookup` (gagal).** `use-demo-lookup.test.tsx`:

```tsx
import { act, renderHook, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const load = vi.fn()
vi.mock("./demo-glosses-loader", () => ({ loadGlosses: () => load() }))

import { useDemoLookup } from "./use-demo-lookup"

const answer = { word: "fortune", entries: [], phrases: [], version: null }

describe("useDemoLookup", () => {
  beforeEach(() => load.mockReset())

  it("answers from the demo's dictionary", async () => {
    load.mockResolvedValue({ "fortune must be": answer })
    const { result } = renderHook(() => useDemoLookup("fortune", ["must", "be"]))
    expect(result.current.state.kind).toBe("loading")
    await waitFor(() => expect(result.current.state).toEqual({ kind: "result", result: answer }))
  })

  it("says a word it does not know has no meaning yet", async () => {
    load.mockResolvedValue({})
    const { result } = renderHook(() => useDemoLookup("zzz", []))
    await waitFor(() =>
      expect(result.current.state).toEqual({
        kind: "result",
        result: { word: "zzz", entries: [], phrases: [], version: null },
      })
    )
  })

  it("fails when the dictionary does not load, and tries again", async () => {
    load.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ "fortune": answer })
    const { result } = renderHook(() => useDemoLookup("fortune", []))
    await waitFor(() => expect(result.current.state.kind).toBe("failed"))
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.state.kind).toBe("result"))
  })
})
```

- [ ] **Step 6: Implementasi.**
  - `src/components/landing/demo-glosses-loader.ts`:

```ts
import type { LookupResult } from "@/lib/words/types"

export type Glosses = Record<string, LookupResult>

let loading: Promise<Glosses> | null = null

/** The demo's dictionary, loaded once after the page shows; a failure can be tried again. */
export function loadGlosses(): Promise<Glosses> {
  loading ??= import("./landing-glosses.json").then((m) => m.default as Glosses)
  loading.catch(() => {
    loading = null
  })
  return loading
}
```

  - `use-demo-lookup.ts`:

```ts
import { useEffect, useState } from "react"
import type { WordLookupState } from "@/components/reader/useWordLookup"
import { loadGlosses } from "./demo-glosses-loader"
import { glossKey } from "./demo-words"

/** The demo's word lookup: the same states as the reader's, from static data. */
export function useDemoLookup(
  word: string | null,
  next: ReadonlyArray<string>
): { state: WordLookupState; retry: () => void } {
  const key = word === null ? null : glossKey(word, next)
  const [attempt, setAttempt] = useState(0)
  const [done, setDone] = useState<{ key: string; attempt: number; state: WordLookupState } | null>(null)

  useEffect(() => {
    if (word === null || key === null) return
    let live = true
    loadGlosses().then(
      (glosses) => {
        if (!live) return
        const result = glosses[key] ?? glosses[word] ?? { word, entries: [], phrases: [], version: null }
        setDone({ key, attempt, state: { kind: "result", result } })
      },
      () => {
        if (live) setDone({ key, attempt, state: { kind: "failed" } })
      }
    )
    return () => {
      live = false
    }
  }, [word, key, attempt])

  const current = done && done.key === key && done.attempt === attempt ? done.state : null
  return {
    state: current ?? { kind: "loading", slow: false },
    retry: () => setAttempt((count) => count + 1),
  }
}
```

  `useWordLookup.ts` hanya mengekspor tipe yang dipakai di sini (`import type`), jadi `lookup.ts` tidak ikut termuat.

- [ ] **Step 7:** jalankan `npx vitest run --maxWorkers=2 src/components/landing`. Diharapkan: LULUS. Lalu prettier (bukan untuk JSON hasil script, kecuali `npm run check` memeriksanya), lint, tsc, check.
- [ ] **Step 8:** commit `feat(landing): a static dictionary for every word of the demo`.

---

### Task 3: Props pratinjau di komponen reader

**Files:**
- Modify: `src/components/reader/ReaderToolbar.tsx`, `src/components/reader/ReaderToolbar.test.tsx`
- Modify: `src/components/reader/ReaderSettingsPanel.tsx`, `src/components/reader/ReaderSettingsPanel.test.tsx`
- Modify: `src/components/reader/reader-fonts.ts`: tambah `export` pada objek `FONT_FILES` dengan nama ekspor `READER_FONT_FILES` (`export const READER_FONT_FILES = FONT_FILES`). Perilaku `loadReaderFonts` tidak berubah.

**Interfaces:**
- Produces:
  - `ReaderToolbar` props opsional `preview?: boolean`. Bila `true`: tombol kembali dirender sebagai `<Button disabled aria-label="Kembali ke rak">` (bukan `Link`), dan tombol bookmark serta "Daftar isi dan anotasi" `disabled`. Tombol "Tampilan" tetap aktif.
  - `ReaderSettingsPanel` props opsional `allowSpread?: boolean` (default `true`). Bila `false`, grup "Dua halaman" tidak dirender.
  - `READER_FONT_FILES: FontSources`.

- [ ] **Step 1: Tes (gagal).**
  - Tambahkan ke `ReaderToolbar.test.tsx`: render dengan `preview`. Harapannya:
    - tidak ada link "Kembali ke rak";
    - tombol "Kembali ke rak", "Bookmark halaman ini", dan "Daftar isi dan anotasi" disabled;
    - tombol "Tampilan" tidak disabled dan memanggil `onSettings` saat diklik.
  - Tambahkan ke `ReaderSettingsPanel.test.tsx`: buat lingkungan layar lebar dengan cara yang sudah dipakai tes itu untuk grup "Dua halaman". Lalu render `allowSpread={false}` dengan `flow: "paginated"`, dan pastikan grup bernama "Dua halaman" tidak ada.
- [ ] **Step 2:** jalankan kedua file tes. Diharapkan: tes baru GAGAL, tes lama LULUS.
- [ ] **Step 3:** implementasi sesuai Interfaces. Tambahkan JSDoc pendek ("The landing's preview: only Tampilan works").
- [ ] **Step 4:** jalankan `npx vitest run --maxWorkers=2 src/components/reader`. Diharapkan: semua LULUS. Prettier, lint, tsc, check.
- [ ] **Step 5:** commit `refactor(reader): preview props for the landing's reader demo`.

---

### Task 4: Halaman demo dan ketuk kata

**Files:**
- Create: `src/components/landing/DemoPage.tsx`
- Create: `src/components/landing/ReaderDemo.tsx`, `src/components/landing/ReaderDemo.test.tsx`
- Modify: `src/styles.css` (blok baru `.landing-reader*` di akhir file; jangan prettier)

**Interfaces:**
- Consumes:
  - Task 1: `segmentsOf`, `pageCountOf`, `demoLocation`, `demoTimeLeft`, `pageFromFraction`, `pageStyle`, `DEMO_*`, `savedChoice`;
  - Task 2: `useDemoLookup`;
  - Task 3: `ReaderToolbar preview`, `READER_FONT_FILES`;
  - dari aplikasi: `wordAt` (`@/lib/words/word-at`), `tapAction`, `swipeVelocity`, `keyMove` (`@/components/reader/reader-input`), `WordPopup`, `ReaderFooter`, `DEFAULT_READER_SETTINGS`.
- Produces:
  - `DemoPage` props:
    - `paragraphs: ReadonlyArray<string>`;
    - `decorations: ReadonlyArray<ReadonlyArray<Decoration>>` (per paragraf);
    - `settings: ReaderSettings`;
    - `page: number`;
    - `onPages(count: number): void`;
    - `onTurn(move: "prev" | "next"): void`;
    - `onTapWord(hit: WordHit, rect: WordRect): void`;
    - `onTapHighlight(id: string, hit: WordHit | null, rect: WordRect): void`;
    - `onSelect(): void`;
    - `hitTest?: (doc: Document, x: number, y: number) => WordHit | null` (default `wordAt`).
  - `ReaderDemo` tanpa props, dengan keadaan `saved: Record<string, Array<string>>` (headword → bentuk yang diketuk) dan ajakan.

- [ ] **Step 1: Tes `ReaderDemo` (gagal).**
  - Mock `./demo-glosses-loader` agar `loadGlosses` mengembalikan `{ "acknowledged that a": acknowledgedResult }`. Sesuaikan kuncinya dengan `glossKey` untuk kemunculan pertama "acknowledged" di teks.
  - Mock `@tanstack/react-router` `Link` seperti di `LandingPage.test.tsx`.
  - Teruskan `hitTest` lewat props uji: `ReaderDemo` menerima props internal opsional `hitTest` yang diteruskan ke `DemoPage`, karena jsdom tidak punya `caretPositionFromPoint`.

```tsx
it("opens a word's meaning, saves it and invites to sign up", async () => {
  render(<ReaderDemo hitTest={fakeHit("acknowledged", ["that", "a"])} openFirst={false} />)
  fireEvent.click(screen.getByRole("region", { name: "Contoh halaman baca" }).querySelector(".landing-reader-page")!, { clientX: 200, clientY: 100 })
  expect(await screen.findByText("mengakui, membenarkan")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
  expect(screen.getByRole("button", { name: "Tersimpan" })).toHaveAttribute("aria-pressed", "true")
  expect(screen.getByText(/1 kata tersimpan/)).toBeInTheDocument()
  expect(screen.getByRole("link", { name: "Buat ruang baca" })).toHaveAttribute("href", "/register")
})

it("shows the toolbar and the footer of the reader", () => {
  render(<ReaderDemo hitTest={() => null} openFirst={false} />)
  expect(screen.getByRole("heading", { name: "Pride and Prejudice" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Daftar isi dan anotasi" })).toBeDisabled()
  expect(screen.getByLabelText("Bab saat ini")).toHaveTextContent("Bab 1")
})

it("turns the page with the arrow keys", () => {
  render(<ReaderDemo hitTest={() => null} openFirst={false} pagesForTest={3} />)
  const page = screen.getByRole("region", { name: "Contoh halaman baca" })
  const before = screen.getByLabelText("Posisi baca").textContent
  fireEvent.keyDown(page, { key: "ArrowRight" })
  expect(screen.getByLabelText("Posisi baca").textContent).not.toBe(before)
})
```

  Tulis helper `fakeHit(word, next)` di file tes. Helper ini mengembalikan `WordHit` dengan `range` dari `document.createRange()` dan `sentence` berupa paragraf pertama. Props uji `hitTest`, `openFirst`, dan `pagesForTest` didokumentasikan di JSDoc sebagai "for tests". `pagesForTest` memaksa jumlah halaman karena jsdom tidak mengukur kolom.

- [ ] **Step 2:** jalankan. Diharapkan: GAGAL.

- [ ] **Step 3: `DemoPage.tsx`.**
  - **Markup:**
    - elemen luar `div.landing-reader-viewport` dengan `style={pageStyle(settings)}`, `data-theme={settings.theme}`, dan `data-flow={settings.flow}`;
    - di dalamnya `div.landing-reader-page` berisi `<p data-paragraph={i}>` per paragraf;
    - per segmen `segmentsOf(...)`, render `<span>` dengan `data-highlight={id}` dan `className` dari jenis tanda: `landing-mark-highlight landing-mark-{color}`, `landing-mark-saved`, `landing-mark-active`. Segmen tanpa tanda dirender sebagai teks polos.
  - **Mode `paginated`:**
    - `.landing-reader-page` memakai `column-width` = lebar viewport dan `column-gap` = `var(--demo-gap)` dari lebar;
    - tinggi tetap sama dengan viewport;
    - halaman digeser dengan `transform: translateX(calc(-1 * page * (100% + gap)))`;
    - `ResizeObserver` pada viewport memanggil `onPages(pageCountOf(page.scrollWidth, viewport.clientWidth, gapPx))`.
  - **Mode `scrolled`:** viewport `overflow-y: auto`, tanpa kolom, dan `onPages(1)`.
  - **Input:**
    - `onClick` di viewport, berurutan:
      1. bila ada seleksi tidak kosong, abaikan (`window.getSelection()?.isCollapsed === false`);
      2. bila target ada di dalam `[data-highlight]`, panggil `onTapHighlight(id, hitTest(document, x, y), rectOf(event))`;
      3. selain itu, `hit = hitTest(document, x, y)`; bila ada, panggil `onTapWord(hit, rect dari hit.range.getBoundingClientRect())`;
      4. bila tidak ada kata, `tapAction(x, left, width)` di mode halaman: `"left"` → `onTurn("prev")`, `"right"` → `onTurn("next")`.
    - Geser: `pointerdown`/`pointerup` dengan `swipeVelocity(dx, dy)`. Hasil `1` → `"next"`, `-1` → `"prev"`.
    - `onKeyDown`: `keyMove(key, shiftKey)`. `"left"`/`"prev"` → prev, `"right"`/`"next"` → next, lalu `preventDefault`.
    - `onPointerUp`/`onKeyUp` memanggil `onSelect()`, supaya `ReaderDemo` bisa membaca seleksi.
  - Viewport adalah `role="region"` dengan `aria-label="Contoh halaman baca"` dan `tabIndex={0}`.
  - Font: render `<style>` berisi `@font-face` untuk `READER_FONT_FILES[settings.font]` (regular/bold/italic, `font-display: swap`). Pakai `font-family: "<family>", <fallback>` lewat variabel `--demo-font`. Font hanya diunduh browser saat dipakai.

- [ ] **Step 4: `ReaderDemo.tsx` (bagian kata dan halaman).**
  - Keadaan:
    - `settings` (default `DEFAULT_READER_SETTINGS`);
    - `page` dan `pages`;
    - `tap: (WordTap & { paragraph: number; start: number; end: number }) | null`;
    - `saved: Record<string, Array<string>>`;
    - `counts` untuk ajakan.
  - **Lookup:** `const lookup = useDemoLookup(tap?.word ?? null, tap?.next ?? [])`, lalu `choice = savedChoice(result, tap.word)`. `saved` true bila `choice.headword` ada di keadaan.
  - **`onToggleSave`:** tambah `{ [headword]: [headword, tap.word] }` (bentuk unik) atau hapus key itu.
  - **Dekorasi per paragraf:**
    - `saved`: `findSavedSpans(text, savedFormsOf(saved))` dari `@/lib/words/saved-marks`. Fungsi murni, tanpa Custom Highlight API;
    - `active`: rentang kata yang sedang terbuka.
  - **Offset paragraf untuk `tap`:**
    - Cari `p[data-paragraph]` terdekat dari `hit.range.startContainer`.
    - Hitung offset dengan range dari awal paragraf ke `hit.range.start`, lalu `toString().length`.
    - Tulis sebagai fungsi kecil `offsetIn(paragraph: Element, node: Node, offset: number): number` di `demo-highlights.ts`. File ini dibuat di task ini dan diisi lagi di Task 5.
  - **Toolbar:** `<ReaderToolbar preview title={DEMO_TITLE} hidden={false} syncStatus="idle" bookmarked={false} onBookmark={noop} onToc={noop} onSettings={() => setSettingsOpen(true)} />`. Sesuaikan nilai `syncStatus` dengan tipe `SyncStatus` yang ada.
  - **Footer:** `<ReaderFooter hidden={false} location={demoLocation(page, pages, BOOK)} timeLeft={demoTimeLeft(page, pages, {...BOOK, wpm: DEMO_WPM})} onSeek={(f) => setPage(pageFromFraction(f, pages, BOOK))} />`.
  - **`WordPopup`:** sama seperti di `read.$bookId.tsx`, dengan `finalFocus` mengembalikan elemen viewport.
  - **Pembukaan:**
    - Bila `openFirst` (default `true`) dan layar lebar (`useWideScreen()`), setelah mount buka tap untuk kemunculan pertama "acknowledged". Rect-nya diambil dari span hasil cari teks di paragraf pertama lewat range DOM.
    - Di HP, tampilkan `<p className="landing-reader-hint">Ketuk kata mana saja</p>` sampai ketukan pertama.
  - **Ajakan:**
    - Bila `savedCount + highlightCount > 0`, render `<p className="landing-reader-nudge">` dengan teks "{n} kata tersimpan" dan/atau "{m} sorotan", digabung " · ", lalu " — " dan `<Link to="/register">Buat ruang baca</Link>` dengan akhiran " untuk menyimpannya".
    - Ajakan berada di luar region halaman.
  - Wrapper luar: `<section className="landing-reader" aria-label="Demo Glosa">`.

- [ ] **Step 5: CSS `.landing-reader*`** di akhir `src/styles.css`.
  - **Jendela:**
    - sudut membulat, bayangan seperti kartu lain di landing;
    - tinggi tetap: desktop ±28rem, HP ±26rem;
    - `position: relative` supaya `.reader-bar` (absolute) duduk di atas dan bawah jendela;
    - `.reader-bar` di dalam jendela memakai warna yang sudah ada, tanpa aturan baru kecuali diperlukan agar terbaca.
  - **Viewport:**
    - padding atas dan bawah memberi ruang untuk toolbar dan footer;
    - `background: var(--demo-bg); color: var(--demo-text)`;
    - font-size, line-height, text-align, dan hyphens dari variabel.
  - **Tanda:**
    - `.landing-mark-saved { text-decoration: underline dotted 2px var(--demo-link) }`;
    - `.landing-mark-active { background: var(--demo-mark) }`;
    - `.landing-mark-highlight.landing-mark-yellow { background: color-mix(in srgb, #f5d000 35%, transparent) }`, juga untuk green/blue/pink dengan warna dari `HIGHLIGHT_FILL` (`src/lib/annotations/draw.ts`). Tuliskan nilainya; jangan import di CSS.
  - **Animasi geser halaman:** `transition: transform 0.3s cubic-bezier(0.22, 0.8, 0.24, 1)`, dan `none` di bawah `@media (prefers-reduced-motion: reduce)`.
  - Layout hero: kolom kanan memakai `.landing-reader` di tempat `.landing-book`. Ubah grid hero hanya bila perlu.

- [ ] **Step 6:** jalankan `npx vitest run --maxWorkers=2 src/components/landing`. Diharapkan: LULUS.
- [ ] **Step 7:** prettier (TSX), lint, tsc, check. Commit `feat(landing): the reader demo's page, word taps and Simpan`.

---

### Task 5: Sorot, catatan, salin, kartu kutipan, pengaturan

**Files:**
- Modify: `src/components/landing/demo-highlights.ts` (+ `demo-highlights.test.ts`), `ReaderDemo.tsx`, `ReaderDemo.test.tsx`
- Create: `public/landing/pride-and-prejudice-cover.jpg`

**Interfaces:**
- Consumes: Task 4 (`ReaderDemo`, `DemoPage`, `offsetIn`); `SelectionMenu` + `TextSelection`, `AnnotationPopup` + `HighlightTap`, `NoteEditor`, `ReaderSettingsPanel allowSpread`, `QuoteCardDialog`, `Annotation`, `HighlightColor`, dan `endRect`/`rectAt` dari `@/lib/annotations/selection`.
- Produces:
  - `type DemoHighlight = { id: string; color: HighlightColor; note: string; text: string; parts: Array<{ paragraph: number; start: number; end: number }> }`;
  - `partsOfRange(paragraphs: ReadonlyArray<Element>, range: Range): DemoHighlight["parts"]`;
  - `highlightDecorations(highlights: ReadonlyArray<DemoHighlight>, paragraph: number): Array<Decoration>`;
  - `asAnnotation(h: DemoHighlight): Annotation`.

- [ ] **Step 1: Tes `demo-highlights` (gagal).**

```ts
import { describe, expect, it } from "vitest"
import { asAnnotation, highlightDecorations, offsetIn, partsOfRange } from "./demo-highlights"

function paragraphs(...texts: Array<string>) {
  const root = document.createElement("div")
  for (const [i, text] of texts.entries()) {
    const p = document.createElement("p")
    p.dataset.paragraph = String(i)
    const a = document.createElement("span")
    a.textContent = text.slice(0, 3)
    p.append(a, document.createTextNode(text.slice(3)))
    root.append(p)
  }
  document.body.append(root)
  return [...root.querySelectorAll("p")]
}

describe("demo highlights", () => {
  it("measures offsets across the spans of a paragraph", () => {
    const [p] = paragraphs("It is a truth")
    expect(offsetIn(p, p.lastChild!, 2)).toBe(5)
  })
  it("cuts a selection into a part per paragraph", () => {
    const ps = paragraphs("It is a truth", "However little known")
    const range = document.createRange()
    range.setStart(ps[0].lastChild!, 3) // "It is| a truth"
    range.setEnd(ps[1].firstChild!.firstChild!, 3) // "How|ever"
    expect(partsOfRange(ps, range)).toEqual([
      { paragraph: 0, start: 6, end: 13 },
      { paragraph: 1, start: 0, end: 3 },
    ])
  })
  it("draws a highlight only in its paragraphs", () => {
    const h = { id: "h1", color: "pink" as const, note: "", text: "x", parts: [{ paragraph: 1, start: 0, end: 3 }] }
    expect(highlightDecorations([h], 0)).toEqual([])
    expect(highlightDecorations([h], 1)).toEqual([{ start: 0, end: 3, kind: "highlight", id: "h1", color: "pink" }])
  })
  it("passes for an annotation in the reader's popups", () => {
    const a = asAnnotation({ id: "h1", color: "green", note: "catatan", text: "truth", parts: [] })
    expect(a).toMatchObject({ id: "h1", kind: "highlight", color: "green", note: "catatan", excerpt: "truth", deletedAt: null })
  })
})
```

- [ ] **Step 2:** jalankan. Diharapkan: GAGAL.

- [ ] **Step 3: Implementasi `demo-highlights.ts`.**

```ts
import type { Annotation, HighlightColor } from "@/lib/annotations/types"
import type { Decoration } from "./demo-layout"

export type DemoHighlight = {
  id: string
  color: HighlightColor
  note: string
  text: string
  parts: Array<{ paragraph: number; start: number; end: number }>
}

/** Characters from the start of a paragraph to (node, offset) inside it. */
export function offsetIn(paragraph: Element, node: Node, offset: number): number {
  const range = document.createRange()
  range.setStart(paragraph, 0)
  range.setEnd(node, offset)
  return range.toString().length
}

/** A selection as a part per paragraph it touches. */
export function partsOfRange(paragraphs: ReadonlyArray<Element>, range: Range): DemoHighlight["parts"] {
  const parts: DemoHighlight["parts"] = []
  for (const p of paragraphs) {
    if (!range.intersectsNode(p)) continue
    const index = Number((p as HTMLElement).dataset.paragraph)
    const length = p.textContent?.length ?? 0
    const start = p.contains(range.startContainer) ? offsetIn(p, range.startContainer, range.startOffset) : 0
    const end = p.contains(range.endContainer) ? offsetIn(p, range.endContainer, range.endOffset) : length
    if (end > start) parts.push({ paragraph: index, start, end })
  }
  return parts
}

export function highlightDecorations(highlights: ReadonlyArray<DemoHighlight>, paragraph: number): Array<Decoration> {
  return highlights.flatMap((h) =>
    h.parts
      .filter((part) => part.paragraph === paragraph)
      .map((part) => ({ start: part.start, end: part.end, kind: "highlight" as const, id: h.id, color: h.color }))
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
```

  Bila `Annotation` punya field lain, isi dengan nilai netral dan catat di laporan.

- [ ] **Step 4: Tes `ReaderDemo` tambahan (gagal), di `ReaderDemo.test.tsx`.**
  - Seleksi:
    1. buat seleksi jsdom atas teks paragraf pertama (`window.getSelection().addRange(...)`);
    2. picu `pointerup` di halaman;
    3. klik menu "Sorot". Pakai nama tombol dari `SelectionMenu.tsx`; baca file itu untuk label persisnya;
    4. harapkan ada `[data-highlight]` di halaman dan ajakan "1 sorotan".
  - Klik span sorotan → `AnnotationPopup` terbuka. Klik hapus (label dari `AnnotationPopup.tsx`) → `[data-highlight]` hilang.
  - "Catatan" dari menu seleksi → dialog `NoteEditor` terbuka. Ketik "penting", lalu tutup → sorotan menyimpan catatan. Periksa lewat `AnnotationPopup` yang dibuka lagi. Tunjukkan dengan label atau teks yang dipakai `AnnotationPopup` untuk catatan.
  - "Tampilan" → panel pengaturan terbuka. Klik tema "Gelap" → viewport ber-`data-theme="dark"`.
  - "Bagikan" → `QuoteCardDialog` dimuat lazy. Mock `@/components/reader/QuoteCardDialog` dengan komponen palsu yang merender `quote`, lalu harapkan teks kutipan tampil.

- [ ] **Step 5: Implementasi di `ReaderDemo.tsx`.**
  - **Keadaan:**
    - `selection: TextSelection | null` (dari `onSelect`: `selectedRange(document)` dari `@/lib/annotations/selection`, hanya bila range ada di dalam halaman demo; `rect` dari `endRect(range)`; `cfi` = `"demo-selection"`);
    - `highlights: Array<DemoHighlight>`;
    - `marked: HighlightTap | null`;
    - `noteFor: string | null` (id sorotan);
    - `sharing: string | null`;
    - `settingsOpen`;
    - `notice: string | null`.
  - **Aksi `SelectionMenu`:**
    - Sorot: `partsOfRange(paragraphEls, range)` → sorotan baru `{ id: crypto.randomUUID(), color: "yellow", note: "", text }`, lalu hapus seleksi DOM.
    - Catatan: sama seperti Sorot, lalu `setNoteFor(id)`.
    - Salin: `navigator.clipboard.writeText(text)`. Bila gagal, `setNotice("Tidak bisa menyalin")`.
    - Bagikan: `setSharing(text)`.
  - **`AnnotationPopup`:**
    - `onColor` ganti warna;
    - `onNote` → `setNoteFor`;
    - `onDelete` hapus;
    - `onMeaning` membuka `WordPopup` untuk `marked.word` bila ada;
    - `onShare` → `setSharing(h.text)`.
  - **`NoteEditor`:** `annotation={noteFor ? asAnnotation(h) : null}`, dan `onClose(note)` menyimpan catatan.
  - **`ReaderSettingsPanel`:** `allowSpread={false}`; `onChange` menggabungkan patch ke `settings`, lalu `setPage(0)` bila `flow` atau ukuran berubah.
  - **`QuoteCardDialog`:**
    - `const QuoteCard = lazy(() => import("@/components/reader/QuoteCardDialog").then((m) => ({ default: m.QuoteCardDialog })))`, dirender di dalam `<Suspense fallback={null}>` dan error boundary kecil;
    - bila gagal: `setNotice("Kartu kutipan tidak bisa dibuka")` dan `setSharing(null)`;
    - props:
      - `book={{ id: "demo", title: DEMO_TITLE, author: DEMO_AUTHOR, finished: false, finishDeclined: false }}`;
      - `savedForms={savedFormsOf(saved)}`;
      - `loadCover={() => fetch("/landing/pride-and-prejudice-cover.jpg").then((r) => (r.ok ? r.blob() : null)).catch(() => null)}`;
      - `lookup={demoLookupOnce}`: fungsi `(word) => loadGlosses().then((g) => ({ kind: "result", result: g[word] ?? { word, entries: [], phrases: [], version: null } }), () => ({ kind: "failed" }))`, ditulis di `use-demo-lookup.ts` dan diekspor.
  - **`notice`:** `<output className="landing-reader-notice">` yang hilang setelah 4 detik.
  - **Sampul:** unduh `https://standardebooks.org/ebooks/jane-austen/pride-and-prejudice/downloads/cover.jpg` (CC0) ke `public/landing/pride-and-prejudice-cover.jpg`. Kecilkan ke lebar ±600 px bila lebih besar, memakai alat yang sudah ada di repo (mis. sharp lewat skrip node yang ada) atau biarkan apa adanya bila < 200 KB. Catat ukurannya di laporan.
  - **Precache:** pastikan `scripts/build-sw.mjs` tidak mem-precache `landing/pride-and-prejudice-cover.jpg`. Tambahkan pola ke `SKIP` seperti `og-landing.jpg`.

- [ ] **Step 6:** jalankan `npx vitest run --maxWorkers=2 src/components/landing src/components/reader`. Diharapkan: LULUS.
- [ ] **Step 7:** prettier, lint, tsc, check. Commit `feat(landing): highlights, notes, quote cards and settings in the reader demo`.

---

### Task 6: Pasang di hero, buang buku 3D, E2E

**Files:**
- Modify: `src/components/landing/LandingHero.tsx` (`<BookDemo />` → `<ReaderDemo />`)
- Delete: `src/components/landing/BookDemo.tsx`, `BookDemo.test.tsx`, `use-book-tilt.ts`, `landing-demo.ts`, `landing-demo.test.ts`
- Modify: `src/styles.css` (hapus blok `.landing-book*`, `.landing-page*` milik buku, `.landing-gloss*`, dan aturan miring/melayang buku; jangan sentuh blok `.landing-reader*`); `src/components/landing/LandingPage.test.tsx`; `e2e/landing.spec.ts`
- Check: `src/components/landing/LandingSections.tsx`. Bila teks "Cara kerja" menyebut buku 3D atau "buku di atas", sesuaikan sehingga tetap benar. Bila tidak menyebut, biarkan.

**Interfaces:**
- Consumes: `ReaderDemo` (Task 4–5).

- [ ] **Step 1:** ganti import dan render di `LandingHero.tsx`, lalu hapus file-file lama.
  - Cari sisa referensi: `rg "BookDemo|landing-demo|use-book-tilt|landing-book|landing-gloss" src e2e`. Hasilnya harus kosong, kecuali CSS `.landing-reader*`.
  - `WordCredit` tetap ada (dipakai `WordPopup`).
- [ ] **Step 2: E2E (ubah dulu, lalu jalankan).** Di `e2e/landing.spec.ts`, ganti tes demo buku dengan:
  - **Desktop:**
    1. kotak arti "acknowledged" sudah terbuka saat dimuat;
    2. tutup dengan Escape;
    3. ketuk kata "fortune" (pakai `page.getByText` dalam region "Contoh halaman baca", lalu klik pada posisi kata lewat `boundingBox` dari locator span/teks; atau evaluasi `document.createRange` untuk mendapat rect kata, lalu `page.mouse.click`);
    4. arti tampil → Simpan → teks "1 kata tersimpan" tampil.
  - **HP:**
    1. petunjuk "Ketuk kata mana saja" tampil;
    2. ketuk kata → bottom sheet arti tampil.
  - **Sorot:**
    1. pilih teks dengan `page.mouse` (down–move–up) di atas satu baris;
    2. klik menu sorot → `[data-highlight]` tampil → teks "1 sorotan".
  - **Pindah halaman:** catat "Posisi baca", tekan `ArrowRight` saat region terfokus, lalu pastikan nilainya berubah.
  - **Tema:** "Tampilan" → "Gelap" → region punya `data-theme="dark"`.
  - **Kartu kutipan:** sorot → menu "Bagikan" → dialog kartu kutipan terbuka. Cari dialog dengan nama dari `QuoteCardDialog`.
  - **Tanpa server:** di semua tes demo, catat permintaan, lalu pastikan tidak ada URL yang mengandung `/_serverFn`.
  - **Muatan awal:** tes muatan awal yang sudah ada (tanpa `.glb`/stage/Room3D) diperluas. Saat `/` dimuat tanpa interaksi, tidak ada permintaan chunk `QuoteCardDialog` (pola nama chunk dari build; di dev, pola modul `/QuoteCardDialog`).
  - Pertahankan semua tes landing lain (link, legal, explore).
- [ ] **Step 3:** jalankan unit `npx vitest run --maxWorkers=2 src/components/landing src/components/reader src/lib/wording.test.ts`, lalu E2E `npx playwright test e2e/landing.spec.ts --project=desktop --project=mobile --workers=2` (port check dulu). Diharapkan: LULUS.
- [ ] **Step 4: Cek visual.**
  - Ambil screenshot dengan skrip sementara di luar repo: desktop 1440×900 dan HP 390×844. Tampilkan hero dengan kotak arti terbuka, menu seleksi, panel pengaturan, dan tema gelap.
  - Lihat gambarnya (Read). Perbaiki CSS bila:
    - toolbar atau footer menutupi teks;
    - kotak arti terpotong;
    - kontras judul hero turun;
    - jendela baca menutupi tombol hero di HP.
  - Catat temuan di laporan.
- [ ] **Step 5:** `npm run build`, lalu periksa log sw: cover dan og tidak di-precache, LAZY tetap 20 file. Lalu prettier (TS/TSX), lint, tsc, check.
- [ ] **Step 6:** commit `feat(landing): the reader demo replaces the 3D book in the hero`.

---

### Task 7: Verifikasi akhir

**Files:** hanya bila ada tes lain yang rusak. Laporkan setiap file yang diubah.

- [ ] **Step 1:** jalankan `npx vitest run --maxWorkers=2` (PowerShell), `npm run lint`, `npx tsc --noEmit`, `npm run check`, `npm run build`, `npx playwright test --project=desktop --project=mobile --project=offline --workers=2`, dan `npx playwright test --project=lobby-3d --no-deps --workers=1`. Diharapkan: semua LULUS (skip yang memang sengaja dicatat).
- [ ] **Step 2: Muatan awal.**
  - Build, lalu preview. Buka `/` di viewport HP dengan Playwright, dan tunggu service worker aktif.
  - Pastikan tidak ada permintaan ke `.glb`, chunk stage, Room3D, `QuoteCardDialog`, atau JSON glosses sebelum interaksi, kecuali JSON yang memang dimuat setelah halaman tampil. Catat kapan JSON dimuat.
  - Ketuk satu kata, lalu pastikan arti tampil dari JSON tanpa `/_serverFn`.
- [ ] **Step 3:** commit perbaikan tes bila ada: `test(landing): ...`.
- [ ] **Step 4: Daftar cek pemilik** (dilaporkan, tidak dikerjakan agen):
  - di HP: ketuk kata, Simpan, seleksi teks sentuh, sorot, kartu kutipan, geser halaman;
  - di desktop: tampilan jendela di samping judul, kotak arti contoh, dan tema gelap;
  - teks ajakan dan petunjuk sudah enak dibaca.
