# Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti halaman `/` untuk tamu dengan landing page: demo ketuk kata di buku (3D dari CSS di desktop, datar di HP), ruang baca 3D yang bisa dijelajahi, bagian penjelasan, serta pembaruan Privasi dan Ketentuan.

**Architecture:**
- Landing dirangkai dari komponen kecil di `src/components/landing/`. Ia duduk di atas latar ruang baca yang sudah ada (`SceneBackdrop`, gambar diam tetap di layar untuk `/`).
- Ruang 3D dimuat lewat `React.lazy` (`Room3D.tsx` membungkus `LobbyScene`). Di desktop ia muncul otomatis bila syaratnya terpenuhi; di HP hanya setelah tombol "Jelajahi" diketuk.
- Demo memakai data statis, tanpa server.

**Tech Stack:** TanStack Start/Router, React 19, Tailwind v4 + `src/styles.css`, three.js (lewat `LobbyScene` yang ada), vitest + Testing Library, Playwright.

Spec: `docs/superpowers/specs/2026-11-21-landing-page-design.md`.

## Global Constraints

- **Bahasa:**
  - teks UI berbahasa Indonesia, komentar kode berbahasa Inggris, dan array ditulis `Array<T>`;
  - `src/lib/wording.test.ts` harus tetap hijau: tidak ada "perpustakaan", "lobi", "anggota", "buku tamu", "petugas" di teks UI. Nama variabel juga tidak boleh berupa kata `lobi` yang berdiri sendiri.
- **Harga:** tidak ada kata "gratis" yang merujuk ke Glosa. "Gratis" hanya boleh untuk buku dari Standard Ebooks/Gutenberg. Tidak ada harga, testimoni, statistik, atau angka pengguna.
- **Tanpa dependensi npm baru.** Ikon memakai `lucide-react` yang sudah ada.
- **Tanpa cookie, pelacak, analitik, atau aset dari CDN luar** di landing. Demo tidak memanggil server.
- **HP** = lebar < 1024 px (`WIDE_QUERY = "(min-width: 1024px)"` di `src/lib/use-wide-screen.ts`).
- **Gerak:**
  - hanya `transform` dan `opacity` yang dianimasikan, dengan easing `cubic-bezier(0.22, 0.8, 0.24, 1)`;
  - 3D buku, miring ikut kursor, dan animasi melayang hanya di `@media (min-width: 1024px) and (prefers-reduced-motion: no-preference)`.
- **Muatan awal `/`** tidak boleh memuat three.js, `src/components/lobby/scene/stage.ts`, `src/components/landing/Room3D.tsx`, atau file `.glb`.
- **Nama yang dipakai tes lain tetap:**
  - link "Masuk" (satu-satunya link bernama persis "Masuk" di `/`; `e2e/scene.spec.ts`);
  - link "Buat ruang baca" ke `/register` (`e2e/auth.spec.ts`).
- **Tes unit:** dari PowerShell, `npx vitest run --maxWorkers=2 <path>` (di Git Bash setiap berkas gagal).
- **Lint/tipe/format/build:** `npm run lint`, `npx tsc --noEmit`, `npm run check` (jalankan `npx prettier --write <file>` pada berkas yang disentuh sebelum commit), `npm run build`.
- **E2E:** paling banyak `--workers=2`. Sebelum E2E, cek port 3000 tidak dipegang proyek lain (`Invoke-WebRequest http://localhost:3000/login` harus gagal atau ber-title Glosa).
- **Commit:**
  - LF, UTF-8, tanpa push;
  - pesan `feat(landing): ...` / `fix(landing): ...` / `test(landing): ...` / `docs(landing): ...`, diakhiri baris kosong lalu `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - di PowerShell, tulis pesan ke berkas lalu `git commit -F <berkas>`.

## Peta berkas

| Berkas | Tugas |
|---|---|
| `src/components/reader/WordCredit.tsx` (baru) | Baris kredit sumber arti, dipakai `WordPopup` dan demo |
| `src/components/landing/landing-demo.ts` (baru) | Teks demo + arti statis |
| `src/components/landing/BookDemo.tsx` (baru) | Buku demo, kata yang bisa diketuk, kotak arti |
| `src/components/landing/use-book-tilt.ts` (baru) | Buku miring mengikuti kursor (desktop) |
| `src/components/landing/LandingPage.tsx` (baru) | Menyusun semua bagian dan memegang keadaan jelajah |
| `src/components/landing/LandingHero.tsx` (baru) | Bilah atas, judul, tombol, buku |
| `src/components/landing/LandingSections.tsx` (baru) | Cara kerja, tiga fitur, Belum punya EPUB, Tanya jawab, penutup |
| `src/components/landing/LandingFooter.tsx` (baru) | Footer + kredit |
| `src/components/landing/room-autoload.ts` (baru) | Syarat muat 3D otomatis + ukuran unduhan |
| `src/components/landing/landing-hotspots.ts` (baru) | Titik ruang khusus landing |
| `src/components/landing/Room3D.tsx` (baru, lazy) | `LobbyScene` versi tamu |
| `src/components/landing/RoomExplorer.tsx` (baru) | Lapisan 3D: otomatis (desktop) dan mode jelajah |
| `src/routes/index.tsx` | Merender `LandingPage`, meta Open Graph, preload gambar |
| `src/lib/site.ts` | `SITE_ORIGIN` |
| `src/styles.css` | Blok `.landing-*` |
| `public/og-landing.jpg` (baru) | Gambar pratinjau link 1200×630 |
| `src/routes/privacy.tsx`, `src/routes/terms.tsx` | Teks hukum baru |
| `e2e/landing.spec.ts` (baru), `e2e/auth.spec.ts` | E2E |

---

### Task 1: Demo buku (data, kredit, `BookDemo`)

**Files:**
- Create: `src/components/reader/WordCredit.tsx`, `src/components/reader/WordCredit.test.tsx`
- Modify: `src/components/reader/WordPopup.tsx` (fungsi `Credit`, ±baris 20-60)
- Create: `src/components/landing/landing-demo.ts`, `src/components/landing/landing-demo.test.ts`
- Create: `src/components/landing/use-book-tilt.ts`
- Create: `src/components/landing/BookDemo.tsx`, `src/components/landing/BookDemo.test.tsx`
- Modify: `src/styles.css` (blok baru `.landing-book*` di akhir berkas)

**Interfaces:**
- Produces:
  - `WordCredit({ sources, page }: { sources: ReadonlyArray<DictSource>; page: string })`;
  - `DEMO_LEFT`, `DEMO_RIGHT: Array<DemoPiece>`;
  - `DEMO_GLOSSES: Record<DemoWordId, DemoGloss>`;
  - `FIRST_WORD: DemoWordId`;
  - `<BookDemo />` tanpa props.

- [ ] **Step 1: Tes `WordCredit` (gagal).** `src/components/reader/WordCredit.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { WordCredit } from "./WordCredit"

describe("WordCredit", () => {
  it("names the sources in a fixed order", () => {
    render(<WordCredit sources={["ai", "wiktionary"]} page="fortune" />)
    const credit = screen.getByText(/Dibuat AI/).closest("p")
    expect(credit).toHaveTextContent("Wiktionary · CC BY-SA · Dibuat AI")
    expect(screen.getByRole("link", { name: "Wiktionary · CC BY-SA" })).toHaveAttribute(
      "href",
      "https://en.wiktionary.org/wiki/fortune"
    )
  })

  it("shows nothing without a source", () => {
    const { container } = render(<WordCredit sources={[]} page="x" />)
    expect(container).toBeEmptyDOMElement()
  })
})
```

Cek nilai `WIKTIONARY` di `WordPopup.tsx`. Bila awalannya bukan `https://en.wiktionary.org/wiki/`, sesuaikan harapan `href` dengan nilainya.

- [ ] **Step 2:** `npx vitest run --maxWorkers=2 src/components/reader/WordCredit.test.tsx`. Diharapkan: GAGAL (modul belum ada).

- [ ] **Step 3: Ekstrak `WordCredit`.**
  - Pindahkan `WIKTIONARY`, `WORDNET_BAHASA`, `SOURCE_ORDER`, dan markup `<p className="word-credit">` dari `Credit` di `WordPopup.tsx` ke `src/components/reader/WordCredit.tsx`. Komentar dokumen ikut dipindah.
  - Komponen baru:

```tsx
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
          {/* the three source renderings, unchanged from WordPopup */}
        </Fragment>
      ))}
    </p>
  )
}
```

  - Di `WordPopup.tsx`, `Credit` tetap menghitung `used` seperti sekarang (termasuk phrases → wiktionary), lalu `return <WordCredit sources={[...used]} page={page} />`.
  - Jalankan `npx vitest run --maxWorkers=2 src/components/reader` sampai hijau, termasuk tes `WordPopup` yang ada.

- [ ] **Step 4: Ambil arti sungguhan dari kamus dev.**
  - Tulis skrip sekali pakai di scratchpad (bukan di repo), meniru cara `e2e/helpers/dictionary.ts` membuat klien Supabase admin dari env `.env.local`.
  - Untuk `acknowledged`, `fortune`, `neighbourhood`, panggil `rpc("lookup_word", { p_word, p_next: [] })`. Bila RPC menolak tanpa sesi, baca tabel kamus yang dibaca RPC itu: lihat migrasi `lookup_word` di `supabase/migrations`.
  - Catat `headword`, `pos`, 1–3 `meanings` pertama, dan `source` setiap entri yang tampil.
  - Hapus skripnya. Nilai di Step 6 adalah dugaan awal; ganti dengan hasil ini.
  - Bila salah satu kata tidak punya arti di kamus, ganti kata itu dengan kata lain di kalimat yang sama yang punya arti, misalnya `possession` atau `feelings`. Perbarui juga tes Step 5.

- [ ] **Step 5: Tes data demo (gagal).** `src/components/landing/landing-demo.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import { DICT_SOURCES } from "@/lib/words/types"
import { DEMO_GLOSSES, DEMO_LEFT, DEMO_RIGHT, FIRST_WORD } from "./landing-demo"

const words = [...DEMO_LEFT, ...DEMO_RIGHT].filter(
  (piece) => typeof piece !== "string"
)

describe("landing demo", () => {
  it("gives every tappable word a meaning with a known source", () => {
    expect(words.length).toBeGreaterThanOrEqual(3)
    for (const word of words) {
      const gloss = DEMO_GLOSSES[word.id]
      expect(gloss.senses.length).toBeGreaterThan(0)
      expect(gloss.sources.length).toBeGreaterThan(0)
      for (const source of gloss.sources) expect(DICT_SOURCES).toContain(source)
    }
  })

  it("starts on a word that is on the first page", () => {
    expect(DEMO_LEFT.some((piece) => typeof piece !== "string" && piece.id === FIRST_WORD)).toBe(true)
  })
})
```

- [ ] **Step 6: `landing-demo.ts`.**

```ts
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
  acknowledged: { lemma: "acknowledge", pos: "verb", senses: ["mengakui"], sources: ["wiktionary"] },
  fortune: { lemma: "fortune", pos: "noun", senses: ["kekayaan", "nasib"], sources: ["wiktionary"] },
  neighbourhood: { lemma: "neighbourhood", pos: "noun", senses: ["lingkungan", "tetangga"], sources: ["wiktionary"] },
}

/** Open on load, so the demo shows itself at once. */
export const FIRST_WORD: DemoWordId = "acknowledged"
```

  Ganti isi `DEMO_GLOSSES` dengan hasil Step 4. Isinya harus persis seperti kamus dan sumbernya benar.

- [ ] **Step 7:** `npx vitest run --maxWorkers=2 src/components/landing/landing-demo.test.ts`. Diharapkan: LULUS.

- [ ] **Step 8: Tes `BookDemo` (gagal).** `src/components/landing/BookDemo.test.tsx`. Pakai pola render router yang dipakai tes komponen lain yang memuat `<Link>`, misalnya cari `createMemoryHistory` atau `renderWithRouter` di `src/`. Bila tidak ada helper, mock `@tanstack/react-router` `Link` menjadi `<a href={to}>` seperti tes komponen lain.

```tsx
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { BookDemo } from "./BookDemo"
import { DEMO_GLOSSES } from "./landing-demo"

describe("BookDemo", () => {
  it("opens on the first word with its meaning", () => {
    render(<BookDemo />)
    expect(screen.getByRole("button", { name: "acknowledged" })).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("status")).toHaveTextContent(DEMO_GLOSSES.acknowledged.senses[0])
  })

  it("shows one word at a time and closes it on a second tap", () => {
    render(<BookDemo />)
    const fortune = screen.getByRole("button", { name: "fortune" })
    fireEvent.click(fortune)
    expect(fortune).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("button", { name: "acknowledged" })).toHaveAttribute("aria-expanded", "false")
    expect(screen.getByRole("status")).toHaveTextContent(DEMO_GLOSSES.fortune.senses[0])
    fireEvent.click(fortune)
    expect(fortune).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("link", { name: /Simpan ke kosakata/ })).toBeNull()
  })

  it("sends saving to sign-up and credits the source", () => {
    render(<BookDemo />)
    expect(screen.getByRole("link", { name: /Simpan ke kosakata/ })).toHaveAttribute("href", "/register")
    expect(screen.getByText(/Wiktionary · CC BY-SA|WordNet Bahasa|Dibuat AI/)).toBeInTheDocument()
  })
})
```

  Kata tetap berupa `<button>`, jadi Enter/Space ditangani peramban. Tidak perlu tes keyboard terpisah.

- [ ] **Step 9: `use-book-tilt.ts`.**

```ts
import { type RefObject, useEffect } from "react"

/** Where the book may follow the pointer (spec landing §3.3). */
export const TILT_QUERY =
  "(min-width: 1024px) and (prefers-reduced-motion: no-preference) and (pointer: fine)"

/** At most this many degrees each way. */
const MAX_TILT = 6

/**
 * Tilts the book toward the pointer by setting --tilt-x/--tilt-y (degrees)
 * on `ref`, once per animation frame; nothing where TILT_QUERY fails.
 */
export function useBookTilt(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current
    if (!element || !window.matchMedia(TILT_QUERY).matches) return
    let frame = 0
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect()
        const x = (event.clientX - (box.left + box.width / 2)) / box.width
        const y = (event.clientY - (box.top + box.height / 2)) / box.height
        const clamp = (n: number) => Math.max(-1, Math.min(1, n))
        element.style.setProperty("--tilt-x", `${(-clamp(y) * MAX_TILT).toFixed(2)}deg`)
        element.style.setProperty("--tilt-y", `${(clamp(x) * MAX_TILT).toFixed(2)}deg`)
      })
    }
    const onLeave = () => {
      element.style.setProperty("--tilt-x", "0deg")
      element.style.setProperty("--tilt-y", "0deg")
    }
    window.addEventListener("pointermove", onMove)
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [ref])
}
```

- [ ] **Step 10: `BookDemo.tsx`.**

```tsx
import { Link } from "@tanstack/react-router"
import { useId, useRef, useState } from "react"
import { WordCredit } from "@/components/reader/WordCredit"
import {
  DEMO_GLOSSES,
  DEMO_LEFT,
  DEMO_RIGHT,
  type DemoPiece,
  type DemoWordId,
  FIRST_WORD,
} from "./landing-demo"
import { useBookTilt } from "./use-book-tilt"

/**
 * The tap-a-word demo (spec landing §3.3): an open book in CSS 3D on wide
 * screens, a flat page on phones. No server: the meanings are static.
 */
export function BookDemo() {
  const [active, setActive] = useState<DemoWordId | null>(FIRST_WORD)
  const stage = useRef<HTMLElement>(null)
  const glossId = useId()
  useBookTilt(stage)

  const toggle = (id: DemoWordId) => setActive((current) => (current === id ? null : id))
  const render = (pieces: Array<DemoPiece>) =>
    pieces.map((piece, i) =>
      typeof piece === "string" ? (
        piece
      ) : (
        <button
          key={i}
          type="button"
          className="landing-word"
          aria-expanded={active === piece.id}
          aria-controls={glossId}
          onClick={() => toggle(piece.id)}
        >
          {piece.text}
        </button>
      )
    )
  const gloss = active ? DEMO_GLOSSES[active] : null

  return (
    <figure ref={stage} className="landing-book">
      <div className="landing-book-body">
        <div className="landing-book-cover" aria-hidden="true" />
        <div className="landing-book-stack" data-side="l" aria-hidden="true" />
        <div className="landing-book-stack" data-side="r" aria-hidden="true" />
        <div className="landing-page" data-side="l">
          <p className="landing-page-run">Pride and Prejudice</p>
          <p className="landing-page-text landing-drop">{render(DEMO_LEFT)}</p>
          <p className="landing-page-folio" aria-hidden="true">1</p>
        </div>
        <div className="landing-page" data-side="r">
          <p className="landing-page-run">Chapter I</p>
          <p className="landing-page-text">{render(DEMO_RIGHT)}</p>
          <p className="landing-page-folio" aria-hidden="true">2</p>
        </div>
        <div className="landing-book-ribbon" aria-hidden="true" />
        <div className="landing-book-lamp" aria-hidden="true" />
      </div>
      <div id={glossId} role="status" aria-live="polite" className="landing-gloss" data-open={gloss ? "" : undefined}>
        {gloss && (
          <>
            <p>
              <b className="font-heading">{gloss.lemma}</b> <span className="landing-muted">· {gloss.pos}</span>
            </p>
            <p>{gloss.senses.join("; ")}</p>
            <WordCredit sources={gloss.sources} page={gloss.lemma} />
            <Link to="/register" className="landing-gloss-save">
              + Simpan ke kosakata
            </Link>
          </>
        )}
      </div>
      <figcaption className="sr-only">
        Contoh: pembuka Pride and Prejudice karya Jane Austen (1813), domain publik.
      </figcaption>
    </figure>
  )
}
```

- [ ] **Step 11: CSS.**
  - Tambahkan di akhir `src/styles.css`. Ikuti gaya berkas; bila berkas memakai `@layer components`, taruh di dalamnya.
  - Mockup acuan: `.superpowers/brainstorm/3287-1795261199/content/buku-v2.html`. Salin rasa visual dan angkanya.

```css
/* Landing: the tap-a-word book (spec landing §3.3). Flat on phones and with
   reduced motion; an open book in CSS 3D on wide screens. */
.landing-book {
  position: relative;
  --paper: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .18  0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), #f6eedb;
}
.landing-book-cover,
.landing-book-stack,
.landing-book-ribbon,
.landing-book-lamp,
.landing-page[data-side="r"] {
  display: none;
}
.landing-page {
  position: relative;
  border-radius: 4px;
  padding: 1rem 1rem 1.75rem;
  color: var(--color-sepia-ink);
  background: var(--paper);
  box-shadow: 0 2px 0 #e3d5b2, 0 4px 0 #d6c59c, 0 16px 30px rgb(0 0 0 / 0.5);
}
.landing-page-run {
  font-size: 0.6rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-align: center;
  opacity: 0.55;
}
.landing-page-text {
  margin-top: 0.5rem;
  font-family: var(--font-heading);
  font-size: 0.95rem;
  line-height: 1.7;
}
.landing-drop::first-letter {
  float: left;
  padding: 0.25rem 0.3rem 0 0;
  font-size: 2.3em;
  line-height: 0.9;
  color: var(--color-maroon);
}
.landing-page-folio {
  position: absolute;
  inset-inline: 0;
  bottom: 0.5rem;
  text-align: center;
  font-size: 0.65rem;
  opacity: 0.5;
}
.landing-word {
  border-bottom: 1.5px dotted rgb(43 33 24 / 0.55);
  border-radius: 3px;
  font: inherit;
  color: inherit;
  cursor: pointer;
}
.landing-word[aria-expanded="true"] {
  border-bottom-color: transparent;
  background: var(--color-mint);
  color: #04110e;
  box-shadow: 0 0 0 2px var(--color-mint);
}
.landing-word:focus-visible {
  outline: 2px solid var(--color-pen);
  outline-offset: 2px;
}
.landing-gloss {
  margin-top: 0.75rem;
  border: 1px solid rgb(47 224 184 / 0.5);
  border-radius: 0.75rem;
  padding: 0.6rem 0.8rem;
  background: var(--card);
  color: var(--foreground);
  font-size: 0.85rem;
  line-height: 1.45;
}
.landing-gloss:not([data-open]) {
  display: none;
}
.landing-gloss-save {
  color: var(--color-mint);
  font-size: 0.8rem;
}
.landing-muted {
  opacity: 0.72;
}

@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
  .landing-book {
    --tilt-x: 0deg;
    --tilt-y: 0deg;
    height: 21rem;
    perspective: 1500px;
  }
  .landing-book-body {
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
    transform: rotateX(calc(40deg + var(--tilt-x))) rotateZ(calc(-14deg + var(--tilt-y)));
    transition: transform 0.7s cubic-bezier(0.22, 0.8, 0.24, 1);
  }
  .landing-book-cover {
    display: block;
    position: absolute;
    inset: -10px -14px;
    border-radius: 8px;
    background: linear-gradient(90deg, #4a1f1f 0 48.6%, #2a0f0f 49% 51%, #4a1f1f 51.4%);
    box-shadow: 0 40px 60px -10px rgb(0 0 0 / 0.75);
    transform: translateZ(-14px);
  }
  .landing-book-stack {
    display: block;
    position: absolute;
    top: 4px;
    bottom: -6px;
    width: 50%;
    background: repeating-linear-gradient(0deg, #e9dcbc 0 1px, #d9c9a2 1px 2px);
    transform: translateZ(-8px);
  }
  .landing-book-stack[data-side="l"] { left: -5px; border-radius: 6px 0 0 6px; }
  .landing-book-stack[data-side="r"] { right: -5px; border-radius: 0 6px 6px 0; }
  .landing-page,
  .landing-page[data-side="r"] {
    display: block;
    position: absolute;
    top: 0;
    width: 50%;
    height: 100%;
    overflow: hidden;
    padding: 1.4rem 1.5rem 1.2rem;
    box-shadow: none;
  }
  .landing-page[data-side="l"] {
    left: 0;
    transform-origin: right center;
    transform: rotateY(12deg);
  }
  .landing-page[data-side="r"] {
    right: 0;
    transform-origin: left center;
    transform: rotateY(-12deg);
  }
  .landing-page::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    width: 38%;
    pointer-events: none;
  }
  .landing-page[data-side="l"]::after {
    right: 0;
    background: linear-gradient(90deg, transparent, rgb(80 55 30 / 0.08) 55%, rgb(40 25 10 / 0.32));
  }
  .landing-page[data-side="r"]::after {
    left: 0;
    background: linear-gradient(270deg, transparent, rgb(80 55 30 / 0.08) 55%, rgb(40 25 10 / 0.32));
  }
  .landing-page-text { font-size: 0.8rem; text-align: justify; hyphens: auto; }
  .landing-book-ribbon {
    display: block;
    position: absolute;
    left: calc(50% + 18px);
    top: -4px;
    width: 12px;
    height: 118%;
    background: linear-gradient(90deg, #8e1f2b, #b83343 50%, #8e1f2b);
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 94%, 0 100%);
    transform: translateZ(3px);
  }
  .landing-book-lamp {
    display: block;
    position: absolute;
    inset: -40% -30%;
    background: radial-gradient(circle at 70% 20%, rgb(255 196 120 / 0.28), transparent 45%);
    pointer-events: none;
  }
  .landing-gloss {
    position: absolute;
    left: 6.5rem;
    top: -2.5rem;
    width: 15rem;
    margin: 0;
    box-shadow: 0 24px 50px rgb(0 0 0 / 0.55), 0 0 30px rgb(47 224 184 / 0.18);
    animation: landing-float 3.4s cubic-bezier(0.22, 0.8, 0.24, 1) infinite alternate;
  }
}
@keyframes landing-float {
  to {
    transform: translateY(-7px);
  }
}
```

  Bila `--color-sepia-ink`, `--color-maroon`, `--color-pen`, atau `--card` tidak terbaca di luar `@theme`, pakai variabel yang dipakai berkas untuk warna yang sama.

- [ ] **Step 12:** `npx vitest run --maxWorkers=2 src/components/landing src/components/reader`. Diharapkan: LULUS. Lalu `npm run lint`, `npx tsc --noEmit`, prettier pada berkas yang disentuh, `npm run check`.

- [ ] **Step 13:** commit `feat(landing): the tap-a-word book demo`.

---

### Task 2: Halaman landing (susunan, bagian, SEO)

**Files:**
- Create: `src/components/landing/LandingPage.tsx`, `LandingHero.tsx`, `LandingSections.tsx`, `LandingFooter.tsx`, `LandingPage.test.tsx`
- Modify: `src/routes/index.tsx`, `src/lib/site.ts`, `src/styles.css`, `e2e/auth.spec.ts` (baris 26)
- Create: `public/og-landing.jpg`, `e2e/landing.spec.ts`

**Interfaces:**
- Consumes: `<BookDemo />` (Task 1); `SITE_TAGLINE`, `LEGAL_CONTACT_EMAIL` dari `@/lib/site`.
- Produces:
  - `<LandingPage />`;
  - `<LandingHero onExplore?: () => void; exploreRef?: Ref<HTMLButtonElement> />`. Tombol "Jelajahi" hanya dirender bila `onExplore` ada; Task 3 mengisinya;
  - `SITE_ORIGIN = "https://glos-a.tech"`.

Catatan latar: `SceneBackdrop` (dari `__root.tsx`) sudah menggambar ruang baca diam yang tetap di layar untuk `/`, dengan efek redup dan denyut. Saat link "Masuk"/"Daftar" diklik, kamera zoom ke meja tulis. Hero dan penutup dibuat transparan agar latar itu terlihat. Bagian lain memakai latar padat `var(--background)`. Jangan merender `LobbyStill` lagi di landing.

- [ ] **Step 1: Tes `LandingPage` (gagal).** Render router mengikuti pola Task 1 Step 8.

```tsx
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { LandingPage } from "./LandingPage"

describe("LandingPage", () => {
  it("leads to sign-up and sign-in", () => {
    render(<LandingPage />)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Baca buku aslinya, pahami setiap katanya.")
    for (const link of screen.getAllByRole("link", { name: "Buat ruang baca" })) {
      expect(link).toHaveAttribute("href", "/register")
    }
    expect(screen.getByRole("link", { name: "Daftar" })).toHaveAttribute("href", "/register")
    expect(screen.getAllByRole("link", { name: "Masuk" })).toHaveLength(1)
    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute("href", "/login")
  })

  it("links the legal pages and the sources of free books", () => {
    render(<LandingPage />)
    expect(screen.getByRole("link", { name: "Privasi" })).toHaveAttribute("href", "/privacy")
    expect(screen.getByRole("link", { name: "Ketentuan" })).toHaveAttribute("href", "/terms")
    expect(screen.getByRole("link", { name: "Standard Ebooks" })).toHaveAttribute("href", "https://standardebooks.org/")
    expect(screen.getByRole("link", { name: "Project Gutenberg" })).toHaveAttribute("href", "https://www.gutenberg.org/")
    expect(screen.getByText(/tidak berafiliasi/)).toBeInTheDocument()
  })

  it("never calls Glosa free", () => {
    const { container } = render(<LandingPage />)
    const text = container.textContent ?? ""
    // "gratis" may only appear in the paragraph about free books.
    const free = [...text.matchAll(/gratis/gi)]
    expect(free.length).toBeLessThanOrEqual(1)
    expect(screen.getByTestId("landing-get-epub")).toHaveTextContent(/gratis/i)
  })
})
```

- [ ] **Step 2:** jalankan tesnya. Diharapkan: GAGAL.

- [ ] **Step 3: `LandingHero.tsx`.**

```tsx
import { Link } from "@tanstack/react-router"
import type { Ref } from "react"
import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/ui/logo"
import { SITE_TAGLINE } from "@/lib/site"
import { BookDemo } from "./BookDemo"

/** The top bar and the hero over the room (spec landing §3.1–§3.2). */
export function LandingHero({
  onExplore,
  exploreRef,
  exploreLabel,
}: {
  onExplore?: () => void
  exploreRef?: Ref<HTMLButtonElement>
  /** Extra words on phones, e.g. the download size (Task 3). */
  exploreLabel?: string
}) {
  return (
    <header className="landing-hero">
      <nav className="landing-nav" aria-label="Glosa">
        <Link to="/" className="landing-brand">
          <Logo className="size-7" />
          <span className="font-heading">Glosa</span>
        </Link>
        <span className="landing-nav-links">
          <Link to="/login">Masuk</Link>
          <Link to="/register" className={buttonVariants({ size: "sm" })}>
            Daftar
          </Link>
        </span>
      </nav>
      <div className="landing-hero-grid">
        <div className="landing-hero-copy">
          <h1 className="font-heading">{SITE_TAGLINE}</h1>
          <p>
            Ruang baca pribadimu untuk belajar bahasa Inggris lewat buku. Ketuk kata yang asing — artinya muncul
            dari halaman.
          </p>
          <div className="landing-hero-actions">
            <Link to="/register" className={buttonVariants({ size: "lg" })}>
              Buat ruang baca
            </Link>
            {onExplore && (
              <button ref={exploreRef} type="button" className="landing-explore-button" onClick={onExplore}>
                ▶ Jelajahi ruang baca
                {exploreLabel && <span className="landing-only-phone"> {exploreLabel}</span>}
              </button>
            )}
          </div>
        </div>
        <BookDemo />
      </div>
    </header>
  )
}
```

  - Cek varian `size` di `buttonVariants` (`src/components/ui/button.tsx`); pakai ukuran yang ada.
  - Cek ekspor `Logo` (`src/components/ui/logo.tsx`).
  - `SITE_TAGLINE` berisi teks judul yang sama dengan spec.

- [ ] **Step 4: `LandingSections.tsx`.** Satu berkas, lima fungsi kecil yang diekspor:

```tsx
import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@/components/ui/button"

const STEPS: Array<{ title: string; body: string }> = [
  { title: "Bawa EPUB-mu.", body: "Buku asli, bukan versi yang disederhanakan." },
  { title: "Ketuk kata yang asing.", body: "Arti muncul di halaman tanpa meninggalkan bacaan." },
  { title: "Kata itu jadi kartu ulasan.", body: "Kamu ulang sampai melekat." },
]

export function HowItWorks() {
  return (
    <section className="landing-section" aria-labelledby="cara-kerja">
      <h2 id="cara-kerja" className="font-heading">Cara kerjanya</h2>
      <ol className="landing-steps">
        {STEPS.map((step) => (
          <li key={step.title}>
            <b>{step.title}</b> {step.body}
          </li>
        ))}
      </ol>
    </section>
  )
}

export function FeatureTrio() {
  return (
    <section className="landing-section" aria-labelledby="fitur">
      <h2 id="fitur" className="font-heading">Yang kamu dapat</h2>
      <div className="landing-features">
        <article>
          <div className="landing-feature-art" aria-hidden="true">
            <p className="font-heading">
              a good <mark>fortune</mark>
            </p>
            <p className="landing-mini-gloss">fortune · kekayaan</p>
          </div>
          <h3>Ketuk kata → arti</h3>
          <p>
            Arti dari tiga sumber — Wiktionary, WordNet Bahasa, dan arti buatan AI — muncul langsung di halaman.
          </p>
        </article>
        <article>
          <div className="landing-feature-art" aria-hidden="true">
            <p className="landing-mini-card">
              <b>fortune</b>
              <br />
              “…in possession of a good fortune…”
            </p>
          </div>
          <h3>Kosakata dari bacaan</h3>
          <p>Kata yang kamu simpan menjadi kartu ulasan lengkap dengan kalimat aslinya dari buku.</p>
        </article>
        <article>
          <div className="landing-feature-art" aria-hidden="true">
            <p className="landing-mini-goal">
              Hari ini <b>15/20 menit</b>
            </p>
            <p className="landing-mini-quote font-heading">“It is a truth universally acknowledged…”</p>
          </div>
          <h3>Kebiasaan &amp; kutipan</h3>
          <p>Target baca harian, rekap, sorotan, dan kartu kutipan untuk dibagikan.</p>
        </article>
      </div>
    </section>
  )
}

export function GetEpub() {
  return (
    <section className="landing-section" aria-labelledby="belum-punya" data-testid="landing-get-epub">
      <h2 id="belum-punya" className="font-heading">Belum punya EPUB?</h2>
      <p>
        Buku klasik berbahasa Inggris tersedia legal dan gratis di{" "}
        <a href="https://standardebooks.org/" target="_blank" rel="noreferrer">Standard Ebooks</a> dan{" "}
        <a href="https://www.gutenberg.org/" target="_blank" rel="noreferrer">Project Gutenberg</a>.
      </p>
      <p className="landing-fine">Glosa tidak berafiliasi dengan situs-situs tersebut.</p>
    </section>
  )
}

const FAQ: Array<{ q: string; a: string }> = [
  { q: "File apa yang bisa dibaca?", a: "EPUB, format buku digital yang paling umum." },
  {
    q: "Bisa dipakai di HP?",
    a: "Bisa. Buka Glosa dari peramban, dan kamu bisa memasangnya di layar utama seperti aplikasi.",
  },
  {
    q: "Apakah bukuku dilihat orang lain?",
    a: "Tidak. Buku yang kamu unggah hanya bisa dibaca olehmu. Rinciannya ada di halaman Privasi.",
  },
  {
    q: "Apa arti “glosa”?",
    a: "Catatan arti di pinggir halaman, seperti yang dulu ditulis pembaca di naskah. Glosa menuliskannya untukmu.",
  },
  {
    q: "Kenapa buku asli, bukan versi sederhana?",
    a: "Di buku asli kamu bertemu bahasa Inggris seperti yang benar-benar dipakai penulisnya.",
  },
]

export function Faq() {
  return (
    <section className="landing-section" aria-labelledby="tanya-jawab">
      <h2 id="tanya-jawab" className="font-heading">Tanya jawab</h2>
      {FAQ.map((item) => (
        <details key={item.q} className="landing-faq">
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </section>
  )
}

export function ClosingCta() {
  return (
    <section className="landing-closing" aria-labelledby="penutup">
      <h2 id="penutup" className="font-heading">Ruang bacamu sudah menunggu.</h2>
      <Link to="/register" className={buttonVariants({ size: "lg" })}>
        Buat ruang baca
      </Link>
    </section>
  )
}
```

  Pastikan jawaban FAQ benar terhadap aplikasi:
  - cek `public/manifest.json` (pemasangan PWA);
  - cek `terms.tsx` butir 1 ("hanya bisa dibaca olehmu");
  - cek format unggahan yang diterima (cari `accept=` di `src/components/shelf`).
  
  Ubah jawabannya bila tidak cocok.

- [ ] **Step 5: `LandingFooter.tsx`.**

```tsx
import { Link } from "@tanstack/react-router"
import { LEGAL_CONTACT_EMAIL } from "@/lib/site"

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <nav aria-label="Tautan kaki">
        <Link to="/privacy">Privasi</Link>
        <Link to="/terms">Ketentuan</Link>
        <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>Kontak</a>
      </nav>
      <p>
        Model 3D: KayKit oleh Kay Lousberg (CC0). Arti kamus: Wiktionary (CC BY-SA 4.0), WordNet Bahasa (MIT).
      </p>
      <p>© {new Date().getFullYear()} Glosa</p>
    </footer>
  )
}
```

- [ ] **Step 6: `LandingPage.tsx`.** Dibuat sederhana sekarang; Task 3 menambah keadaan jelajah.

```tsx
import { LandingFooter } from "./LandingFooter"
import { LandingHero } from "./LandingHero"
import { ClosingCta, Faq, FeatureTrio, GetEpub, HowItWorks } from "./LandingSections"

/** The page for visitors who are not signed in (spec landing §3). */
export function LandingPage() {
  return (
    <div className="landing">
      <LandingHero />
      <main className="landing-main">
        <HowItWorks />
        <FeatureTrio />
        <GetEpub />
        <Faq />
      </main>
      <ClosingCta />
      <LandingFooter />
    </div>
  )
}
```

- [ ] **Step 7:** jalankan tes Step 1. Diharapkan: LULUS.

- [ ] **Step 8: `index.tsx` dan `site.ts`.**
  - `src/lib/site.ts`: tambahkan

```ts
/** The production address, for links shown outside the app (Open Graph). */
export const SITE_ORIGIN = "https://glos-a.tech"
```

  - `src/routes/index.tsx`:
    - `component` diganti menjadi `LandingPage`. Hapus `WelcomePage` dan impor yang tak terpakai (`Panel`, `Logo`, `buttonVariants`, `Link`).
    - Di `head.meta` tambahkan:
      - `og:type` `website`, `og:title` sama dengan `title`, `og:description` sama dengan `description`;
      - `og:url` `${SITE_ORIGIN}/`, `og:image` `${SITE_ORIGIN}/og-landing.jpg`, `og:image:width` 1200, `og:image:height` 630;
      - `twitter:card` `summary_large_image`.
    - Tambahkan `head.links` dengan `{ rel: "preload", as: "image", type: "image/avif", imageSrcSet: <srcset AVIF yang sama dengan LobbyStill>, imageSizes: "300vw", fetchPriority: "high" }`. Ambil srcset lewat fungsi/konstanta yang diekspor `LobbyStill.tsx`. Bila `stillUrl` belum diekspor, ekspor sebuah `STILL_AVIF_SRCSET` dari sana dan pakai di `LobbyStill` juga, supaya tidak menyalin string.
    - `beforeLoad` tidak berubah.

- [ ] **Step 9: CSS halaman.** Tambahkan di `src/styles.css` setelah blok buku:

```css
/* Landing page layout (spec landing §3). The hero and the closing show the
   room behind (SceneBackdrop); the other sections are solid. */
.landing { position: relative; color: var(--foreground); }
.landing-hero { position: relative; z-index: 1; min-height: 100dvh; padding: 0 1rem 2rem; }
.landing-nav { display: flex; align-items: center; justify-content: space-between; padding: 1rem 0; }
.landing-brand { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 1.15rem; font-weight: 700; }
.landing-nav-links { display: inline-flex; align-items: center; gap: 1rem; }
.landing-hero-grid { display: grid; gap: 1.5rem; padding-top: 22dvh; }
.landing-hero-grid > .landing-book { order: -1; }
.landing-hero-copy h1 { font-size: 1.6rem; line-height: 1.2; }
.landing-hero-copy p { margin-top: 0.5rem; opacity: 0.8; }
.landing-hero-actions { display: grid; gap: 0.6rem; margin-top: 1rem; }
.landing-explore-button {
  border: 1px solid rgb(246 238 219 / 0.5);
  border-radius: 999px;
  padding: 0.6rem 1.1rem;
  background: rgb(11 8 5 / 0.35);
  backdrop-filter: blur(6px);
  font-weight: 700;
}
.landing-explore-button:focus-visible { outline: 2px solid var(--color-mint); outline-offset: 2px; }
.landing-main, .landing-footer { position: relative; z-index: 1; background: var(--background); }
.landing-section { max-width: 64rem; margin: 0 auto; padding: 3rem 1rem; }
.landing-section h2 { font-size: 1.4rem; margin-bottom: 1rem; }
.landing-steps { display: grid; gap: 0.75rem; counter-reset: step; }
.landing-steps li { counter-increment: step; padding-left: 2.25rem; position: relative; }
.landing-steps li::before {
  content: counter(step);
  position: absolute; left: 0; top: 0;
  width: 1.6rem; height: 1.6rem; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--color-mint); color: #04110e; font-weight: 700; font-size: 0.8rem;
}
.landing-features { display: grid; gap: 1rem; }
.landing-features article { border: 1px solid var(--border); border-radius: 1rem; padding: 1rem; background: var(--card); }
.landing-features h3 { margin-top: 0.75rem; font-weight: 700; }
.landing-feature-art { border-radius: 0.75rem; padding: 0.75rem; background: #f6eedb; color: #2b2118; font-size: 0.85rem; }
.landing-feature-art mark { background: var(--color-mint); color: #04110e; border-radius: 3px; }
.landing-faq { border-top: 1px solid var(--border); padding: 0.75rem 0; }
.landing-faq summary { cursor: pointer; font-weight: 700; }
.landing-faq p { margin-top: 0.5rem; opacity: 0.85; }
.landing-fine { margin-top: 0.5rem; font-size: 0.8rem; opacity: 0.65; }
.landing-closing { position: relative; z-index: 1; display: grid; justify-items: center; gap: 1rem; padding: 6rem 1rem; text-align: center; }
.landing-footer { padding: 1.5rem 1rem 2.5rem; font-size: 0.8rem; opacity: 0.85; text-align: center; }
.landing-footer nav { display: flex; justify-content: center; gap: 1.25rem; margin-bottom: 0.75rem; }
.landing a:focus-visible, .landing summary:focus-visible { outline: 2px solid var(--color-mint); outline-offset: 2px; }
.landing-only-phone { display: inline; }

@media (min-width: 1024px) {
  .landing-hero { padding: 0 2.5rem; }
  .landing-hero-grid { grid-template-columns: 1fr 1.15fr; align-items: center; padding-top: 12dvh; }
  .landing-hero-grid > .landing-book { order: 0; }
  .landing-hero-copy h1 { font-size: 2.6rem; }
  .landing-hero-actions { display: flex; flex-wrap: wrap; }
  .landing-features { grid-template-columns: repeat(3, 1fr); }
  .landing-only-phone { display: none; }
}
```

  Bila gambar latar untuk `/` dibuat redup oleh `.scene-dim`, periksa kontras judul di atasnya. Bila kurang dari AA, tambahkan gradien gelap di `.landing-hero::before` (hanya `background`, tanpa animasi).

- [ ] **Step 10: `og-landing.jpg`.**
  - Buat sekali dengan skrip Playwright sekali pakai di scratchpad.
  - Skrip membuka halaman HTML 1200×630 berisi `lobby-still-1280.webp` sebagai latar (gelap di kiri) dan judul "Glosa — Baca buku aslinya, pahami setiap katanya." dengan font serif, lalu `page.screenshot({ path: "public/og-landing.jpg", type: "jpeg", quality: 82 })`.
  - Ukuran berkas harus < 200 KB. Hapus skripnya dan lihat hasilnya sekali.

- [ ] **Step 11: E2E.**
  - `e2e/auth.spec.ts` baris 26: `page.getByRole("link", { name: "Buat ruang baca" }).first().click()` (sekarang ada dua link bernama sama).
  - Buat `e2e/landing.spec.ts`:

```ts
import { expect, test } from "@playwright/test"
import { hydrated } from "./helpers/members"

test("a visitor tries a word and finds the way in", async ({ page }) => {
  await page.goto("/")
  await hydrated(page)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Baca buku aslinya, pahami setiap katanya.")
  await page.getByRole("button", { name: "fortune" }).click()
  await expect(page.getByRole("button", { name: "fortune" })).toHaveAttribute("aria-expanded", "true")
  await expect(page.getByRole("status")).toContainText("fortune")
  await page.getByRole("link", { name: "Buat ruang baca" }).first().click()
  await expect(page).toHaveURL(/\/register$/)
})

test("the footer opens the legal pages", async ({ page }) => {
  await page.goto("/")
  await hydrated(page)
  await page.getByRole("link", { name: "Privasi" }).click()
  await expect(page).toHaveURL(/\/privacy$/)
  await page.goto("/")
  await page.getByRole("link", { name: "Ketentuan" }).click()
  await expect(page).toHaveURL(/\/terms$/)
})
```

  - Jalankan `npx playwright test e2e/landing.spec.ts e2e/auth.spec.ts e2e/scene.spec.ts --project=desktop --project=mobile --workers=2`. Diharapkan: LULUS.
  - `e2e/scene.spec.ts` hanya jalan bila proyeknya cocok. Jalankan apa adanya dan laporkan proyek mana yang menjalankannya.

- [ ] **Step 12:** jalankan `npx vitest run --maxWorkers=2 src/components/landing src/lib/wording.test.ts`, lint, tsc, prettier, `npm run check`, `npm run build`. Lalu commit `feat(landing): the landing page for visitors`.

---

### Task 3: Ruang baca 3D (otomatis di desktop, "Jelajahi" di HP)

**Files:**
- Create: `src/components/landing/room-autoload.ts`, `room-autoload.test.ts`
- Create: `src/components/landing/landing-hotspots.ts`
- Create: `src/components/landing/Room3D.tsx`
- Create: `src/components/landing/RoomExplorer.tsx`, `RoomExplorer.test.tsx`
- Modify: `src/components/landing/LandingPage.tsx`, `src/styles.css`, `e2e/landing.spec.ts`

**Interfaces:**
- Consumes:
  - `LobbyScene` dan `LobbySceneHandle` (`src/components/lobby/LobbyScene.tsx`): props wajib `hotspots`, `anda`, `onActivate`; opsional `paused`, `onLiveChange`, `ref`;
  - `HotspotModel` (`lobby-data.ts`);
  - `HOTSPOT_SPOTS`, `ANDA_START`, `HotspotId` (`scene/layout.ts`);
  - `detectEnvironment`, `initialQuality`, `Quality` (`scene/quality.ts`);
  - `WIDE_QUERY`;
  - `LandingHero` props `onExplore`, `exploreRef`, `exploreLabel` (Task 2).
- Produces:
  - `shouldAutoloadRoom(env: AutoloadEnv): boolean`, `readAutoloadEnv(): AutoloadEnv`, `ROOM_DOWNLOAD_MB: number`;
  - `LANDING_HOTSPOTS: Array<HotspotModel>`, `LANDING_NOTES: Partial<Record<HotspotId, string>>`;
  - `Room3D` default export `{ interactive: boolean; paused: boolean; onLive: (live: boolean) => void; onNote: (id: HotspotId) => void }`;
  - `<RoomExplorer exploring onExit returnFocusTo heroRef />`.

- [ ] **Step 1: Tes `room-autoload` (gagal).**

```ts
import { describe, expect, it } from "vitest"
import { shouldAutoloadRoom } from "./room-autoload"

const desk = { wide: true, reducedMotion: false, saveData: false, quality: "tinggi" as const }

describe("shouldAutoloadRoom", () => {
  it("loads the room behind the hero on a capable wide screen", () => {
    expect(shouldAutoloadRoom(desk)).toBe(true)
    expect(shouldAutoloadRoom({ ...desk, quality: "rendah" })).toBe(true)
  })

  it("waits for a tap on phones, with reduced motion, save-data or no 3D", () => {
    expect(shouldAutoloadRoom({ ...desk, wide: false })).toBe(false)
    expect(shouldAutoloadRoom({ ...desk, reducedMotion: true })).toBe(false)
    expect(shouldAutoloadRoom({ ...desk, saveData: true })).toBe(false)
    expect(shouldAutoloadRoom({ ...desk, quality: "diam" })).toBe(false)
  })
})
```

- [ ] **Step 2:** jalankan. Diharapkan: GAGAL.

- [ ] **Step 3: `room-autoload.ts`.**

```ts
import { type Quality, detectEnvironment, initialQuality } from "@/components/lobby/scene/quality"
import { WIDE_QUERY } from "@/lib/use-wide-screen"

export type AutoloadEnv = { wide: boolean; reducedMotion: boolean; saveData: boolean; quality: Quality }

/** Measured from the production build (Task 3 Step 9): 3D chunks plus models, rounded up. */
export const ROOM_DOWNLOAD_MB = 2

/** Whether the room fades in behind the hero by itself (spec landing §4.3). */
export function shouldAutoloadRoom(env: AutoloadEnv): boolean {
  return env.wide && !env.reducedMotion && !env.saveData && env.quality !== "diam"
}

export function readAutoloadEnv(): AutoloadEnv {
  const environment = detectEnvironment()
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return {
    wide: window.matchMedia(WIDE_QUERY).matches,
    reducedMotion: environment.reducedMotion,
    saveData: connection?.saveData === true,
    quality: initialQuality(environment),
  }
}
```

  Jalankan tes. Diharapkan: LULUS.

- [ ] **Step 4: `landing-hotspots.ts`.**

```ts
import type { HotspotModel } from "@/components/lobby/lobby-data"
import { HOTSPOT_SPOTS, type HotspotId } from "@/components/lobby/scene/layout"
import { GENRE_VALUES } from "@/lib/genre"

/** The first shelf section in the room stands for the whole shelf. */
const SHELF = HOTSPOT_SPOTS.map((spot) => spot.id).find((id) =>
  (GENRE_VALUES as ReadonlyArray<string>).includes(id)
)
if (SHELF === undefined) throw new Error("the room has no shelf section")

/** What a visitor sees in the room: names only, nothing opens (spec landing §3.4). */
export const LANDING_HOTSPOTS: Array<HotspotModel> = [
  { id: SHELF, label: "Rak Saya", count: null },
  { id: "meja-admin", label: "Meja tulis", count: null },
  { id: "meja-baca", label: "Kursi baca", count: null },
  { id: "papan", label: "Papan gabus", count: null },
]

export const LANDING_NOTES: Partial<Record<HotspotId, string>> = {
  [SHELF]: "Rak Saya — buku EPUB-mu tersusun di sini.",
  "meja-admin": "Kosakata dari bacaan, siap diulang.",
  "meja-baca": "Lanjutkan bab terakhirmu.",
  papan: "Sorotan & kartu kutipan.",
}
```

- [ ] **Step 5: `Room3D.tsx`.** Modul ini dimuat lazy, jadi impor ke `LobbyScene` hanya ada di sini.

```tsx
import { useEffect, useRef, useState } from "react"
import { LobbyScene, type LobbySceneHandle } from "@/components/lobby/LobbyScene"
import { ANDA_START, type HotspotId } from "@/components/lobby/scene/layout"
import { LANDING_HOTSPOTS } from "./landing-hotspots"

/** Where the camera drifts while the room plays behind the hero. */
const DRIFT: Array<HotspotId> = ["meja-baca", "perapian", "papan", "meja-admin"]
const DRIFT_MS = 8000

/** The reading room for visitors: no member data, label-only places. */
export default function Room3D({
  interactive,
  paused,
  onLive,
  onNote,
}: {
  interactive: boolean
  paused: boolean
  onLive: (live: boolean) => void
  onNote: (id: HotspotId) => void
}) {
  const scene = useRef<LobbySceneHandle>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    if (interactive || paused || !live) return
    let step = 0
    const timer = window.setInterval(() => {
      step = (step + 1) % DRIFT.length
      scene.current?.showSpot(DRIFT[step])
    }, DRIFT_MS)
    return () => window.clearInterval(timer)
  }, [interactive, paused, live])

  return (
    <div className="landing-room" inert={!interactive || undefined}>
      <LobbyScene
        ref={scene}
        hotspots={LANDING_HOTSPOTS}
        anda={ANDA_START}
        paused={paused}
        onActivate={(id) => onNote(id)}
        onTap={(id) => id && onNote(id)}
        onLiveChange={(next) => {
          setLive(next)
          onLive(next)
        }}
      />
    </div>
  )
}
```

  - Cek nama dan tipe prop `onLiveChange` di `LobbyScene` (baris ±130-140), lalu sesuaikan.
  - Bila `showSpot` melompat (tidak beranimasi) sehingga drift terasa kasar, hapus drift. Ruangan tetap hidup (api, lampu). Catat keputusannya di laporan.
  - Bila `inert` sebagai prop React ditolak tipe, pakai `inert={interactive ? undefined : true}` atau atribut lewat `ref`.

- [ ] **Step 6: Tes `RoomExplorer` (gagal).** Mock `./Room3D` supaya tes tidak memuat three.js:

```tsx
import { act, fireEvent, render, screen } from "@testing-library/react"
import { createRef } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { RoomExplorer } from "./RoomExplorer"

vi.mock("./Room3D", () => ({
  default: ({ onLive }: { onLive: (live: boolean) => void }) => {
    onLive(true)
    return <div data-testid="room-3d" />
  },
}))

function setup(exploring: boolean) {
  const back = createRef<HTMLButtonElement>()
  const hero = createRef<HTMLElement>()
  const onExit = vi.fn()
  const view = render(
    <>
      <header ref={hero} />
      <button ref={back}>Jelajahi</button>
      <RoomExplorer exploring={exploring} onExit={onExit} returnFocusTo={back} heroRef={hero} />
    </>
  )
  return { back, onExit, view }
}

describe("RoomExplorer", () => {
  beforeEach(() => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
  })

  it("loads nothing on a phone until exploring", () => {
    setup(false)
    expect(screen.queryByTestId("room-3d")).toBeNull()
  })

  it("opens the room, focuses Kembali and leaves on Escape", async () => {
    const { onExit } = setup(true)
    expect(await screen.findByTestId("room-3d")).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Ruang baca 3D, bisa diputar" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Kembali/ })).toHaveFocus()
    fireEvent.keyDown(window, { key: "Escape" })
    expect(onExit).toHaveBeenCalled()
  })

  it("gives focus back to the explore button when it closes", async () => {
    const { back, view, onExit } = setup(true)
    await screen.findByTestId("room-3d")
    view.rerender(
      <>
        <header />
        <button ref={back}>Jelajahi</button>
        <RoomExplorer exploring={false} onExit={onExit} returnFocusTo={back} heroRef={{ current: null }} />
      </>
    )
    await act(async () => {})
    expect(back.current).toHaveFocus()
  })
})
```

  Tambahkan tes keempat untuk kegagalan memuat. Pakai `vi.doMock` di dalam tes, atau ubah mock menjadi fungsi yang bisa melempar lewat variabel modul. Isinya: `exploring` dengan modul yang melempar → teks "Ruang 3D tidak bisa dibuka di perangkat ini." tampil (`role="alert"`) dan `onExit` dipanggil.

- [ ] **Step 7: `RoomExplorer.tsx`.**

```tsx
import { Link } from "@tanstack/react-router"
import {
  Component,
  type ReactNode,
  type RefObject,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
} from "react"
import { buttonVariants } from "@/components/ui/button"
import type { HotspotId } from "@/components/lobby/scene/layout"
import { LANDING_NOTES } from "./landing-hotspots"
import { readAutoloadEnv, shouldAutoloadRoom } from "./room-autoload"

const Room3D = lazy(() => import("./Room3D"))

const FAILED = "Ruang 3D tidak bisa dibuka di perangkat ini."

class LoadGuard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * The room behind the landing page (spec landing §3.4, §4.3): by itself on
 * capable wide screens, and on demand ("Jelajahi") everywhere.
 */
export function RoomExplorer({
  exploring,
  onExit,
  returnFocusTo,
  heroRef,
}: {
  exploring: boolean
  onExit: () => void
  returnFocusTo: RefObject<HTMLButtonElement | null>
  heroRef: RefObject<HTMLElement | null>
}) {
  const [ambient, setAmbient] = useState(false)
  const [live, setLive] = useState(false)
  const [heroVisible, setHeroVisible] = useState(true)
  const [note, setNote] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const back = useRef<HTMLButtonElement>(null)
  const wasExploring = useRef(exploring)

  // Decide once, when the page is idle, whether the room plays behind the hero.
  useEffect(() => {
    const decide = () => setAmbient(shouldAutoloadRoom(readAutoloadEnv()))
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(decide, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(decide, 1500)
    return () => window.clearTimeout(id)
  }, [])

  // Pause the room while the hero is scrolled away.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting))
    observer.observe(hero)
    return () => observer.disconnect()
  }, [heroRef])

  // Entering: lock the page, focus Kembali; leaving: give focus back.
  useEffect(() => {
    if (exploring) {
      setNote(null)
      window.scrollTo({ top: 0 })
      document.documentElement.style.overflow = "hidden"
      back.current?.focus()
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") onExit()
      }
      window.addEventListener("keydown", onKeyDown)
      return () => {
        document.documentElement.style.overflow = ""
        window.removeEventListener("keydown", onKeyDown)
      }
    }
    if (wasExploring.current) returnFocusTo.current?.focus()
  }, [exploring, onExit, returnFocusTo])
  useEffect(() => {
    wasExploring.current = exploring
  }, [exploring])

  const mounted = (ambient || exploring) && !failed
  const fail = () => {
    setFailed(true)
    onExit()
  }

  return (
    <>
      {failed && (
        <p role="alert" className="landing-room-failed">
          {FAILED}
        </p>
      )}
      {mounted && (
        <div className="landing-room-layer" data-live={live ? "" : undefined} data-exploring={exploring ? "" : undefined}>
          <LoadGuard onFail={fail}>
            <Suspense fallback={null}>
              <Room3D
                interactive={exploring}
                paused={!exploring && !heroVisible}
                onLive={setLive}
                onNote={(id: HotspotId) => setNote(LANDING_NOTES[id] ?? null)}
              />
            </Suspense>
          </LoadGuard>
        </div>
      )}
      {exploring && (
        <section className="landing-explore" role="region" aria-label="Ruang baca 3D, bisa diputar">
          <button ref={back} type="button" className="landing-explore-button landing-explore-back" onClick={onExit}>
            ← Kembali
          </button>
          {!live && <p className="landing-explore-loading">Menyiapkan ruang baca…</p>}
          {note && (
            <p role="status" className="landing-explore-note">
              {note}
            </p>
          )}
          <p className="landing-explore-hint">
            <span className="landing-only-wide">Seret untuk memutar ruangan · gulir untuk mendekat</span>
            <span className="landing-only-phone">Geser untuk memutar</span>
          </p>
          <Link to="/register" className={`${buttonVariants({ size: "lg" })} landing-explore-cta`}>
            Buat ruang bacamu
          </Link>
        </section>
      )}
    </>
  )
}
```

  - Tanpa WebGL atau dengan "kurangi gerakan", `LobbyScene` sendiri menampilkan gambar diam beserta titiknya. Jangan menduplikasi perilaku itu.
  - Bila `detectEnvironment().webgl` bernilai false saat masuk jelajah, tampilkan juga `FAILED` sebagai `role="status"` di dalam region, tetapi tetap biarkan region terbuka dengan gambar diam dan titik.

- [ ] **Step 8: Sambungkan di `LandingPage.tsx`.**
  - `const [exploring, setExploring] = useState(false)`, `const exploreButton = useRef<HTMLButtonElement>(null)`, `const hero = useRef<HTMLElement>(null)`.
  - `<div className="landing" data-exploring={exploring ? "" : undefined}>`.
  - `LandingHero` menerima `ref={hero}`: ubah `LandingHero` agar meneruskan `ref` ke `<header>` (React 19 menerima `ref` sebagai prop). Ia juga menerima `onExplore={() => setExploring(true)}`, `exploreRef={exploreButton}`, `exploreLabel={`(±${ROOM_DOWNLOAD_MB} MB)`}`.
  - `<RoomExplorer exploring={exploring} onExit={() => setExploring(false)} returnFocusTo={exploreButton} heroRef={hero} />` sebagai anak pertama `.landing`.
  - `onExit` dibuat stabil dengan `useCallback`, karena dipakai di dependensi efek.

- [ ] **Step 9: CSS jelajah + ukur unduhan.**
  - CSS di `src/styles.css`:

```css
/* The room on the landing page (spec landing §3.4). Fixed behind the hero,
   above the still backdrop; it fades in once live. */
.landing-room-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  opacity: 0;
  transition: opacity 0.4s cubic-bezier(0.22, 0.8, 0.24, 1);
}
.landing-room-layer[data-live] { opacity: 1; }
.landing-room-layer:not([data-exploring]) { pointer-events: none; }
.landing-room, .landing-room > * { position: absolute; inset: 0; }
.landing-hero-copy, .landing-book { transition: opacity 0.5s, transform 0.6s cubic-bezier(0.22, 0.8, 0.24, 1); }
.landing[data-exploring] .landing-hero-copy { opacity: 0; transform: translateX(-40px); pointer-events: none; }
.landing[data-exploring] .landing-book { opacity: 0; transform: translateX(80px); pointer-events: none; }
.landing[data-exploring] .landing-main,
.landing[data-exploring] .landing-closing,
.landing[data-exploring] .landing-footer { visibility: hidden; }
.landing-explore { position: fixed; inset: 0; z-index: 2; pointer-events: none; }
.landing-explore > * { pointer-events: auto; }
.landing-explore-back { position: absolute; left: 1rem; top: 1rem; }
.landing-explore-loading, .landing-explore-note, .landing-room-failed {
  position: absolute; left: 50%; translate: -50% 0;
  border-radius: 999px; padding: 0.4rem 0.9rem;
  background: rgb(11 21 24 / 0.88); font-size: 0.85rem;
}
.landing-explore-loading { top: 45%; }
.landing-explore-note { top: 4.5rem; border: 1px solid rgb(47 224 184 / 0.4); }
.landing-room-failed { position: fixed; z-index: 3; top: 1rem; }
.landing-explore-hint { position: absolute; left: 50%; bottom: 5rem; translate: -50% 0; font-size: 0.8rem; opacity: 0.85; }
.landing-explore-cta { position: absolute; right: 1rem; bottom: 1rem; }
.landing-only-wide { display: none; }
@media (min-width: 1024px) { .landing-only-wide { display: inline; } }
@media (prefers-reduced-motion: reduce) {
  .landing-room-layer, .landing-hero-copy, .landing-book { transition: none; }
}
```

  - Ukur unduhan:
    - jalankan `npm run build`;
    - jumlahkan ukuran (bukan gzip, sebab model `.glb` sudah terkompresi) berkas di `dist/client/assets` yang termuat hanya oleh `Room3D`: chunk `Room3D`, chunk stage/three, dan semua `.glb`. Pakai `ls -l` atau PowerShell `Get-ChildItem`;
    - bulatkan ke atas ke MB bulat dan isikan ke `ROOM_DOWNLOAD_MB`;
    - tulis rinciannya di laporan.

- [ ] **Step 10:** `npx vitest run --maxWorkers=2 src/components/landing` LULUS. Lalu lint, tsc, prettier, check.

- [ ] **Step 11: E2E.** Tambahkan ke `e2e/landing.spec.ts`:

```ts
const ROOM_FILES = /\.glb(\?|$)|\/scene\/stage|\/landing\/Room3D/

test("a phone loads the 3D room only when asked", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones wait for the button")
  const requested: Array<string> = []
  page.on("request", (request) => requested.push(request.url()))
  await page.goto("/")
  await hydrated(page)
  await page.waitForTimeout(3500) // longer than the idle decision (3 s)
  expect(requested.filter((url) => ROOM_FILES.test(url))).toEqual([])
  const explore = page.getByRole("button", { name: /Jelajahi ruang baca/ })
  await explore.click()
  await expect(page.getByRole("region", { name: "Ruang baca 3D, bisa diputar" })).toBeVisible()
  await expect.poll(() => requested.some((url) => /\/landing\/Room3D/.test(url))).toBe(true)
  await page.getByRole("button", { name: /Kembali/ }).click()
  await expect(page.getByRole("region", { name: "Ruang baca 3D, bisa diputar" })).toBeHidden()
  await expect(explore).toBeFocused()
})

test("with reduced motion the book stays flat and the room waits", async ({ browser, isMobile }) => {
  test.skip(isMobile, "the 3D book is for wide screens")
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const requested: Array<string> = []
  page.on("request", (request) => requested.push(request.url()))
  await page.goto("/")
  await hydrated(page)
  await page.waitForTimeout(3500)
  expect(requested.filter((url) => ROOM_FILES.test(url))).toEqual([])
  const transform = await page.locator(".landing-book-body").evaluate((el) => getComputedStyle(el).transform)
  expect(transform).toBe("none")
  await context.close()
})
```

  - `waitForTimeout` di sini disengaja. Yang diuji adalah *tidak adanya* permintaan setelah tenggat keputusan idle; tidak ada kejadian yang bisa ditunggu. Tulis alasan itu sebagai komentar di tes.
  - `baseURL` konteks baru: bila `browser.newContext` tidak mewarisi `baseURL`, pakai `test.use({ reducedMotion: "reduce", viewport: ... })` di `test.describe` tersendiri.
  - Jalankan `npx playwright test e2e/landing.spec.ts e2e/auth.spec.ts e2e/scene.spec.ts --project=desktop --project=mobile --workers=2`. Diharapkan: LULUS.

- [ ] **Step 12: Cek visual.**
  - Skrip Playwright sekali pakai di scratchpad. Desktop 1280×800: tunggu ruang hidup, lalu screenshot hero; klik "Jelajahi", lalu screenshot. Pixel 7: screenshot hero, klik "Jelajahi", tunggu siap, lalu screenshot.
  - Lihat hasilnya: judul terbaca, buku tidak terpotong, tombol terlihat.
  - Catat path screenshot di laporan, lalu hapus skripnya.

- [ ] **Step 13:** commit `feat(landing): the 3D reading room behind the hero and on demand`.

---

### Task 4: Privasi dan Ketentuan

**Files:**
- Modify: `src/routes/privacy.tsx`, `src/routes/terms.tsx`
- Modify: `e2e/landing.spec.ts`

**Interfaces:** tidak ada. Hanya teks; komponen `LegalPage` tidak berubah.

- [ ] **Step 1: E2E (gagal).** Tambahkan ke `e2e/landing.spec.ts`:

```ts
test("the legal pages cover AI meanings, data rights and the law", async ({ page }) => {
  await page.goto("/privacy")
  await expect(page.getByRole("heading", { name: "Arti buatan AI" })).toBeVisible()
  await expect(page.getByText(/tidak dikirim ke layanan AI/)).toBeVisible()
  await expect(page.getByRole("heading", { name: "Hakmu" })).toBeVisible()
  await expect(page.getByText(/UU 27\/2022/)).toBeVisible()
  await expect(page.getByText(/halaman depan Glosa tidak memakai cookie/i)).toBeVisible()
  await page.goto("/terms")
  for (const name of ["Apa adanya", "Batasan tanggung jawab", "Usia", "Kartu kutipan dan sorotan", "Laporan hak cipta", "Penghentian akun", "Hukum yang berlaku"]) {
    await expect(page.getByRole("heading", { name: new RegExp(name) })).toBeVisible()
  }
})
```

  Jalankan `npx playwright test e2e/landing.spec.ts -g "legal pages" --project=desktop --workers=1`. Diharapkan: GAGAL.

- [ ] **Step 2: `privacy.tsx`.**
  - Ganti `updated` ke tanggal hari pengerjaan (format seperti sekarang, misalnya "21 November 2026").
  - Di bagian "Kamus", setelah kalimat WordNet, tambahkan bagian baru:

```tsx
<h2>Arti buatan AI</h2>
<p>
  Sebagian arti di kamus Glosa dibuat sekali oleh AI (Claude, buatan
  Anthropic) secara offline, lalu disimpan di kamus kami. Kata yang kamu
  ketuk saat membaca tidak dikirim ke layanan AI; ia hanya dicari di kamus
  kami sendiri.
</p>

<h2>Halaman depan</h2>
<p>
  Halaman depan Glosa tidak memakai cookie, pelacak, atau analitik. Contoh
  buku di sana berjalan di peramban tanpa menghubungi server kami.
</p>
```

  - Ganti isi bagian "Hakmu" yang ada. Pertahankan kalimat lama yang masih benar dan gabungkan dengan:

```tsx
<p>
  Sesuai Undang-Undang Pelindungan Data Pribadi (UU 27/2022), kamu berhak
  mengakses, memperbaiki, dan menghapus data pribadimu, serta menarik
  persetujuanmu. Kamu bisa menghapus akun beserta semua datamu dari
  halaman Pengaturan, atau menghubungi kami di alamat di bawah. Kami
  menanggapi permintaan dalam waktu yang wajar.
</p>
<p>
  Pengguna di bawah 18 tahun memakai Glosa dengan izin orang tua atau
  wali.
</p>
```

  Baca bagian "Hakmu" yang ada dulu. Jangan menghapus hak yang sudah disebut, dan jangan menduplikasi kalimat.

- [ ] **Step 3: `terms.tsx`.**
  - Ganti `updated` ke tanggal yang sama.
  - Bagian 1–5 tetap. Ubah butir "Kami dapat menghapus file yang dilaporkan melanggar hak cipta." menjadi "Kami dapat menghapus file yang dilaporkan melanggar hak cipta (lihat bagian 9)."
  - Setelah bagian 5, tambahkan:

```tsx
<h2>6. Apa adanya</h2>
<p>
  Glosa disediakan apa adanya. Arti kamus, termasuk arti buatan AI, bisa
  keliru dan bukan jaminan ketepatan. Jangan memakainya untuk keperluan
  yang menuntut terjemahan resmi.
</p>
<h2>7. Batasan tanggung jawab</h2>
<p>
  Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak
  langsung yang timbul dari pemakaian Glosa, termasuk hilangnya data akibat
  gangguan di luar kendali kami.
</p>
<h2>8. Usia</h2>
<p>Pengguna di bawah 18 tahun memakai Glosa dengan izin orang tua atau wali.</p>
<h2>9. Laporan hak cipta</h2>
<p>
  Kirim laporan ke alamat kontak di bawah dengan identitasmu, bukti bahwa
  kamu pemegang hak atau kuasanya, judul karya, dan alasan laporan. Kami
  menghapus file yang terbukti melanggar dan dapat menutup akun yang
  berulang kali melanggar.
</p>
<h2>10. Kartu kutipan dan sorotan</h2>
<p>
  Kamu bertanggung jawab atas kutipan yang kamu bagikan. Bagikan cuplikan
  pendek dan sebutkan judul serta penulisnya.
</p>
<h2>11. Penghentian akun</h2>
<p>
  Kami dapat menangguhkan atau menutup akun yang melanggar ketentuan ini.
</p>
<h2>12. Hukum yang berlaku</h2>
<p>Ketentuan ini tunduk pada hukum Republik Indonesia.</p>
```

  - Butir "Perubahan layanan" (bagian 5) sudah menjanjikan pemberitahuan. Pemberitahuan ke pengguna lama di luar cakupan kode plan ini dan dicatat untuk pemilik.

- [ ] **Step 4:** jalankan E2E Step 1. Diharapkan: LULUS. Lalu `npx vitest run --maxWorkers=2 src/lib/wording.test.ts`, prettier, lint, tsc, check.

- [ ] **Step 5:** commit `docs(landing): privacy and terms for production (AI meanings, UU PDP, liability, law)`.

---

### Task 5: Verifikasi akhir

**Files:** hanya bila ada tes lain yang rusak. Laporkan setiap berkas yang diubah.

- [ ] **Step 1: Verifikasi penuh.**
  - `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run check`, `npm run build`;
  - `npx playwright test --project=desktop --project=mobile --project=offline --workers=2`;
  - `npx playwright test --project=lobby-3d --no-deps --workers=1`.

  Diharapkan: semua LULUS. Bila E2E lain gagal karena halaman `/` berubah (mis. mencari "Selamat datang di Glosa", atau dua link bernama sama), perbaiki locator-nya ke halaman baru lalu ulangi. Perubahan kode aplikasi demi tes harus dilaporkan.

- [ ] **Step 2: Muatan awal.**
  - Setelah `npm run build` dan `npm run preview` (atau server preview yang dipakai proyek `offline`), buka `/` di Playwright dengan viewport HP.
  - Pastikan tidak ada permintaan ke berkas `.glb`, chunk `Room3D`, atau chunk three.js sebelum "Jelajahi" diketuk. Cara memastikannya: cocokkan nama chunk di `dist/client/assets` dengan URL permintaan.
  - Catat hasilnya di laporan.

- [ ] **Step 3:** commit perbaikan locator bila ada: `test(landing): ...`.

- [ ] **Step 4: Daftar cek pemilik** (dilaporkan, tidak dikerjakan agen):
  - hero di HP: cepat, dan halaman buku bisa diketuk;
  - "Jelajahi" di HP: ukurannya masuk akal, ruangan bisa diputar, "Kembali" berfungsi;
  - desktop: ruang 3D muncul halus di belakang, buku miring mengikuti kursor, kotak arti terangkat;
  - pratinjau link di WhatsApp menampilkan `og-landing.jpg`. Ini baru bekerja di glos-a.tech, karena `og:image` menunjuk ke `SITE_ORIGIN`;
  - Privasi dan Ketentuan: dibaca sekali oleh orang yang paham hukum Indonesia (UU PDP);
  - ganti `LEGAL_CONTACT_EMAIL` dengan alamat sungguhan di glos-a.tech sebelum produksi;
  - pemberitahuan perubahan Ketentuan ke pengguna lama, bila perlu.
