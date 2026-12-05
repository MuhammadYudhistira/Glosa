# Tahap 3H: Ruang Studi Gotik — Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ruang baca 3D diganti dengan ruang studi gotik dua lantai di pulau melayang, yang hanya punya 4 benda yang bisa dipakai. Ditambah animasi masuk dari luar sekali per perangkat, tab Sorotan di Kosakata, tab Kilas balik di Kebiasaan, dan toko yang disembunyikan.

**Architecture:**
- **Halaman lebih dulu** (Task 1–3): tab, pengalihan, toko disembunyikan. Pekerjaan ini terpisah dari adegan 3D dan bisa diuji sendiri.
- **Logika murni** (Task 4): peta bintang dan linimasa animasi masuk.
- **Pergantian adegan** (Task 5): data ruangan baru, 4 hotspot, dan API stage baru. Ruangan masih berupa kerangka.
- **Isi visual** (Task 6–7): ruangan, bangunan luar, dan suasana diporting dari mockup yang disetujui. **Task 8 adalah titik cek pemilik.**
- **Penyambungan** (Task 9–11b): isi bertanda dan momen, animasi masuk di React, tokoh Anda dewasa dan kegiatannya, kontrol tokoh (WASD, joystick).
- **Penutup** (Task 12–13): gambar diam, kinerja, pembersihan, dan E2E.

**Tech Stack:** React 19, TanStack Router/Start, three.js 0.160 (`three/addons`), Vitest (jsdom), Playwright, Tailwind 4.

**Spec:** [`docs/superpowers/specs/2026-12-04-tahap-3h-ruang-studi-gotik-design.md`](../specs/2026-12-04-tahap-3h-ruang-studi-gotik-design.md), ditambah [`2026-12-05-tahap-3h-tokoh-dewasa-dan-kontrol-design.md`](../specs/2026-12-05-tahap-3h-tokoh-dewasa-dan-kontrol-design.md) (Task 11, 11b, 13)
**Rujukan visual (sumber kebenaran untuk bentuk, warna, dan posisi):** [`docs/superpowers/specs/mockups/ruang-studi-gotik.html`](../specs/mockups/ruang-studi-gotik.html)

## Global Constraints

- **Bahasa UI:** Indonesia, tema rumah. Nama benda yang dipakai:
  - "Rak buku", "Kursi baca", "Meja tulis", "Peta bintang";
  - tab "Kata" / "Sorotan" dan "Kebiasaan" / "Kilas balik";
  - tombol "Lewati".
- **Hotspot tepat 4**, dengan `HotspotId = "rak" | "meja-baca" | "katalog" | "peta-bintang"`. Urutan tab sama: rak, meja-baca, katalog, peta-bintang.
- **Hiasan** tidak punya volume pilih, tidak menyala saat diarahkan kursor, dan tidak punya cincin (spec §3.6).
- **Gerak suasana** hanya di kualitas `"tinggi"`, mode `"normal"`, dan tidak di belakang popup. Bila hanya gerak suasana yang berjalan, frame paling banyak 30 per detik.
- **Kamera** tetap `CAMERA_OFFSET = [40, 40, 40]`, tidak bisa diputar (spec §3.1).
- **Koordinat aplikasi = koordinat mockup + 4** pada x dan z. Mockup memakai lantai −4..4; aplikasi memakai 0..8. Dinding belakang ada di Z = 0, dinding kiri di X = 0, y tetap.
- **Tanpa dependensi npm baru.** Tanpa model `.glb`: semua dibuat lewat kode (`kit.ts`).
- **Lampu titik** paling banyak 4 di kualitas tinggi dan 2 di kualitas rendah (spec §5.3). Tekstur kanvas paling besar 1024 px.
- **Tabel, fungsi server, dan perolehan koin** tidak diubah. `SHOP_ENABLED = false`.
- **Vitest** dijalankan dari PowerShell. Di Git Bash, semua berkas gagal dengan "no tests". Perintahnya `npx vitest run <path>`.
- **E2E lokal** pakai `--workers=2`. Bila port 3000 dipakai proyek lain, jalankan di 3100.
- **Pesan commit** diakhiri dengan `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Peta berkas

| Berkas | Tanggung jawab | Task |
|---|---|---|
| `src/components/lobby/PopupTabs.tsx` (baru) | Dua tautan tab di atas isi popup | 1 |
| `src/routes/_member/_lobi/vocabulary.tsx` | Tab Kata / Sorotan | 1 |
| `src/routes/_member/_lobi/highlights.tsx` | Pengalihan ke `/vocabulary?tab=sorotan` | 1 |
| `src/routes/_member/_lobi/habits.tsx` | Tab Kebiasaan / Kilas balik | 2 |
| `src/routes/_member/_lobi/recap.tsx` | Pengalihan ke `/habits?tab=kilas-balik` | 2 |
| `src/lib/recap/bubble.ts` (hapus) | Gelembung kilas balik | 2 |
| `src/lib/shop/flag.ts` (baru) | `SHOP_ENABLED` | 3 |
| `src/routes/_member/_lobi/shop.tsx` | Pengalihan selama toko tersembunyi | 3 |
| `src/routes/_member/_lobi/shelf.tsx` | Baris "N buku belum diberi genre · Atur" | 3 |
| `src/lib/star-map.ts` (baru) | Hari baca bulan ini dan posisi bintang | 4 |
| `src/components/lobby/scene/intro.ts` (baru) | Linimasa animasi masuk (murni) | 4 |
| `src/components/lobby/intro-seen.ts` (baru) | Penanda "sudah dilihat" di perangkat | 4 |
| `src/components/lobby/scene/layout.ts` | Data ruangan baru | 5 |
| `pick-volumes.ts`, `ring-spots.ts`, `activities.ts`, `highlight.ts` | Mengikuti 4 hotspot | 5 |
| `room-signals.ts`, `room-memory.ts`, `place-status.ts`, `lobby-data.ts` | Sinyal dan snapshot baru | 5 |
| `stage.ts`, `LobbyCanvas.tsx`, `LobbyScene.tsx`, `LobbyStage.tsx` | API stage baru | 5 |
| `scene/textures.ts` (baru) | Tekstur kanvas ruangan dan luar | 6 |
| `scene/room.ts` (ditulis ulang) | Bangunan dalam: dinding, jendela, perapian, rak, balkon, tangga, perabot, hiasan | 6 |
| `scene/lights.ts` (baru) | Lampu titik, sinar jendela, langit di kaca | 6 |
| `scene/exterior.ts` (baru) | Bangunan luar, pulau, langit latar | 7 |
| `scene/atmosphere.ts` (baru) | Awan, burung, kunang-kunang, debu, asap, bendera | 7 |
| `scene/frame-loop.ts` | Batas 30 fps untuk gerak suasana | 7 |
| `scene/shelf-books.ts`, `scene/gallery.ts` (baru), `scene/star-map.ts` (baru) | Isi bertanda | 9 |
| `LobbyScene.tsx`, `LobbyStage.tsx`, `IntroSkip.tsx` (baru) | Animasi masuk di React | 10 |
| `activities.ts`, `motion.ts`, `people.ts` | Tokoh dewasa, 4 kegiatan, jalan di lantai bawah | 11 |
| `scene/steer.ts` (baru), `use-drive-keys.ts`, `use-drive.ts`, `Joystick.tsx` (baru) | Kontrol tokoh: WASD, joystick, kartu dari kedekatan | 11b |
| `scripts/lobby-harness*`, `src/assets/lobby/still/*` | Harness dan gambar diam | 5, 7, 12 |
| `e2e/*.spec.ts` | E2E | 13 |

---

### Task 1: Tab Sorotan di Kosakata

**Files:**
- Create: `src/components/lobby/PopupTabs.tsx`
- Create: `src/components/lobby/PopupTabs.test.tsx`
- Modify: `src/routes/_member/_lobi/vocabulary.tsx`
- Modify: `src/routes/_member/_lobi/highlights.tsx`
- Modify: `src/components/lobby/HighlightsPanel.tsx` (hanya bila tautan internalnya mengarah ke `/highlights`)
- Test: `src/routes/_member/_lobi/vocabulary.test.tsx` (buat bila belum ada; ikuti pola tes route lain di repo)

**Interfaces:**
- Produces: `PopupTabs({ tabs, label }: { label: string; tabs: ReadonlyArray<{ key: string; label: string; current: boolean; link: LinkProps }> })`. Task 2 memakainya.
- Produces: search `/vocabulary` = `{ buku?: string; tab?: "sorotan"; warna?: HighlightColor }`. Tanpa `tab` berarti tab Kata.

- [ ] **Step 1: Tulis tes yang gagal untuk `PopupTabs`**

```tsx
// src/components/lobby/PopupTabs.test.tsx
import { render, screen } from "@testing-library/react"
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router"
import { describe, expect, it } from "vitest"
import { PopupTabs } from "./PopupTabs"

function renderTabs(current: "kata" | "sorotan") {
  const rootRoute = createRootRoute({
    component: () => (
      <PopupTabs
        label="Kosakata"
        tabs={[
          { key: "kata", label: "Kata", current: current === "kata", link: { to: "/" } },
          { key: "sorotan", label: "Sorotan", current: current === "sorotan", link: { to: "/", search: { tab: "sorotan" } } },
        ]}
      />
    ),
  })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  })
  return render(<RouterProvider router={router} />)
}

describe("PopupTabs", () => {
  it("names the group and marks only the current tab", async () => {
    renderTabs("sorotan")
    const nav = await screen.findByRole("navigation", { name: "Kosakata" })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Sorotan" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Kata" })).not.toHaveAttribute("aria-current")
  })
})
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run (PowerShell): `npx vitest run src/components/lobby/PopupTabs.test.tsx`
Expected: FAIL, "Failed to resolve import ./PopupTabs".

- [ ] **Step 3: Implementasi `PopupTabs`**

```tsx
// src/components/lobby/PopupTabs.tsx
import { Link, type LinkProps } from "@tanstack/react-router"
import { cn } from "@/lib/utils"

export type PopupTab = {
  key: string
  label: string
  current: boolean
  link: LinkProps
}

/**
 * Two views of one popup, as links (spec 3H §4.2): the URL says which one is
 * open, so Back and shared links work. Not a tablist: each tab is a page.
 */
export function PopupTabs({
  label,
  tabs,
  className,
}: {
  label: string
  tabs: ReadonlyArray<PopupTab>
  className?: string
}) {
  return (
    <nav aria-label={label} className={cn("popup-tabs", className)}>
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          {...tab.link}
          replace
          aria-current={tab.current ? "page" : undefined}
          className="popup-tab"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
```

Tambahkan gaya ke `src/styles.css` (atau CSS global tempat `.reader-tabs` didefinisikan; cari dengan `grep -rn "reader-tabs" src`). Pakai tampilan pil yang sama dengan `.reader-tabs`/`.reader-tab`, dan buat `[aria-current="page"]` terlihat aktif:

```css
.popup-tabs { display: flex; gap: 0.25rem; padding: 0.25rem; border-radius: 999px; background: var(--color-panel); width: fit-content; }
.popup-tab { padding: 0.375rem 0.875rem; border-radius: 999px; font-size: 0.875rem; color: var(--color-muted-foreground); }
.popup-tab[aria-current="page"] { background: var(--color-background); color: var(--color-foreground); font-weight: 600; }
```

(Sesuaikan nama variabel warna dengan yang dipakai `.reader-tab`.)

- [ ] **Step 4: Jalankan tes, pastikan lulus**

Run: `npx vitest run src/components/lobby/PopupTabs.test.tsx`
Expected: PASS.

- [ ] **Step 5: Tab di Kosakata**

Di `vocabulary.tsx`:
- `validateSearch` menerima `tab` (`"sorotan"` atau undefined) dan `warna` (`HIGHLIGHT_COLORS.find(...)`, seperti di `highlights.tsx`).
- Di dalam `LobbyPopup`, paling atas, render `PopupTabs` dengan label `"Kosakata"`:
  - "Kata" → `{ to: "/vocabulary", search: { buku } }`;
  - "Sorotan" → `{ to: "/vocabulary", search: { tab: "sorotan" } }`.
- Bila `tab === "sorotan"`, isinya adalah isi `HighlightsPage` sekarang: `useHighlights(MAX_HIGHLIGHTS, online && !offline)` dan `<HighlightsPanel state books onRetry />`, dengan saringan `buku`/`warna` dari search.
- Bila tidak, isinya tetap seperti sekarang.
- Efek `rememberVocabSeen(total)` tetap jalan di kedua tab.
- `head` → `"Kosakata — Glosa"`.

`HighlightsPanel` mungkin menulis saringan ke URL `/highlights`. Cek dengan `grep -n "highlights" src/components/lobby/HighlightsPanel.tsx`. Bila begitu, ubah tujuannya ke `/vocabulary` dengan `tab: "sorotan"`.

- [ ] **Step 6: Pengalihan `/highlights`**

`highlights.tsx` menjadi:

```tsx
import { createFileRoute, redirect } from "@tanstack/react-router"
import { HIGHLIGHT_COLORS } from "@/lib/annotations/types"

/** Sorotan lives in Kosakata now (spec 3H §4.2); old links keep working. */
export const Route = createFileRoute("/_member/_lobi/highlights")({
  beforeLoad: ({ search }) => {
    const s = search as Record<string, unknown>
    throw redirect({
      to: "/vocabulary",
      search: {
        tab: "sorotan",
        buku: typeof s.buku === "string" ? s.buku : undefined,
        warna: HIGHLIGHT_COLORS.find((color) => color === s.warna),
      },
      replace: true,
    })
  },
})
```

Jalankan `npx tsr generate` bila routeTree perlu diperbarui.

- [ ] **Step 7: Tes route Kosakata**

Tes di `src/routes/_member/_lobi/vocabulary.test.tsx`, ikuti pola tes route lain di repo (cari dengan `ls src/routes/_member/_lobi/*.test.tsx`; bila belum ada, uji `VocabularyPage` lewat helper render route di `src/test/`). Kasus:
- tanpa `tab`, link "Kata" punya `aria-current="page"` dan daftar kata tampil;
- dengan `tab=sorotan`, `HighlightsPanel` tampil;
- `/highlights?buku=b1` dialihkan ke `/vocabulary?tab=sorotan&buku=b1`.

Pindahkan tes yang ada untuk halaman `/highlights` ke sini (cari dengan `grep -rln "/highlights" src e2e`).

- [ ] **Step 8: Jalankan tes yang terkait**

Run: `npx vitest run src/components/lobby src/routes`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add -A src/components/lobby/PopupTabs.tsx src/components/lobby/PopupTabs.test.tsx src/routes src/styles.css src/components/lobby/HighlightsPanel.tsx
git commit -m "feat(3h): Sorotan jadi tab di Kosakata; /highlights dialihkan

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Tab Kilas balik di Kebiasaan, gelembung dihapus

**Files:**
- Modify: `src/routes/_member/_lobi/habits.tsx`
- Modify: `src/routes/_member/_lobi/recap.tsx`
- Delete: `src/lib/recap/bubble.ts`, `src/lib/recap/bubble.test.ts`
- Modify: `src/components/lobby/LobbyBubbles.tsx`, `LobbyBubbles.test.tsx` (hapus `RecapBubbleNote`)
- Modify: `src/components/lobby/LobbyStage.tsx`, `LobbyStage.test.tsx` (hapus state dan efek `recapBubble`)
- Modify: `src/lib/local/keys.ts` (hapus `RECAP_BUBBLE_KEY`)
- Modify: semua pemanggil `navigate({ to: "/recap" ... })` dan `Link to="/recap"` (cari dengan `grep -rn "\"/recap\"" src`)

**Interfaces:**
- Consumes: `PopupTabs` (Task 1).
- Produces: search `/habits` = `{ tab?: "kilas-balik"; periode?: string }`.

- [ ] **Step 1: Tes yang gagal**

Di tes route Kebiasaan (`src/routes/_member/_lobi/habits.test.tsx`, ikuti pola Task 1 Step 7):
- tanpa `tab`, `HabitPanel` tampil dan link "Kebiasaan" punya `aria-current="page"`;
- dengan `tab=kilas-balik&periode=2026-11`, `RecapPanel` tampil untuk periode November 2026;
- `/recap?periode=2026-11` dialihkan ke `/habits?tab=kilas-balik&periode=2026-11`.

Di `LobbyStage.test.tsx`, ganti tes gelembung kilas balik dengan: "tidak ada gelembung 'sudah siap' di awal bulan". Render dengan `habit.today = "2026-12-02"` dan hari baca di November, lalu `expect(screen.queryByText(/sudah siap/)).toBeNull()`.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/routes/_member/_lobi/habits.test.tsx src/components/lobby/LobbyStage.test.tsx`
Expected: FAIL. Tab belum ada, dan gelembung masih tampil.

- [ ] **Step 3: Implementasi**

`habits.tsx`:
- `validateSearch` → `{ tab: search.tab === "kilas-balik" ? "kilas-balik" : undefined, periode: typeof search.periode === "string" ? search.periode : undefined }`.
- Label popup "Kebiasaan baca". `PopupTabs` dengan label "Kebiasaan baca":
  - "Kebiasaan" → `{ to: "/habits" }`;
  - "Kilas balik" → `{ to: "/habits", search: { tab: "kilas-balik" } }`.
- Tab Kilas balik memindahkan isi `RecapPage` sekarang apa adanya ke komponen `RecapTab` di berkas yang sama: `useRecap`, `firstDay`, dan `onPick`. `onPick` kini menavigasi ke `{ to: "/habits", search: { tab: "kilas-balik", periode: key === periodKey(parsePeriod(undefined, today)) ? undefined : key } }`.

`recap.tsx` menjadi pengalihan, dengan pola sama seperti Task 1 Step 6:

```tsx
import { createFileRoute, redirect } from "@tanstack/react-router"

/** Kilas balik lives in Kebiasaan now (spec 3H §4.2); old links keep working. */
export const Route = createFileRoute("/_member/_lobi/recap")({
  beforeLoad: ({ search }) => {
    const periode = (search as Record<string, unknown>).periode
    throw redirect({
      to: "/habits",
      search: { tab: "kilas-balik", periode: typeof periode === "string" ? periode : undefined },
      replace: true,
    })
  },
})
```

Hapus juga:
- `bubble.ts` dan tesnya;
- `RecapBubbleNote`;
- di `LobbyStage`: `recapBubble`, `setRecapBubble`, efek `recapBubbleFor`, `shownBubbleKey`, dan `bubbles.tanaman`;
- `RECAP_BUBBLE_KEY`.

`LibraryMap.onRecap` dihapus dari pemanggilan (berkasnya sendiri dihapus di Task 5); sementara ini arahkan ke `/habits?tab=kilas-balik`.

Ubah tautan lain ke `/recap` (hasil grep) menjadi `/habits?tab=kilas-balik`.

- [ ] **Step 4: Jalankan tes**

Run: `npx vitest run src/routes src/components/lobby src/lib/recap`
Expected: PASS.

- [ ] **Step 5: Typecheck dan commit**

Run: `npx tsc --noEmit`
Expected: tanpa error.

```bash
git add -A src
git commit -m "feat(3h): Kilas balik jadi tab di Kebiasaan; gelembung kilas balik dihapus

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Toko disembunyikan, baris "Atur" di Rak Saya, tombol di catatan rak kosong

**Files:**
- Create: `src/lib/shop/flag.ts`
- Modify: `src/routes/_member/_lobi/shop.tsx`
- Modify: `src/components/lobby/LobbyTopBar.tsx` (saldo koin, bila ada di sana; cari dengan `grep -rn "balance\|koin" src/components`)
- Modify: `src/components/review/FinishCardDialog.tsx:232-233`
- Modify: `src/routes/_member/_lobi/shelf.tsx`
- Modify: `src/components/lobby/LobbyBubbles.tsx` (`ShelfWelcome` dengan tombol)
- Test: `src/lib/shop/flag.test.ts`, `src/components/review/FinishCardDialog.test.tsx`, tes Rak Saya yang ada (cari dengan `ls src/routes/_member/_lobi/shelf*.test.tsx src/components/shelf/*.test.tsx`)

**Interfaces:**
- Produces: `export const SHOP_ENABLED = false` dari `@/lib/shop/flag`.
- Produces: `ShelfWelcome({ className, onBring }: { className?: string; onBring?: () => void })`.

- [ ] **Step 1: Tes yang gagal**

```ts
// src/lib/shop/flag.test.ts
import { expect, it } from "vitest"
import { SHOP_ENABLED } from "./flag"

it("keeps the decor shop hidden until its new design (spec 3H §4.4)", () => {
  expect(SHOP_ENABLED).toBe(false)
})
```

Di `FinishCardDialog.test.tsx` tambahkan: dengan `summary.coins = 5`, teks `/koin/` tidak ada.

Di tes Rak Saya tambahkan:
- dengan 2 buku tanpa genre, tombol "Atur" ada di baris "2 buku belum diberi genre";
- klik "Atur" membuka dialog `TrolleyPanel` (cari judul dialognya di `TrolleyPanel.tsx`);
- tanpa buku tanpa genre, baris itu tidak ada.

Tes `/shop`: route dialihkan ke `/lobby`.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/lib/shop/flag.test.ts src/components/review src/routes`
Expected: FAIL.

- [ ] **Step 3: Implementasi**

```ts
// src/lib/shop/flag.ts
/**
 * The decor shop is hidden until it is redesigned (spec 3H §4.4): its
 * tables, server functions and coin awards stay, the balance keeps growing.
 */
export const SHOP_ENABLED = false
```

- `shop.tsx`: tambahkan `beforeLoad: () => { if (!SHOP_ENABLED) throw redirect({ to: "/lobby", replace: true }) }`. Komponen `ShopPage` tetap ada.
- `FinishCardDialog.tsx`: `{SHOP_ENABLED && summary.coins > 0 && (...)}`.
- Saldo koin di bilah atas (bila ada) dibungkus `SHOP_ENABLED &&`.
- `shelf.tsx`: di bawah `CollectionBar`, saat `counts.troli > 0`, tampilkan

  ```tsx
  <p className="flex items-center gap-2 text-sm">
    {`${counts.troli} buku belum diberi genre`}
    <Button size="sm" variant="outline" onClick={() => setSorting(true)}>Atur</Button>
  </p>
  ```

  lalu render `<TrolleyPanel open={sorting} onOpenChange={setSorting} books={books.filter((b) => b.genre === null)} onSaved={refresh} />`. Import dari `@/components/lobby/TrolleyPanel`.
- `ShelfWelcome`: terima `onBring`. Bila diberikan, tampilkan `<Button size="sm" onClick={onBring}>Bawa buku</Button>` di bawah `NoteBubble`.

- [ ] **Step 4: Jalankan tes**

Run: `npx vitest run src/lib/shop src/components src/routes`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A src
git commit -m "feat(3h): toko disembunyikan; pilah buku tanpa genre dari Rak Saya

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Logika murni: peta bintang, animasi masuk, penanda perangkat

**Files:**
- Create: `src/lib/star-map.ts`, `src/lib/star-map.test.ts`
- Create: `src/components/lobby/scene/intro.ts`, `src/components/lobby/scene/intro.test.ts`
- Create: `src/components/lobby/intro-seen.ts`, `src/components/lobby/intro-seen.test.ts`
- Modify: `src/lib/local/keys.ts`

**Interfaces:**
- Produces:
  - `monthOf(day: string): string`
  - `readingDaysOfMonth(days: ReadonlyArray<HabitDay>, today: string): Array<number>`
  - `STAR_COUNT = 31`
  - `starPoint(n: number): readonly [number, number]`
- Produces:
  - `INTRO_SECONDS = 2.8`, `INTRO_HOLD = 0.6`
  - `type IntroFrame = { camera: number; roofLift: number; shell: number; done: boolean }`
  - `introAt(t: number): IntroFrame`
  - `shouldPlayIntro(input: { seen: boolean; quality: Quality; reducedMotion: boolean }): boolean`
- Produces: `INTRO_SEEN_KEY = "glosa:intro-seen-v1"`, `readIntroSeen(): boolean`, `rememberIntroSeen(): void`.

- [ ] **Step 1: Tes yang gagal**

```ts
// src/lib/star-map.test.ts
import { describe, expect, it } from "vitest"
import type { HabitDay } from "@/lib/habit/types"
import { STAR_COUNT, monthOf, readingDaysOfMonth, starPoint } from "./star-map"

const day = (d: string, seconds: number, goalMinutes: number | null = 10): HabitDay => ({ day: d, seconds, goalMinutes })

describe("readingDaysOfMonth (spec 3H §3.5)", () => {
  it("counts this month's days whose goal was met, up to today, as dates", () => {
    const days = [
      day("2026-11-30", 900), // last month
      day("2026-12-01", 600), // met (10 min)
      day("2026-12-03", 120), // not met
      day("2026-12-04", 600),
      day("2026-12-04", 600), // the same day twice counts once
      day("2026-12-09", 900), // after today
    ]
    expect(readingDaysOfMonth(days, "2026-12-04")).toEqual([1, 4])
  })
  it("is empty on the first day of a month without reading", () => {
    expect(readingDaysOfMonth([day("2026-11-30", 900)], "2026-12-01")).toEqual([])
  })
  it("knows the month of a day", () => {
    expect(monthOf("2026-12-04")).toBe("2026-12")
  })
})

describe("starPoint: one fixed place per date", () => {
  const points = Array.from({ length: STAR_COUNT }, (_, i) => starPoint(i + 1))
  it("puts every star inside the map", () => {
    for (const [x, y] of points) expect(Math.hypot(x, y)).toBeLessThanOrEqual(0.9)
  })
  it("keeps stars apart", () => {
    let min = Infinity
    for (let i = 0; i < points.length; i++)
      for (let j = i + 1; j < points.length; j++)
        min = Math.min(min, Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]))
    expect(min).toBeGreaterThan(0.1)
  })
  it("is the same every call", () => {
    expect(starPoint(17)).toEqual(starPoint(17))
  })
})
```

```ts
// src/components/lobby/scene/intro.test.ts
import { describe, expect, it } from "vitest"
import { INTRO_HOLD, INTRO_SECONDS, introAt, shouldPlayIntro } from "./intro"

describe("introAt (spec 3H §4.1)", () => {
  it("holds outside first", () => {
    expect(introAt(0)).toEqual({ camera: 0, roofLift: 0, shell: 1, done: false })
    expect(introAt(INTRO_HOLD)).toEqual({ camera: 0, roofLift: 0, shell: 1, done: false })
  })
  it("lifts the roof before the walls fade, and ends inside", () => {
    const early = introAt(INTRO_HOLD + 0.4)
    expect(early.roofLift).toBeGreaterThan(0)
    expect(early.shell).toBe(1)
    const end = introAt(INTRO_SECONDS)
    expect(end).toEqual({ camera: 1, roofLift: 1, shell: 0, done: true })
  })
  it("never takes longer than 3 seconds", () => {
    expect(INTRO_SECONDS).toBeLessThanOrEqual(3)
  })
  it("moves forward only", () => {
    let last = introAt(0)
    for (let t = 0.1; t <= INTRO_SECONDS; t += 0.1) {
      const now = introAt(t)
      expect(now.camera).toBeGreaterThanOrEqual(last.camera)
      expect(now.shell).toBeLessThanOrEqual(last.shell)
      last = now
    }
  })
})

describe("shouldPlayIntro", () => {
  it("plays once, on a moving room, without reduced motion", () => {
    expect(shouldPlayIntro({ seen: false, quality: "tinggi", reducedMotion: false })).toBe(true)
    expect(shouldPlayIntro({ seen: false, quality: "rendah", reducedMotion: false })).toBe(true)
    expect(shouldPlayIntro({ seen: true, quality: "tinggi", reducedMotion: false })).toBe(false)
    expect(shouldPlayIntro({ seen: false, quality: "diam", reducedMotion: false })).toBe(false)
    expect(shouldPlayIntro({ seen: false, quality: "tinggi", reducedMotion: true })).toBe(false)
  })
})
```

```ts
// src/components/lobby/intro-seen.test.ts
import { beforeEach, expect, it } from "vitest"
import { INTRO_SEEN_KEY } from "@/lib/local/keys"
import { readIntroSeen, rememberIntroSeen } from "./intro-seen"

beforeEach(() => localStorage.clear())

it("is unseen until remembered, then seen on this device", () => {
  expect(readIntroSeen()).toBe(false)
  rememberIntroSeen()
  expect(readIntroSeen()).toBe(true)
  expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe("1")
})
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/lib/star-map.test.ts src/components/lobby/scene/intro.test.ts src/components/lobby/intro-seen.test.ts`
Expected: FAIL, modul belum ada.

- [ ] **Step 3: Implementasi**

```ts
// src/lib/star-map.ts
import type { HabitDay } from "@/lib/habit/types"
import { goalSeconds } from "@/lib/reading-habit"

/** "YYYY-MM" of a day "YYYY-MM-DD". */
export const monthOf = (day: string): string => day.slice(0, 7)

/**
 * This month's reading days up to today, as dates (1..31), ascending: the
 * stars on the map (spec 3H §3.5). A reading day is a day whose goal was met
 * (spec 3B §3.2), as for the fire and the streak.
 */
export function readingDaysOfMonth(
  days: ReadonlyArray<HabitDay>,
  today: string
): Array<number> {
  const month = monthOf(today)
  const dates = new Set<number>()
  for (const d of days) {
    if (monthOf(d.day) !== month || d.day > today) continue
    if (d.seconds >= goalSeconds(d.goalMinutes)) dates.add(Number(d.day.slice(8, 10)))
  }
  return [...dates].sort((a, b) => a - b)
}

export const STAR_COUNT = 31
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/**
 * Where the star of date `n` (1..31) sits on the map, in a unit disc (x right,
 * y up): a sunflower spread, the same every month, so each month's reading
 * days draw their own constellation.
 */
export function starPoint(n: number): readonly [number, number] {
  const r = 0.86 * Math.sqrt((n - 0.5) / STAR_COUNT)
  const a = n * GOLDEN_ANGLE
  return [r * Math.cos(a), r * Math.sin(a)]
}
```

```ts
// src/components/lobby/scene/intro.ts
import type { Quality } from "./quality"

/** The whole intro, and how long the building is seen from outside first (spec 3H §4.1). */
export const INTRO_SECONDS = 2.8
export const INTRO_HOLD = 0.6

/** camera: 0 outside .. 1 at the room. roofLift: 0..1. shell: the front walls' opacity, 1..0. */
export type IntroFrame = { camera: number; roofLift: number; shell: number; done: boolean }

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => x * x * (3 - 2 * x)

export function introAt(t: number): IntroFrame {
  const u = clamp01((t - INTRO_HOLD) / (INTRO_SECONDS - INTRO_HOLD))
  return {
    camera: ease(u),
    roofLift: clamp01(u / 0.45) ** 2,
    shell: 1 - ease(clamp01((u - 0.25) / 0.45)),
    done: t >= INTRO_SECONDS,
  }
}

/** Once per device, where the room moves at all and motion is welcome. */
export function shouldPlayIntro(input: {
  seen: boolean
  quality: Quality
  reducedMotion: boolean
}): boolean {
  return !input.seen && input.quality !== "diam" && !input.reducedMotion
}
```

Di `keys.ts`, tambahkan:

```ts
/** Set once the intro from outside the library has played on this device (spec 3H §4.1); the version lets a new design play it again. */
export const INTRO_SEEN_KEY = "glosa:intro-seen-v1"
```

```ts
// src/components/lobby/intro-seen.ts
import { INTRO_SEEN_KEY } from "@/lib/local/keys"

export function readIntroSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) === "1"
  } catch {
    // Storage off: treated as seen, so the intro never plays on every visit.
    return true
  }
}

export function rememberIntroSeen(): void {
  try {
    localStorage.setItem(INTRO_SEEN_KEY, "1")
  } catch {
    // Nothing to keep it in.
  }
}
```

- [ ] **Step 4: Jalankan tes**

Run: perintah Step 2.
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/star-map.ts src/lib/star-map.test.ts src/components/lobby/scene/intro.ts src/components/lobby/scene/intro.test.ts src/components/lobby/intro-seen.ts src/components/lobby/intro-seen.test.ts src/lib/local/keys.ts
git commit -m "feat(3h): peta bintang dan linimasa animasi masuk (logika murni)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Pergantian ke ruang baru: data, 4 hotspot, API stage, kerangka

Task terbesar dan mekanis. Setelah task ini, aplikasi jalan dengan 4 hotspot di ruangan yang masih berupa kerangka (lantai, dua dinding tinggi, balkon, dan tangga sebagai kotak polos). Task 6–7 mengisi visualnya.

**Files:**
- Rewrite: `src/components/lobby/scene/layout.ts`, `layout.test.ts`
- Rewrite: `pick-volumes.ts`, `pick-volumes.test.ts`, `ring-spots.ts`, `ring-spots.test.ts`
- Modify: `highlight.ts`, `highlight.test.ts` (cincin di Point3)
- Modify: `activities.ts`, `activities.test.ts` (sementara: pemetaan 4 hotspot; pose baru di Task 11)
- Modify: `src/components/lobby/room-signals.ts`, `room-memory.ts` (dan tesnya), `place-status.ts`, `lobby-data.ts` (dan tesnya)
- Rewrite: `scene/room.ts` (kerangka sementara), `scene/stage.ts`
- Delete: `scene/decor.ts`, `skyline.ts`, `furniture.ts`, `furniture-builders.ts`, `shelves.ts`, `showcase.ts`, `plant.ts`, `models.ts`, `model-manifest.ts`, beserta tesnya; `src/assets/lobby/models/` (semua `.glb` dan `LICENSE.md`); `glb` di `assetsInclude` (vitest dan vite config) bila tidak dipakai lagi
- Delete: `LibraryMap.tsx`, `CorkboardPanel.tsx`, `AdminDeskCard.tsx` dan tesnya; popup `troli`, `meja-admin`, dan `papan` di `LobbyStage.tsx`
- Modify: `LobbyCanvas.tsx`, `LobbyScene.tsx`, `LobbyStage.tsx`, `HotspotLayer.tsx` (dan tesnya)
- Modify: `scripts/lobby-harness/main.ts`, `scripts/lobby-harness.mjs` (hapus `thumbs` dan parameter dekorasi)

**Interfaces:**
- Produces (`layout.ts`):

```ts
export type Point2 = readonly [number, number]
export type Point3 = readonly [number, number, number]
export const pointOf: (at: (axis: 0 | 1 | 2) => number) => Point3   // unchanged
export const ROOM = { width: 8, depth: 8, height: 8.4, pad: 1.2 } as const
export const FLOOR2 = 4
export const BALCONY = {
  back: { x0: 1.15, x1: 8, z0: 0, z1: 1.4 },
  left: { x0: 0, x1: 1.15, z0: 0, z1: 7.4 },
} as const
export const STAIRS = { x0: 6.75, x1: 7.8, zTop: 1.4, zBottom: 6.6, steps: 16 } as const
export const WINDOWS = { width: 1.4, sill: 0.75, straight: 2.2, point: 0.75, zs: [3.3, 6.2] } as const
export const ROSE = { y: 6.35, z: 4.55, r: 1.45 } as const
export const OCULUS = { x: 7.05, y: 6.7, r: 0.62 } as const
export const FIRE_AT: Point2 = [0.75, 0.75]
export const FIRE_TURN = Math.PI / 4
export const STAR_MAP = { at: [1.054, 6.15, 1.054] as Point3, r: 0.95, turn: Math.PI / 4 }
export const RAK = { x0: 1.8, x1: 7.95, depth: 0.5, height: 3.6, rows: [0.12, 0.8, 1.48, 2.16, 2.84], rowHeight: 0.6 } as const
export const LADDER_AT: Point2 = [5.3, 0.75]
export const GALLERY = {
  x0: 2.0, x1: 6.35, depth: 0.4, height: 1.3,
  rows: [0.1, 0.52, 0.94], rowHeight: 0.38,
  covers: [2.25, 2.75, 3.65, 4.15, 5.05, 5.55], coverY: 5.67, coverZ: 0.2,
} as const
export const GALLERY_SLOTS = 6
export type HotspotId = "rak" | "meja-baca" | "katalog" | "peta-bintang"
export const HOTSPOT_IDS: ReadonlyArray<HotspotId> = ["rak", "meja-baca", "katalog", "peta-bintang"]
export function isHotspotId(value: unknown): value is HotspotId
export type Furnishing = { id: string; at: Point2; size: Point3; turn: number; y?: number; solid: boolean; serves: HotspotId | null }
export const FURNITURE: ReadonlyArray<Furnishing>
export function footprint(f: { at: Point2; size: Point3; turn: number }): Box2   // unchanged
export const ANDA_START: Point2 = [4.6, 6.2]
export const ANDA_RADIUS = 0.3
export const WALK_BOUNDS: Box2 = { x0: 0.3, x1: 7.9, z0: 0.6, z1: 7.9 }
export function walkBlockers(): Array<Box2>
export type HotspotSpot = { id: HotspotId; label: Point3; stand: Point2 }
export const HOTSPOT_SPOTS: ReadonlyArray<HotspotSpot>
export function spotOf(id: HotspotId): HotspotSpot
```

- Produces (`ring-spots.ts`): `ringOf(id): Point3`, `RING_SPOTS: ReadonlyArray<{ id: HotspotId; at: Point3 }>`.
- Produces (`room-signals.ts`): `RoomSignals = { fire: FireLevel; deskLamp: boolean; bookPile: boolean }` (`parcelOpen` → `bookPile`); `roomSignals(...)` dengan input yang sama.
- Produces (`room-memory.ts`):

```ts
export type RoomSnapshot = RoomSignals & { stars: number; month: string; finished: number }
export type RoomChange = "fire" | "deskLamp" | "pile" | "star" | "gallery" | "month"
export function changesSince(prev: RoomSnapshot | null, next: RoomSnapshot): Array<RoomChange>
export function signalLevels(signals: RoomSignals, moment: MomentAt | null): { fire: number; desk: number; pile: number }
```

- Produces (`stage.ts`), menggantikan `Stage` lama:

```ts
export type GalleryBook = { id: string; coverUrl: string | null; hue: number }
export type Stage = {
  books: number
  setView: (view: View) => void
  walkTo: (spot: Point2) => void
  perform: (id: HotspotId, how?: { instant?: boolean }) => Promise<void>
  skip: () => void
  pick: (x: number, y: number) => HotspotId | null
  setHighlight: (id: HotspotId | null) => void
  setPaused: (paused: boolean) => void
  /** Every book's cover hue, newest first (spec 3H §3.5). */
  setShelves: (hues: ReadonlyArray<number>) => void
  /** The newest finished books, at most GALLERY_SLOTS (spec 3H §3.3). */
  setGallery: (books: ReadonlyArray<GalleryBook>) => void
  /** This month's reading days (dates), and today's date when today is one of them. */
  setStars: (dates: ReadonlyArray<number>, today: number | null) => void
  setSignals: (signals: RoomSignals) => void
  setMood: (mood: Mood) => void
  playMoments: (from: RoomSnapshot, changes: ReadonlyArray<RoomChange>) => void
  /** Plays the intro from outside (spec 3H §4.1); resolves when it ends or is skipped. Resolves at once where nothing moves. */
  playIntro: () => Promise<void>
  skipIntro: () => void
  dispose: () => void
}
```

`setShowcase`, `setPlant`, `setDecor`, `setNotes`, dan `showDecor` (di `LobbySceneHandle`) dihapus. Di task ini `setShelves`, `setGallery`, dan `setStars` hanya menyimpan nilai dan meminta frame. Isinya dibangun di Task 9. `playIntro` langsung resolve sampai Task 7.

- [ ] **Step 1: Tulis ulang `layout.test.ts` (gagal)**

Tes yang menetapkan aturan data:

```ts
import { describe, expect, it } from "vitest"
import {
  ANDA_RADIUS, ANDA_START, FURNITURE, HOTSPOT_IDS, HOTSPOT_SPOTS, ROOM,
  STAIRS, WALK_BOUNDS, isHotspotId, spotOf, walkBlockers,
} from "./layout"
import { walkable } from "./walk"

describe("the study's places (spec 3H §3.4)", () => {
  it("has exactly four, in tab order", () => {
    expect(HOTSPOT_SPOTS.map((s) => s.id)).toEqual(["rak", "meja-baca", "katalog", "peta-bintang"])
    expect(HOTSPOT_IDS).toEqual(HOTSPOT_SPOTS.map((s) => s.id))
  })
  it("knows an old place id is not one of them", () => {
    expect(isHotspotId("tanaman")).toBe(false)
    expect(isHotspotId("rak")).toBe(true)
  })
  it("lets Anda stand at every place and start on clear floor", () => {
    const blocked = walkBlockers()
    for (const { stand } of HOTSPOT_SPOTS) expect(walkable(stand, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(true)
    expect(walkable(ANDA_START, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(true)
  })
  it("keeps every label inside the room's box", () => {
    for (const { label } of HOTSPOT_SPOTS) {
      expect(label[0]).toBeGreaterThanOrEqual(0); expect(label[0]).toBeLessThanOrEqual(ROOM.width)
      expect(label[1]).toBeGreaterThanOrEqual(0); expect(label[1]).toBeLessThanOrEqual(ROOM.height)
      expect(label[2]).toBeGreaterThanOrEqual(0); expect(label[2]).toBeLessThanOrEqual(ROOM.depth)
    }
  })
  it("never lets Anda onto the stairs (spec 3H §3.8)", () => {
    const blocked = walkBlockers()
    const midStairs = [(STAIRS.x0 + STAIRS.x1) / 2, (STAIRS.zTop + STAIRS.zBottom) / 2] as const
    expect(walkable(midStairs, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(false)
  })
  it("gives every place at least one piece of furniture to tap", () => {
    for (const id of HOTSPOT_IDS) expect(FURNITURE.some((f) => f.serves === id) || id === "peta-bintang").toBe(true)
  })
  it("finds a place by id", () => {
    expect(spotOf("katalog").id).toBe("katalog")
  })
})
```

Pindahkan juga dua tes dari tes lama ke sini: "semua hotspot terproyeksi di dalam layar pada rasio HP 390×844 dan desktop 1440×900". Polanya ada di `layout.test.ts`/`projection.test.ts` lama; tes untuk rak genre dan slot dekorasi dibuang.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/scene/layout.test.ts`
Expected: FAIL. `HOTSPOT_IDS`, `isHotspotId`, dan `STAIRS` belum ada.

- [ ] **Step 3: Tulis ulang `layout.ts`**

Pertahankan `Point2`, `Point3`, `pointOf`, `footprint` (salin dari berkas lama), dan import `Box2`/`walkable` dari `./walk`. Komentar di kepala berkas menerangkan sumbu (X sepanjang dinding belakang Z = 0, Z sepanjang dinding kiri X = 0) dan aturan "mockup + 4".

```ts
export const HOTSPOT_IDS: ReadonlyArray<HotspotId> = ["rak", "meja-baca", "katalog", "peta-bintang"]
export const isHotspotId = (value: unknown): value is HotspotId =>
  HOTSPOT_IDS.includes(value as HotspotId)

const ARMCHAIR_AT: Point2 = [2.85, 3.0]
const ARMCHAIR_TURN = Math.PI / 4 + 0.25
const DESK_AT: Point2 = [0.55, 6.2]

/** Everything Anda walks around, and what each piece serves (null: decor or structure). */
export const FURNITURE: ReadonlyArray<Furnishing> = [
  { id: "fireplace", at: FIRE_AT, size: [2.4, 1.7, 1.4], turn: FIRE_TURN, solid: true, serves: null },
  { id: "rak", at: [(RAK.x0 + RAK.x1) / 2, RAK.depth / 2], size: [RAK.x1 - RAK.x0, RAK.height, RAK.depth], turn: 0, solid: true, serves: "rak" },
  { id: "ladder", at: LADDER_AT, size: [0.6, 3.75, 0.5], turn: 0, solid: false, serves: "rak" },
  { id: "armchair", at: ARMCHAIR_AT, size: [1.0, 1.3, 1.0], turn: ARMCHAIR_TURN, solid: true, serves: "meja-baca" },
  { id: "sideTable", at: [3.37, 2.32], size: [0.5, 0.65, 0.5], turn: 0, solid: true, serves: "meja-baca" },
  { id: "desk", at: DESK_AT, size: [1.8, 0.85, 0.85], turn: Math.PI / 2, solid: true, serves: "katalog" },
  { id: "deskChair", at: [1.27, 6.2], size: [0.55, 1.4, 0.55], turn: Math.PI / 2, solid: true, serves: "katalog" },
  { id: "stairs", at: [(STAIRS.x0 + STAIRS.x1) / 2, (STAIRS.zTop + STAIRS.zBottom) / 2], size: [STAIRS.x1 - STAIRS.x0 + 0.1, FLOOR2, STAIRS.zBottom - STAIRS.zTop], turn: 0, solid: true, serves: null },
  ...([[3.0, 1.48], [5.1, 1.48], [1.23, 1.5], [1.23, 4.9], [1.23, 7.3]] as const).map(
    (at, i): Furnishing => ({ id: `post${i}`, at, size: [0.22, FLOOR2, 0.22], turn: 0, solid: true, serves: null })
  ),
  { id: "globe", at: [5.9, 5.9], size: [0.7, 1.4, 0.7], turn: 0, solid: true, serves: null },
  { id: "cat", at: [4.9, 5.0], size: [0.7, 0.4, 0.5], turn: 0.6, solid: true, serves: null },
  { id: "plant", at: [0.45, 4.75], size: [0.6, 0.9, 0.6], turn: 0, solid: true, serves: null },
]

export function walkBlockers(): Array<Box2> {
  return FURNITURE.filter((f) => f.solid).map(footprint)
}

export const HOTSPOT_SPOTS: ReadonlyArray<HotspotSpot> = [
  { id: "rak", label: [LADDER_AT[0], 2.2, 0.3], stand: [LADDER_AT[0], 1.35] },
  { id: "meja-baca", label: [ARMCHAIR_AT[0], 1.5, ARMCHAIR_AT[1]], stand: [3.75, 3.85] },
  { id: "katalog", label: [DESK_AT[0], 1.3, DESK_AT[1]], stand: [1.85, 5.5] },
  { id: "peta-bintang", label: [STAR_MAP.at[0], STAR_MAP.at[1], STAR_MAP.at[2]], stand: [6.2, 7.0] },
]
```

Bila tes Step 1 menunjukkan sebuah `stand` tidak bisa dipijak, geser `stand` sedikit menjauh dari perabot, jangan ubah perabotnya. Angka lain mengikuti mockup + 4. Tes yang menentukan.

- [ ] **Step 4: `pick-volumes.ts`, `ring-spots.ts`, `highlight.ts`**

`PICK_VOLUMES`:
- `FURNITURE.filter((f) => f.serves !== null).map(furnishingVolume)`; pertahankan fungsi `furnishingVolume` lama.
- Peta bintang:
  - `{ id: "peta-bintang", min: [0.3, 5.0, 0.3], max: [1.8, 7.3, 1.8], main: true }` (peta di cerobong);
  - `{ id: "peta-bintang", min: [0, FLOOR2, 2.0], max: [BALCONY.left.x1, FLOOR2 + 2.0, 6.0], main: true }` (pojok observatorium).
- `anchorOf(id)` tetap: pusat volume utama pertama.

Tes `pick-volumes.test.ts`:
- tiap id di `HOTSPOT_IDS` punya ≥ 1 volume utama;
- tidak ada volume untuk perabot ber-`serves: null` (contoh: tidak ada volume di sekitar `cat` di (4.9, 0.2, 5.0));
- titik di tengah peta bintang terpilih sebagai `peta-bintang` (pakai `pickAt` dengan `startView`, seperti tes picker lama).

`ring-spots.ts`:

```ts
const RING_AT: Partial<Record<HotspotId, Point3>> = {
  rak: [4.3, 0.02, 1.85],
  "meja-baca": [2.85, 0.02, 3.0],
  katalog: [1.1, 0.02, 6.2],
  "peta-bintang": [0.6, FLOOR2 + 0.02, 2.75], // the observatory floor (spec 3H §3.4)
}
export function ringOf(id: HotspotId): Point3 {
  const at = RING_AT[id]
  if (at) return at
  const [x, z] = spotOf(id).stand
  return [x, 0.02, z]
}
export const RING_SPOTS = HOTSPOT_SPOTS.map(({ id }) => ({ id, at: ringOf(id) }))
```

`highlight.ts` memakai `at[1]` sebagai tinggi cincin, bukan konstanta lantai. Sesuaikan `highlight.test.ts`: cincin peta bintang berada di y ≈ 4.

- [ ] **Step 5: Sinyal, snapshot, status, model hotspot**

`room-signals.ts`: ganti `parcelOpen` dengan `bookPile` (nilai sama: `trolley > 0`). Hapus `NO_NOTES`.

`room-memory.ts`:

```ts
export type RoomSnapshot = RoomSignals & { stars: number; month: string; finished: number }
export type RoomChange = "fire" | "deskLamp" | "pile" | "star" | "gallery" | "month"

/**
 * What the room plays since the last visit, in a fixed order (spec 3H §3.9).
 * A new month replaces the stars (the old constellation rises away) instead
 * of adding one.
 */
export function changesSince(prev: RoomSnapshot | null, next: RoomSnapshot): Array<RoomChange> {
  if (prev === null) return []
  const changes: Array<RoomChange> = []
  if (prev.fire !== next.fire) changes.push("fire")
  if (!prev.deskLamp && next.deskLamp) changes.push("deskLamp")
  if (!prev.bookPile && next.bookPile) changes.push("pile")
  if (prev.month !== next.month) changes.push("month")
  else if (next.stars > prev.stars) changes.push("star")
  if (next.finished > prev.finished) changes.push("gallery")
  return changes
}
```

Ubah `isSnapshot`: `bookPile` boolean, `stars` bilangan bulat ≥ 0, `month` cocok `/^\d{4}-\d{2}$/`, `finished` bilangan bulat ≥ 0. Snapshot lama (punya `plant`) tidak valid dan dianggap kunjungan pertama. `signalLevels` mengembalikan `{ fire, desk, pile }`, dengan `pile` 0..1 berpola sama seperti `lid` lama.

Tes `room-memory.test.ts` (tulis ulang kasusnya):
- pertama kali → `[]`;
- api berubah → `["fire"]`;
- bintang 3 → 4 di bulan sama → `["star"]`;
- bulan `2026-11` → `2026-12` dengan bintang 20 → 0 → `["month"]`;
- tumpukan muncul → `["pile"]`;
- buku selesai bertambah → `["gallery"]`;
- snapshot lama `{ fire, deskLamp, parcelOpen, plant, finished }` dibaca sebagai `null`.

`place-status.ts`: `PlaceFacts` menjadi

```ts
export type PlaceFacts = {
  lastRead: { title: string; percent: number } | null
  books: number
  trolley: number
  savedWords: number
  /** This month's reading days; null while the habit is not known. */
  monthDays: number | null
  highlights: { count: number; more: boolean } | null
}
```

`placeStatus`:
- `rak`: `"${books} buku"` ditambah `" · ${trolley} belum diberi genre"` bila > 0; bila `books === 0`, `"Rakmu masih kosong"`.
- `meja-baca`: seperti sekarang.
- `katalog`: `"${savedWords} kata"`, ditambah `" · ${count}${more ? "+" : ""} sorotan"` bila `highlights` diketahui dan `count > 0`. Bila keduanya 0: `"Kata dan sorotan dari bacaanmu"`.
- `peta-bintang`: `monthDays` > 0 → `"${monthDays} hari membaca bulan ini"`, bila tidak → `"Kebiasaan dan kilas balik bacaanmu"`.

Tulis ulang `place-status.test.ts` dengan kasus-kasus itu.

`lobby-data.ts`:
- `LobbySummary` kehilangan `showcase`; `finished` di-slice ke `GALLERY_SLOTS`.
- `lobbyHotspots(): Array<HotspotModel>` tanpa argumen mengembalikan 4 label: `rak` "Rak buku", `meja-baca` "Kursi baca", `katalog` "Meja tulis", `peta-bintang` "Peta bintang". `count` selalu `null`; buang field `count` bila tak terpakai lagi di `HotspotLayer`.

Perbarui tesnya.

- [ ] **Step 6: Kerangka `room.ts` dan `stage.ts`**

`room.ts` sementara:

```ts
import * as THREE from "three"
import type { Kit } from "./kit"
import { BALCONY, FLOOR2, ROOM, STAIRS } from "./layout"

export type Room = { root: THREE.Group }

/** A plain frame of the study (walls, floor, balcony, stairs) until Task 6 builds the real one. */
export function buildRoom(kit: Kit): Room {
  const root = new THREE.Group()
  kit.scene.add(root)
  const wall = kit.mat("#3c5a54")
  const floor = kit.mat("#4a2e1d")
  kit.block(ROOM.width, 0.2, ROOM.depth, floor, ROOM.width / 2, -0.2, ROOM.depth / 2, { parent: root })
  kit.block(ROOM.width, ROOM.height, 0.3, wall, ROOM.width / 2, 0, -0.15, { parent: root })
  kit.block(0.3, ROOM.height, ROOM.depth, wall, -0.15, 0, ROOM.depth / 2, { parent: root })
  for (const part of [BALCONY.back, BALCONY.left])
    kit.block(part.x1 - part.x0, 0.3, part.z1 - part.z0, floor, (part.x0 + part.x1) / 2, FLOOR2 - 0.3, (part.z0 + part.z1) / 2, { parent: root })
  kit.block(STAIRS.x1 - STAIRS.x0, FLOOR2, STAIRS.zBottom - STAIRS.zTop, floor, (STAIRS.x0 + STAIRS.x1) / 2, 0, (STAIRS.zTop + STAIRS.zBottom) / 2, { parent: root })
  return { root }
}
```

(Cek urutan argumen `kit.block` di `kit.ts`; balok berdiri di y.)

`stage.ts`:
- Hapus import dan pemakaian `decor`, `skyline`, `furniture`, `shelves`, `showcase`, `plant`, `loadModels`/`ModelSet`, `SLOT_IDS`, `Placements`, `PlantStage`, `HighlightColor`.
- `createStage` tetap `async` (tanpa memuat model) dan tetap menutup renderer bila build gagal.
- `applyRig` hanya mengatur hemi, key, exposure, dan background. `signalLevels(...)` dipanggil dengan bentuk barunya; api, lampu, dan tumpukan dihubungkan di Task 9.
- Tambahkan setter dari Interfaces dengan state lokal: `shelfHues`, `gallery`, `stars`. `playIntro` → `Promise.resolve()`, `skipIntro` → no-op.
- `perform`, `pick`, `setHighlight`, `walkTo`, kualitas, pengukuran FPS, dan mood tetap.
- `motion.setExtraBlockers` tidak dipanggil lagi.

`LobbyCanvas.tsx`:
- Prop `showcase`/`plant`/`notes`/`decor` diganti `gallery: ReadonlyArray<GalleryBook>`, `stars: { dates: ReadonlyArray<number>; today: number | null }`, `shelves: ReadonlyArray<number>`.
- Pola ref dan efek sama: setelah stage siap, panggil semua setter; panggil lagi saat prop berubah.

`LobbyScene.tsx`:
- Teruskan prop yang sama dan hapus `showDecor` dari `LobbySceneHandle`.
- Ganti `PlantStage` dengan tipe `stars`.

`LobbyStage.tsx`:
- Hapus `useLobbyDecor`, `useShop`, preview toko, `notes`, `CorkboardPanel`, `corkboard`, `LibraryMap`, `AdminDeskCard`, `TrolleyPanel`/`sorting`, dan tombol `lobby-add` (+ di HP).
- `paused = popup`.
- `ShelfWelcome` menerima `onBring={() => setUploading(true)}`.
- `UploadPanel` tetap ada (dipakai `ShelfWelcome`).
- Tetap: `RecentBooks`, `ContinueSheet`, `Greeting`, `BookDetailPanel`, `PlaceCard`, `PlaceHint`.
- `open(id)`:

```ts
function open(id: HotspotId) {
  if (id === "meja-baca") {
    if (summary.lastRead) void navigate({ to: "/read/$bookId", params: { bookId: summary.lastRead.id } })
    else setReadingHint(true)
  } else if (id === "rak") void navigate({ to: "/shelf" })
  else if (id === "katalog") void navigate({ to: "/vocabulary", search: { buku: undefined } })
  else void navigate({ to: "/habits" })
}
```

- `shelves = [...books].sort(newest first).map((b) => coverHue(b.title))`.
- `gallery = summary.finished.map(...)`, seperti `showcase` lama.
- `stars = { dates: readingDaysOfMonth(habit.days, habit.today), today }`, dengan `today = dates.includes(Number(habit.today.slice(8))) ? Number(habit.today.slice(8)) : null`. Bungkus `useMemo`.
- `room` snapshot: `{ ...signals, stars: stars.dates.length, month: monthOf(habit.today), finished: summary.finishedCount }`.
- `facts` mengikuti `PlaceFacts` baru: `books: books.length`, `trolley: summary.trolley.length`, dan `monthDays = habitKnown ? stars.dates.length : null`.
- `useHighlights(CORKBOARD_FETCH, ...)` tetap untuk baris status Meja tulis; ganti namanya menjadi `HIGHLIGHT_COUNT_FETCH`.
- Data perangkat lama aman: `room-memory` memvalidasi ulang. Pemakai `localStorage` lain yang menyimpan `HotspotId` (`useAndaSpot`, `place-hint`) membuang nilai yang tidak lolos `isHotspotId`.

`HotspotLayer.tsx`: tetap, hanya tipe. Hapus pemakaian `count` bila field itu dibuang.

Harness `scripts/lobby-harness/main.ts`:
- hapus parameter `decor`, `plant`, `notes`, `parcel`; ganti dengan `pile=1`;
- `stars=1,4,9` (tanggal) dan `today=9`;
- `gallery=N` (N buku contoh tanpa sampul);
- `shelves=N` (N warna acak);
- parameter `intro=` untuk Task 7.

`lobby-harness.mjs`: hapus perintah `thumbs`, dan `all` → `mode=still`.

- [ ] **Step 7: Hapus modul dan berkas lama**

```bash
git rm src/components/lobby/scene/{decor,skyline,furniture,furniture-builders,shelves,showcase,plant,models,model-manifest}.ts
git rm src/components/lobby/scene/{decor,shelves,showcase,plant,models,model-manifest}.test.ts
git rm -r src/assets/lobby/models
git rm src/components/lobby/{LibraryMap,CorkboardPanel,AdminDeskCard}.tsx src/components/lobby/{LibraryMap,CorkboardPanel,AdminDeskCard}.test.tsx
```

(Abaikan berkas tes yang tidak ada; cek dengan `ls`.) Cari sisa referensi dengan `grep -rn "decor\|skyline\|showcase\|PLANT\|DECOR_SLOTS\|model-manifest\|LibraryMap\|CorkboardPanel\|AdminDeskCard\|\.glb" src scripts vite.config.ts vitest.config.ts pwa` lalu bereskan. `SLOT_IDS` dan katalog toko di `src/lib/shop` tetap.

`shelf-books.ts`: hapus `GenreHues`/`genreHues`/`EMPTY_HUES` bila tak terpakai. `sectionBooks` dipakai lagi di Task 9; bila tesnya bergantung pada genre, tandai `describe.skip` dengan komentar "Task 9" dan biarkan Task 9 menulis ulang.

`activities.ts`:

```ts
export const ACTIVITY_OF: Record<HotspotId, ActivityId> = {
  rak: "ambil-buku",
  "meja-baca": "duduk-baca",
  katalog: "menulis",
  "peta-bintang": "ambil-buku", // Task 11: "menengadah"
}
```

`seatOf`: `meja-baca` = posisi `armchair` + sedikit ke dalam, `katalog` = posisi `deskChair`. `facingOf`:
- `rak` → `[LADDER_AT[0], 0]`;
- `meja-baca` → `[ARMCHAIR_AT[0] + 1, ARMCHAIR_AT[1] + 1]` (ke arah ruangan);
- `katalog` → posisi `desk`;
- `peta-bintang` → `[STAR_MAP.at[0], STAR_MAP.at[2]]`.

Hapus `ActivityId` yang tak terpakai (`bungkuk`, `mengetik`, `buka-lemari`, `menyiram`, `buka-katalog`, `hangatkan`, `lihat-papan`, `pegang-pintu`), pose-posenya di `POSES`, dan `HELD` yang hanya dipakai pose yang dihapus (`kaleng`, `katalog` di `props.ts`). Sesuaikan `activities.test.ts`.

- [ ] **Step 8: Jalankan semua tes, typecheck, dan lint**

Run: `npx vitest run` lalu `npx tsc --noEmit` lalu `npx eslint src scripts`
Expected: semua lulus. Tes yang memeriksa hal-hal yang sudah dihapus (rak genre, toko di ruangan, papan, pintu) ikut dihapus, bukan dilewati. Pengecualian: `shelf-books` di Step 7.

- [ ] **Step 9: Lihat kerangkanya di harness**

Run: `node scripts/lobby-harness.mjs shot C:/Users/<user>/AppData/Local/Temp/3h-t5.png mode=normal`
Expected: PNG dengan lantai, dua dinding tinggi, balkon L, dan tangga. Hotspot belum terlihat (cincin baru tampil di mode normal). Kamera menampilkan seluruh ruangan.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "refactor(3h): ruang baca berganti ke data ruang studi dengan 4 hotspot (kerangka)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Membangun ruang studi (bagian dalam)

Porting dari mockup. **Sumbernya** adalah bagian-bagian di [`mockups/ruang-studi-gotik.html`](../specs/mockups/ruang-studi-gotik.html) berikut:
- `// ---------- textures ----------`
- `floor block and walls`
- `tall gothic windows`
- `light beams`
- `stone fireplace`
- `books` (bookcase)
- `balcony, stairs`
- bagian peta bintang dan teleskop (hanya geometrinya; bintang di Task 9)
- `reading armchair` (tanpa figur duduk: Anda adalah `people.ts`)
- `writing desk`
- `chandelier, globe, cat, plants`
- `dust, rings` (hanya debu)

Semua posisi + 4 pada x dan z (Global Constraints). Pakai konstanta dari `layout.ts`, jangan angka lepas, bila konstantanya ada.

**Files:**
- Create: `src/components/lobby/scene/textures.ts`, `textures.test.ts`
- Rewrite: `src/components/lobby/scene/room.ts`, `room.test.ts`
- Create: `src/components/lobby/scene/lights.ts`, `lights.test.ts`
- Modify: `src/components/lobby/scene/daylight.ts`, `daylight.test.ts` (`LightRig` baru)
- Modify: `src/components/lobby/scene/stage.ts`

**Interfaces:**
- Produces (`textures.ts`):

```ts
export type Textures = {
  planks: THREE.CanvasTexture; stones: THREE.CanvasTexture; wall: THREE.CanvasTexture
  rug: THREE.CanvasTexture; clock: THREE.CanvasTexture; fade: THREE.CanvasTexture
  /** Repainted per mood: the sky behind the windows, the leaded glass, the rose window. */
  sky: THREE.CanvasTexture; lead: THREE.CanvasTexture; rose: THREE.CanvasTexture
  paintSky: (sky: SkyLook) => void
}
export type SkyLook = {
  colors: readonly [string, string, string]; orb: string; orbY: number
  hill: string; town: boolean; stars: boolean
}
export function buildTextures(kit: Kit): Textures
```

- Produces (`room.ts`):

```ts
export type Room = {
  root: THREE.Group
  /** Lit by the fire signal: the flames (scaled), glows and the fire's point light. */
  fire: { flames: Array<THREE.Object3D>; glows: Array<THREE.Sprite>; light: THREE.PointLight }
  /** Lit by the desk signal: candles' glows and the desk's light. */
  desk: { glows: Array<THREE.Sprite>; light: THREE.PointLight }
  /** Follow the mood: chandelier and other candles. */
  candles: { glows: Array<THREE.Sprite>; light: THREE.PointLight }
  /** Where Task 9 puts the data parts. */
  anchors: { rakBooks: THREE.Group; galleryBooks: THREE.Group; galleryCovers: THREE.Group; starMap: THREE.Group; pile: THREE.Group }
  dust: THREE.Points
  dispose: () => void
}
export function buildRoom(kit: Kit, textures: Textures): Room
```

- Produces (`lights.ts`):

```ts
export type WindowLights = {
  /** The window's and the rose window's point lights (tinggi only), and the beams. */
  setLook: (look: { color: string; window: number; beam: readonly [number, number, number]; beamColor: string; beamStrength: number }) => void
  setTier: (quality: Quality) => void
  dispose: () => void
}
export function buildWindowLights(kit: Kit, textures: Textures): WindowLights
```

- Produces (`daylight.ts`): `LightRig` memakai field yang dibutuhkan mockup `TIMES` (`sky`, `orb`, `orbY`, `hill`, `town`, `stars`, `hemi`, `sun`, `candle`, `fire`, `win`, `beam`, `bgStars`, `glass`, `extGlow`, `bgSky`, `bgOrb`, `cloud`, `moon`) sebagai field ber-tipe:

```ts
export type LightRig = {
  background: string
  hemiSky: string; hemiGround: string; hemi: number
  sun: string; sunIntensity: number; sunPosition: readonly [number, number, number]
  candles: number      // TIMES.candle
  fire: number         // TIMES.fire: multiplies the fire signal
  window: { color: string; intensity: number }       // TIMES.win
  beam: { dir: readonly [number, number, number]; color: string; strength: number } // TIMES.beam
  sky: SkyLook
  outside: {           // used by Task 7
    glass: readonly [string, string]; glow: number
    bgSky: ReadonlyArray<string>; bgOrb: readonly [number, number, number, string]
    cloud: readonly [string, string]; moon: number; stars: number
  }
  exposure: number
}
```

Isi `RIGS.day/dusk/night` dari `TIMES.pagi/senja/malam` di mockup. `sunPosition` di mockup relatif terhadap titik asal mockup; di sini relatif terhadap pusat ruangan, angkanya sama. `exposure` 0.95/0.9/0.85. `mixRig` mencampur angka secara linear dan warna dengan `THREE.Color.lerpColors` (sudah ada polanya; perluas ke field baru). Untuk field boolean dan teks (`sky.town`, `sky.stars`), ambil nilai `b` bila `k ≥ 0.5`.

- [ ] **Step 1: Tes yang gagal**

```ts
// src/components/lobby/scene/room.test.ts
import * as THREE from "three"
import { describe, expect, it } from "vitest"
import { createKit } from "./kit"
import { buildRoom } from "./room"
import { buildTextures } from "./textures"

function build() {
  const scene = new THREE.Scene()
  const kit = createKit(scene)
  const room = buildRoom(kit, buildTextures(kit))
  return { scene, room }
}

describe("the study (spec 3H §3.2, §3.3)", () => {
  it("has the fire, desk and candle lights the signals and moods drive", () => {
    const { room } = build()
    expect(room.fire.flames.length).toBeGreaterThan(0)
    expect(room.fire.light).toBeInstanceOf(THREE.PointLight)
    expect(room.desk.glows.length).toBeGreaterThan(0)
    expect(room.candles.glows.length).toBeGreaterThan(0)
  })
  it("keeps decor out of picking: no mesh says it is a place", () => {
    const { scene } = build()
    scene.traverse((o) => expect(o.userData.hot).toBeUndefined())
  })
  it("uses at most three point lights inside (spec 3H §5.3)", () => {
    const { scene } = build()
    let n = 0
    scene.traverse((o) => { if (o instanceof THREE.PointLight) n += 1 })
    expect(n).toBeLessThanOrEqual(3)
  })
  it("merges its static meshes into a small number of draw calls", () => {
    const { scene } = build()
    let meshes = 0
    scene.traverse((o) => { if (o instanceof THREE.Mesh) meshes += 1 })
    expect(meshes).toBeLessThan(160)
  })
  it("leaves anchors for the data parts", () => {
    const { room } = build()
    for (const g of Object.values(room.anchors)) expect(g).toBeInstanceOf(THREE.Group)
  })
  it("frees what it made", () => {
    const { room } = build()
    expect(() => room.dispose()).not.toThrow()
  })
})
```

`daylight.test.ts`: perbarui tes lama. Tes batas jam tetap. Tambah: `mixRig(RIGS.day, RIGS.night, 0.5).sky.stars` bernilai `true`, dan `mixRig(a, b, 0)` sama dengan `a` untuk semua field angka.

`lights.test.ts`:
- `setTier("rendah")` menyembunyikan lampu titik jendela dan mawar (`visible === false`);
- `setTier("tinggi")` menampilkannya kembali;
- `setLook` dengan `beamStrength: 0` membuat material sinar tidak terlihat.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/scene/room.test.ts src/components/lobby/scene/lights.test.ts src/components/lobby/scene/daylight.test.ts`
Expected: FAIL.

- [ ] **Step 3: `textures.ts`**

Porting `planks`, `stones`, `wallTex`, `rugTex`, `glowTex` (pakai `kit.glow` bila serupa, atau buat sendiri), `fadeTex`, `clockTex`, serta `skyCanvas`/`leadCanvas`/`roseCanvas` + `paintSky` dari mockup. Semuanya lewat `kit.canvasTexture`, jadi aman di jsdom. Seed acak dari `kit.rand`. Ukuran paling besar 1024.

- [ ] **Step 4: `room.ts`**

Porting bagian-bagian yang disebut di kepala task, dalam urutan berikut. Tiap bagian jadi satu fungsi kecil di `room.ts`, dengan grup induk `root`:
1. **Lantai dan dasar:** blok lantai kayu + batu, sama dengan blok pertama mockup.
2. **Dinding:** belakang dan kiri dengan `wall`, pilar di 3 sudut, cornice.
3. **Jendela gotik:** dua jendela di dinding kiri pada `WINDOWS.zs`, jendela bulat (oculus) di dinding belakang (`OCULUS`), dan jendela mawar di dinding kiri (`ROSE`). Kacanya `MeshBasicMaterial` dengan tekstur `lead`/`sky`/`rose`.
4. **Perapian:** grup di `FIRE_AT`, rotasi `FIRE_TURN`, dengan cerobong setinggi `ROOM.height`, mantel, jam, botol ramuan, dan api. Api masuk `fire`.
5. **Rak:** `bookcase` dari mockup untuk kayunya (`RAK`), plus tangga geser di `LADDER_AT`. Punggung buku **tidak** dibuat di sini (Task 9); grup `anchors.rakBooks` diletakkan di rak.
6. **Balkon L, tiang, pagar, dan tangga:** dari bagian `balcony, stairs` mockup, dengan `BALCONY` dan `STAIRS`.
7. **Galeri:** kayu rak galeri (`GALLERY`), bangku dan bantal, lentera. `anchors.galleryBooks` dan `anchors.galleryCovers` kosong.
8. **Pojok observatorium:** teleskop, bola armila, dan meja peta bintang + lilin. **Bingkai** peta bintang (lingkaran gelap, cincin kuningan, 8 sinar) di cerobong. `anchors.starMap` adalah grup dengan transform yang sama seperti `FM` di mockup, di depan permukaan peta.
9. **Kursi baca:** kursi berlengan dan meja kecil **tanpa** figur duduk; karpet.
10. **Meja tulis:** meja, buku terbuka, botol tinta, pena bulu, globe kecil, lilin (masuk `desk`), dan kursi.
11. **Hiasan:** lampu gantung lilin (masuk `candles`), globe besar, kucing, dan tanaman (posisi dari `FURNITURE`); tanaman rambat di dinding dan balkon; tanaman di balkon.
12. **Debu:** `THREE.Points` seperti mockup (`dust`). Geraknya diatur Task 7.
13. **`anchors.pile`:** grup di depan kaki rak, kira-kira (2.3, 0, 0.85). Isinya di Task 9.

Lampu titik di room hanya tiga: api, meja, dan lampu gantung. Semua mesh statis digabung dengan `mergeStatic(root)` di akhir. Kecualikan dengan `userData.animated = true`: nyala api, glow, kaca jendela (tekstur berganti), dan anchor-anchor. `dispose` membuang geometri, material, dan tekstur milik room.

Tanpa `userData.hot` di mana pun: pemilihan memakai `PICK_VOLUMES`, bukan raycast.

- [ ] **Step 5: `lights.ts`**

Porting `buildBeam`/`setBeams` mockup (dua sinar jendela), plus `PointLight` jendela dan mawar (`winLight`, `roseLight`). Di kualitas rendah, lampu titik disembunyikan; sinarnya tetap ada karena hanya mesh aditif.

- [ ] **Step 6: Sambungkan di `stage.ts`**

- `const textures = buildTextures(kit)`, `const room = buildRoom(kit, textures)`, `const windows = buildWindowLights(kit, textures)`.
- `applyRig(rig)`:
  - hemi dan key dari rig;
  - `textures.paintSky(rig.sky)` hanya saat suasana berganti, bukan tiap frame campuran (simpan `lastSky` dan bandingkan referensinya);
  - `windows.setLook(...)`;
  - lampu gantung `room.candles.light.intensity = 24 * rig.candles` dan glow-nya;
  - api `room.fire.light.intensity = 22 * rig.fire * fire` (`fire` dari `signalLevels`), skala nyala sesuai;
  - meja `room.desk.light.intensity = 3.5 * rig.candles * (0.35 + 0.65 * desk)`.
- `setQuality`: lampu titik room (`fire.light`, `desk.light`, `candles.light`) dan `windows.setTier(next)`. Di `"rendah"` hanya api dan lampu gantung yang tetap (≤ 2).
- `dispose` memanggil `room.dispose()` dan `windows.dispose()`.
- Shadow camera dibesarkan agar mencakup ruangan setinggi 8,4 m: `left -9, right 9, top 11, bottom -6`.

- [ ] **Step 7: Jalankan tes, typecheck**

Run: `npx vitest run src/components/lobby` lalu `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 8: Lihat hasilnya di harness**

Run:
```
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t6-night.png mode=normal&mood=night
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t6-day.png mode=normal&mood=day
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t6-phone.png mode=normal&mood=dusk&phone
```
Expected: ruangan mirip mockup tampilan dalam, tanpa isi data (rak kosong, peta tanpa bintang). Bandingkan dengan mockup (buka `docs/superpowers/specs/mockups/ruang-studi-gotik.html#dalam`). Perbaiki bila ada bagian yang hilang atau salah posisi.

- [ ] **Step 9: Commit**

```bash
git add -A src/components/lobby/scene
git commit -m "feat(3h): ruang studi gotik: dinding, jendela, perapian, rak, balkon L, tangga, perabot

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Bangunan luar, pulau, gerak suasana, animasi masuk di stage

Porting dari mockup bagian:
- `island base (always visible)`
- `exterior shell`
- `atmosphere: ivy, flower boxes, pennant, birds, clouds, fireflies`
- `paintBg`
- `moon`/`spills`
- loop di `renderer.setAnimationLoop` (gerak awan, kunang-kunang, burung, bendera, asap)
- `camera modes` (`IN`/`OUT`/`camAt`/`stepIntro`)

**Files:**
- Create: `src/components/lobby/scene/exterior.ts`, `exterior.test.ts`
- Create: `src/components/lobby/scene/atmosphere.ts`, `atmosphere.test.ts`
- Modify: `src/components/lobby/scene/frame-loop.ts`, `frame-loop.test.ts`
- Modify: `src/components/lobby/scene/stage.ts`, `projection.ts` (sudut luar untuk intro)
- Modify: `scripts/lobby-harness/main.ts` (`intro=hold|<detik>|play`)

**Interfaces:**
- Consumes: `introAt`, `INTRO_SECONDS` (Task 4); `LightRig.outside` (Task 6).
- Produces (`exterior.ts`):

```ts
export type Exterior = {
  /** The island, trees, path and lamp: always shown. */
  island: THREE.Group
  /** Front walls, roof, turret, chimney: only during the intro. */
  shell: THREE.Group
  roof: THREE.Group
  /** 0..1: the shell's opacity, and how far the roof has lifted (0..1 of ROOF_LIFT). */
  setShell: (opacity: number, lift: number) => void
  setLook: (outside: LightRig["outside"]) => void
  /** The sky behind everything, painted for the viewport's aspect. */
  background: THREE.CanvasTexture
  resizeBackground: (aspect: number) => void
  dispose: () => void
}
export const ROOF_LIFT = 9
export function buildExterior(kit: Kit): Exterior
```

- Produces (`atmosphere.ts`):

```ts
export type Atmosphere = {
  /** True when anything here moves (tinggi, normal, not paused). */
  setOn: (on: boolean) => void
  setLook: (outside: LightRig["outside"], fireflies: number) => void
  /** Moves clouds, birds, fireflies, dust, smoke, pennant; t in seconds. */
  update: (t: number, dt: number) => void
  dispose: () => void
}
export function buildAtmosphere(kit: Kit, parts: { dust: THREE.Points; roof: THREE.Group; shell: THREE.Group }): Atmosphere
```

- Produces (`frame-loop.ts`): `Activity` mendapat `ambient: boolean`. `moving()` mengikutkannya. Ditambah `export function ambientOnly(a: Activity): boolean`. `createFrameLoop` menerima opsi `throttle?: () => boolean`: saat bernilai true, frame berikutnya baru di-step dan digambar ≥ 1000/30 ms setelah frame terakhir yang digambar.
- Produces (`projection.ts`): `INTRO_VIEW: { zoom: number; target: Point3 }` untuk posisi luar. Sudut kamera tetap; intro hanya mengubah `zoom` (0.6 → view awal) dan `target`.

- [ ] **Step 1: Tes yang gagal**

`frame-loop.test.ts`, tambahkan:

```ts
it("draws ambient-only frames at most 30 times a second", () => {
  const frames: Array<(now: number) => void> = []
  const draw = vi.fn()
  const loop = createFrameLoop({
    step: () => true,
    draw,
    canRun: () => true,
    throttle: () => true,
    request: (run) => frames.push(run),
    cancel: () => undefined,
  })
  loop.invalidate()
  for (let i = 0; i <= 60; i++) frames.shift()?.(i * (1000 / 60)) // one second at 60 Hz
  expect(draw.mock.calls.length).toBeGreaterThanOrEqual(29)
  expect(draw.mock.calls.length).toBeLessThanOrEqual(31)
})
```

Tes lain untuk `moving`/`ambientOnly`:
- `ambientOnly({...semua false, ambient: true}) === true`;
- `ambientOnly` false bila ada `walking`.

`atmosphere.test.ts`:
- `setOn(false)` lalu `update(1, 0.1)` tidak menggeser posisi awan;
- `setOn(true)` lalu `update(10, 0.1)` menggesernya;
- `setLook(outside, 0)` membuat opacity kunang-kunang 0;
- burung tersembunyi saat `outside.glow ≥ 0.9` (malam).

`exterior.test.ts`:
- `setShell(0, 0)` membuat `shell.visible === false`;
- `setShell(1, 0)` membuat `shell.visible === true` dan opacity semua material shell 1;
- `setShell(0.5, 0.5)` membuat `roof.position.y === ROOF_LIFT * 0.5`;
- `island` selalu terlihat;
- tidak ada `userData.hot`;
- lampu titik di exterior ≤ 1 (lampu taman). Cahaya bulan dan cahaya jendela tumpah ada di stage dan dihitung di Step 5.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/scene/frame-loop.test.ts src/components/lobby/scene/atmosphere.test.ts src/components/lobby/scene/exterior.test.ts`
Expected: FAIL.

- [ ] **Step 3: `frame-loop.ts`**

Di `tick`:

```ts
if (throttle?.() && lastDrawn !== null && now - lastDrawn < 1000 / 30 - 1) {
  frame = request(tick) // too soon for an ambient-only frame: wait, keep `last`
  return
}
```

`lastDrawn` diset tiap `draw()`. `dt` tetap dihitung dari `last` (waktu frame yang di-step), jadi gerak suasana tidak melambat.

- [ ] **Step 4: `exterior.ts` dan `atmosphere.ts`**

Porting dari mockup, posisi + 4:
- **Pulau:** rumput, tanah, pohon, semak, bunga, batu jalan, dan lampu taman (`lampLight`) → `island`.
- **`shell`:** dinding depan dan kanan, plinth, pita, pilar sudut, buttress, jendela luar, pintu dan tangga, tanaman rambat, kotak bunga.
- **`roof`:** atap, gable dan jendela bulat, bubungan, menara dan kerucut, cerobong, bendera.
- **Asap** di `roof`.
- `background` dilukis dari `paintBg`.
- `setLook` mewarnai kaca luar (`paintExtGlass`) dan glow jendela.

Semua material shell dan roof `transparent: true`, disimpan di satu daftar untuk `setShell`. `shell.visible = opacity > 0.001`.

`atmosphere.ts`:
- awan (bagian dari scene, selalu tampil, bergerak hanya bila on);
- burung (di `shell`, karena hanya terlihat saat intro);
- kunang-kunang;
- debu dari room;
- asap dan bendera dari roof.

Gerak dari loop mockup. Saat off: semua di posisi awal; kunang-kunang tetap terlihat tapi diam.

- [ ] **Step 5: Sambungkan di `stage.ts`**

- **Bangun:** `const exterior = buildExterior(kit)` dan `const atmosphere = buildAtmosphere(kit, { dust: room.dust, roof: exterior.roof, shell: exterior.shell })`.
- **Latar:** `scene.background = exterior.background`, kecuali mode `test` (magenta). Panggil `exterior.resizeBackground(aspect)` di `resize()`.
- **Lampu tambahan** (hanya kualitas tinggi):
  - cahaya bulan: `DirectionalLight`, tanpa bayangan;
  - dua cahaya jendela tumpah (`PointLight`), hanya terlihat bila `shell.visible`.

  Jumlah lampu titik saat ruangan dilihat dari dalam: api, meja, lampu gantung, dan lampu taman = 4. Cahaya tumpah hanya menyala selama intro, saat jendela dalam tertutup dinding luar; selama intro, lampu meja dimatikan supaya tetap ≤ 4.
- **`applyRig`:** `exterior.setLook(rig.outside)` dan `atmosphere.setLook(rig.outside, rig.outside.glow)`.
- **Gerak suasana menyala** bila `mode === "normal" && quality === "tinggi" && !paused`. Panggil `atmosphere.setOn(...)` setiap kali salah satunya berubah.
- **`step`:** `atmosphere.update(clock, dt)` dan intro (di bawah), lalu `ambient: ambientOn`. Opsi loop `throttle: () => ambientOnly(lastActivity)`; simpan `lastActivity` dari `step`.
- **Intro:**

```ts
let intro: { t: number; resolve: () => void } | null = null
function introFrame() {
  const f = introAt(intro?.t ?? INTRO_SECONDS)
  exterior.setShell(f.shell, f.roofLift)
  const start = startView(viewport) // the room's first view
  view = clampViewLoose({
    zoom: INTRO_VIEW.zoom + (start.zoom - INTRO_VIEW.zoom) * f.camera,
    target: lerp3(INTRO_VIEW.target, start.target, f.camera),
  })
  frameCamera()
}
```

`clampViewLoose` hanya membatasi zoom ke `[INTRO_VIEW.zoom, MAX_ZOOM]`; selama intro target tidak dibatasi ke ruangan. Bila `clampView` menolak zoom < `MIN_ZOOM`, tambahkan di `projection.ts`:

```ts
/** During the intro the camera sees the whole building: zoom may go below MIN_ZOOM. */
export function introView(k: number, viewport: Viewport): View
```

Fungsi ini menghitung lerp di atas. Uji di `projection.test.ts`: `introView(1, vp)` sama dengan `startView(vp)`, dan `introView(0, vp).zoom === INTRO_VIEW.zoom`.

- **`playIntro()`:** bila `!animates() || paused`, langsung `exterior.setShell(0, 0)` dan resolve. Bila tidak: `intro = { t: 0, resolve }`, `exterior.setShell(1, 0)`, `controls.enabled = false`, lalu minta frame.
- **Di `step`:** `if (intro) { intro.t += dt; introFrame(); if (intro.t >= INTRO_SECONDS) endIntro() }`. Selama intro, `moving()` bernilai true (`moment: true`).
- **`skipIntro()` dan `endIntro()`:** shell disembunyikan, view = `startView(viewport)`, `controls.enabled = true`, lalu resolve.
- **`setPaused(true)`** di tengah intro → `endIntro()`.
- **`dispose`** → `endIntro()`, lalu `exterior.dispose()` dan `atmosphere.dispose()`.

Harness:
- `intro=hold` → shell tampil dengan `t = 0`;
- `intro=1.2` → frame intro pada 1,2 detik, ditahan;
- `intro=play` → putar seluruhnya.

`intro=hold` dan `intro=<detik>` memakai fungsi khusus harness `stage.__introAt?(t)`, diekspos hanya bila `mode !== "normal"` atau lewat opsi `StageOptions.debugIntro`. Pilih yang terakhir: opsi `debugIntro?: number` di `StageOptions` membuat stage berhenti di detik itu.

- [ ] **Step 6: Jalankan tes, typecheck, lint**

Run: `npx vitest run src/components/lobby` lalu `npx tsc --noEmit` lalu `npx eslint src/components/lobby scripts`
Expected: PASS.

- [ ] **Step 7: Lihat hasilnya di harness**

```
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t7-luar-malam.png mode=normal&mood=night&intro=0
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t7-luar-pagi.png mode=normal&mood=day&intro=0
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t7-tengah.png mode=normal&mood=dusk&intro=1.6
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t7-dalam.png mode=normal&mood=night
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t7-hp-luar.png mode=normal&mood=night&intro=0&phone
```

Expected: tampilan sesuai mockup v3 (luar malam bercahaya bulan, pagi cerah dengan awan dan burung, tengah animasi dengan atap terangkat, dalam dengan pulau dan awan).

- [ ] **Step 8: Commit**

```bash
git add -A src/components/lobby/scene scripts/lobby-harness
git commit -m "feat(3h): bangunan luar, pulau melayang, gerak suasana, dan animasi masuk di stage

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Titik cek pemilik (STOP)

**Files:** tidak ada perubahan kode.

- [ ] **Step 1: Buat tangkapan layar**

Run: `node scripts/lobby-harness.mjs moods <scratchpad>/3h-cek`. Perintah ini menghasilkan pagi, senja, dan malam untuk desktop dan HP. Tambahkan juga:
- tampilan luar malam dan pagi;
- tengah animasi (`intro=1.2`, `intro=1.8`);
- tampilan dalam di HP tegak.

Pakai perintah `shot` seperti Task 7 Step 7.

- [ ] **Step 2: Kirim ke pemilik dan berhenti**

Tunjukkan tangkapan layarnya kepada pemilik (dengan path absolut), dan sebutkan bedanya dari mockup bila ada. **Jangan lanjut ke Task 9 sebelum pemilik menyetujui arah visual.** Perubahan yang diminta dikerjakan dulu sebagai perbaikan Task 6/7.

---

### Task 9: Isi bertanda: buku di rak, galeri, peta bintang, tumpukan, sinyal, momen

**Files:**
- Modify: `src/components/lobby/scene/shelf-books.ts`, `shelf-books.test.ts`
- Create: `src/components/lobby/scene/gallery.ts`, `gallery.test.ts`
- Create: `src/components/lobby/scene/star-map.ts`, `star-map.test.ts`
- Create: `src/components/lobby/scene/book-pile.ts`, `book-pile.test.ts`
- Modify: `src/components/lobby/scene/stage.ts`

**Interfaces:**
- Consumes: `room.anchors` (Task 6); `starPoint`, `STAR_COUNT` (Task 4); `GALLERY`, `GALLERY_SLOTS`, `RAK` (Task 5).
- Produces:

```ts
// shelf-books.ts
export const RAK_CAPACITY: number   // spines that fit on RAK's rows
export function rakBooks(hues: ReadonlyArray<number>): Array<BookInstance>  // newest first, at most RAK_CAPACITY
export const GALLERY_SPINE_CAPACITY: number
export function gallerySpines(hues: ReadonlyArray<number>): Array<BookInstance>

// gallery.ts
export type Gallery = { set: (books: ReadonlyArray<GalleryBook>) => void; arrive: () => void; update: (dt: number) => boolean; rest: () => void; dispose: () => void }
export function buildGallery(kit: Kit, anchors: { covers: THREE.Group; spines: THREE.Group }, onChange: () => void): Gallery

// star-map.ts (scene)
export type StarMap = {
  set: (dates: ReadonlyArray<number>, today: number | null) => void
  /** A moment (spec 3H §3.9): the newest star lights; or the old month's stars rise and fade. */
  play: (change: "star" | "month", fromDates: ReadonlyArray<number>) => void
  /** Anda's activity at the stairs (spec 3H §3.8): the stars light one by one. */
  flash: () => void
  update: (t: number, dt: number) => boolean
  rest: () => void
  dispose: () => void
}
export function buildStarMap(kit: Kit, anchor: THREE.Group, onChange: () => void): StarMap

// book-pile.ts
export type BookPile = { set: (level: number) => void; dispose: () => void }  // 0..1: hidden..full
export function buildBookPile(kit: Kit, anchor: THREE.Group): BookPile
```

- [ ] **Step 1: Tes yang gagal**

```ts
// src/components/lobby/scene/shelf-books.test.ts (rewritten)
import { describe, expect, it } from "vitest"
import { RAK } from "./layout"
import { RAK_CAPACITY, rakBooks } from "./shelf-books"

describe("the shelf's books (spec 3H §3.5)", () => {
  it("stands one spine per book, newest first, up to what fits", () => {
    const hues = Array.from({ length: 10 }, (_, i) => i * 30)
    const books = rakBooks(hues)
    expect(books).toHaveLength(10)
    expect(books[0].hue).toBe(0)
    expect(rakBooks(Array.from({ length: RAK_CAPACITY + 50 }, () => 1))).toHaveLength(RAK_CAPACITY)
  })
  it("keeps every spine on the bookcase", () => {
    for (const { position } of rakBooks(Array.from({ length: RAK_CAPACITY }, () => 1))) {
      expect(position[0]).toBeGreaterThan(RAK.x0)
      expect(position[0]).toBeLessThan(RAK.x1)
      expect(position[1]).toBeLessThan(RAK.height)
    }
  })
  it("leaves the shelf empty without books", () => {
    expect(rakBooks([])).toEqual([])
  })
})
```

```ts
// src/components/lobby/scene/star-map.test.ts
import * as THREE from "three"
import { describe, expect, it, vi } from "vitest"
import { createKit } from "./kit"
import { buildStarMap } from "./star-map"

function setup() {
  const scene = new THREE.Scene()
  const anchor = new THREE.Group()
  scene.add(anchor)
  const onChange = vi.fn()
  return { map: buildStarMap(createKit(scene), anchor, onChange), anchor, onChange }
}
const lit = (anchor: THREE.Group) => anchor.children.filter((o) => o.visible && o.userData.star).length

describe("the star map (spec 3H §3.5)", () => {
  it("lights one star per reading day", () => {
    const { map, anchor } = setup()
    map.set([1, 4, 9], null)
    expect(lit(anchor)).toBe(3)
  })
  it("joins the month's stars with lines, in date order", () => {
    const { map, anchor } = setup()
    map.set([1, 4, 9], null)
    const line = anchor.children.find((o) => o.userData.constellation) as THREE.Line
    expect(line.geometry.getAttribute("position").count).toBe(3)
  })
  it("makes today's star shimmer only when today was read", () => {
    const { map, anchor } = setup()
    map.set([1, 4], 4)
    expect(anchor.children.some((o) => o.userData.today && o.visible)).toBe(true)
    map.set([1, 4], null)
    expect(anchor.children.some((o) => o.userData.today && o.visible)).toBe(false)
  })
  it("plays a month change for about a second, then shows the new month", () => {
    const { map, anchor } = setup()
    map.set([], null)
    map.play("month", [2, 5, 7, 11])
    expect(map.update(0, 0.5)).toBe(true)
    expect(map.update(0.5, 0.6)).toBe(false)
    expect(lit(anchor)).toBe(0)
  })
})
```

`gallery.test.ts`:
- `set` dengan 3 buku menampilkan 3 sampul (`visible`), sisa slot tersembunyi;
- `arrive()` lalu `update(0.5)` true, dan sampul pertama sedang meluncur masuk;
- `update(1)` false dan sampul pada posisinya.

Ikuti pola tes `showcase.test.ts` lama di git history: `git show HEAD~N:src/components/lobby/scene/showcase.test.ts`.

`book-pile.test.ts`:
- `set(0)` → anchor tidak terlihat;
- `set(1)` → terlihat dengan ≥ 3 buku;
- `set(0.5)` → skala 0..1 berada di tengah.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/scene/shelf-books.test.ts src/components/lobby/scene/star-map.test.ts src/components/lobby/scene/gallery.test.ts src/components/lobby/scene/book-pile.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementasi**

- **`shelf-books.ts`:** pertahankan `BookInstance` dan algoritma penyusunan baris dari `sectionBooks` lama, terapkan pada baris-baris `RAK` (5 baris, lebar `RAK.x1 - RAK.x0`, kedalaman `RAK.depth`). Buku di depan tangga tetap boleh; tangga berdiri di depan rak. Galeri memakai baris `GALLERY` dengan `y` dasar `FLOOR2`, dan hanya mengisi bagian rak galeri yang tidak tertutup sampul. Instancing: satu `InstancedMesh` untuk rak dan satu untuk galeri, di `anchors.rakBooks` dan `anchors.galleryBooks`, dibangun di stage seperti `buildShelves` lama.
- **`gallery.ts`:** sampul menghadap depan di `GALLERY.covers` pada `coverY`/`coverZ`, sedikit miring ke belakang (`rotation.x = -0.12`) seperti mockup. Pemuatan sampul: pindahkan logika `coverUrl` → tekstur dari `showcase.ts` lama (`git show` versi sebelum Task 5), termasuk cadangan warna dari `hue` dan animasi `arrive`. Punggung buku selesai di rak galeri memakai `gallerySpines`.
- **`star-map.ts`:**
  - 31 sprite bintang (glow emas) di `starPoint(n) * STAR_MAP.r`, dengan `userData.star = n`, tersembunyi kecuali tanggal yang dibaca;
  - satu `THREE.Line` (`userData.constellation`) menghubungkan bintang yang menyala menurut tanggal;
  - sprite `today` (lebih besar) di bintang hari ini, berkilau pelan (skala 1 ± 0,15, periode 2 detik) hanya bila gerak suasana on; stage memanggil `update` dengan waktu;
  - `play("star")`: bintang terbaru membesar dari 0 dalam `MOMENT_SECONDS`;
  - `play("month", from)`: bintang `from` naik 0,4 m dan memudar dalam `MOMENT_SECONDS`, lalu dihapus;
  - `flash()`: bintang menyala bergantian, total ±0,6 detik.
- **`book-pile.ts`:** 3–4 balok buku miring bertumpuk (warna dari `kit.pick`). `set(level)`: `anchor.visible = level > 0.02`, `anchor.scale.setScalar(0.6 + 0.4 * level)`.
- **`stage.ts`:**
  - `setShelves` → rak dan galeri (galeri memakai hue buku selesai dari `setGallery`);
  - `setGallery` → `gallery.set`;
  - `setStars` → `starMap.set`;
  - `applyRig` → `pile.set(levels.pile)`;
  - `playMoments` → `gallery.arrive()` untuk `"gallery"`, `starMap.play("star" | "month", fromDates)` untuk perubahan bintang. Untuk `"month"`, `fromDates` adalah tanggal 1..`from.stars`; posisi lama tidak tersimpan, jadi pakai tanggal pertama sebanyak `from.stars`; cukup untuk efek "rasi lama naik";
  - `finishMoment` → `gallery.rest()` dan `starMap.rest()`;
  - `step` menyertakan `gallery.update(dt)` dan `starMap.update(clock, dt)` di `moment`.
  - Gambar diam (`mode === "still"`): `starMap.set([1, 3, 4, 8, 12, 13, 17], null)` sebagai peta netral; `pile.set(0)`.

- [ ] **Step 4: Jalankan tes, typecheck**

Run: `npx vitest run src/components/lobby` lalu `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Harness**

```
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t9.png mode=normal&mood=night&shelves=120&gallery=6&stars=1,2,4,7,9,12&today=12&pile=1
```

Expected: rak penuh warna, 6 sampul di galeri, rasi 6 bintang, dan tumpukan buku di kaki rak.

- [ ] **Step 6: Commit**

```bash
git add -A src/components/lobby/scene scripts/lobby-harness
git commit -m "feat(3h): isi rak, galeri, peta bintang, tumpukan buku, dan momennya

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Animasi masuk di React

**Files:**
- Create: `src/components/lobby/IntroSkip.tsx`, `IntroSkip.test.tsx`
- Modify: `src/components/lobby/LobbyScene.tsx`, `LobbyScene.test.tsx`
- Modify: `src/components/lobby/LobbyStage.tsx`, `LobbyStage.test.tsx`
- Modify: CSS lobi (tempat `.lobby-overlay` didefinisikan; cari dengan `grep -rn "lobby-overlay" src/*.css src/**/*.css`)

**Interfaces:**
- Consumes: `shouldPlayIntro` (Task 4), `readIntroSeen`/`rememberIntroSeen` (Task 4), `Stage.playIntro`/`skipIntro` (Task 7).
- Produces: `LobbySceneHandle.playIntro(): Promise<void>` dan `skipIntro(): void`, yang meneruskan ke stage, atau langsung resolve bila stage belum ada.
- Produces: `IntroSkip({ onSkip }: { onSkip: () => void })`, tombol "Lewati".

- [ ] **Step 1: Tes yang gagal**

`LobbyStage.test.tsx` memakai mock `LobbyScene` seperti sekarang. Tambahkan:

```tsx
describe("the intro from outside (spec 3H §4.1)", () => {
  beforeEach(() => localStorage.clear())
  it("plays once when the live room is first seen, then never again", async () => {
    const playIntro = vi.fn(() => Promise.resolve())
    renderLobby({ scene: { playIntro }, live: true, quality: "tinggi" })
    await waitFor(() => expect(playIntro).toHaveBeenCalledTimes(1))
    expect(localStorage.getItem("glosa:intro-seen-v1")).toBe("1")
    cleanup()
    renderLobby({ scene: { playIntro }, live: true, quality: "tinggi" })
    await new Promise((r) => setTimeout(r, 0))
    expect(playIntro).toHaveBeenCalledTimes(1)
  })
  it("does not play behind a popup, with reduced motion or on a still room", async () => {
    const playIntro = vi.fn(() => Promise.resolve())
    renderLobby({ scene: { playIntro }, live: true, popup: true })
    renderLobby({ scene: { playIntro }, live: true, quality: "diam" })
    await new Promise((r) => setTimeout(r, 0))
    expect(playIntro).not.toHaveBeenCalled()
  })
  it("shows Lewati while playing; a press skips", async () => {
    let finish = () => {}
    const playIntro = vi.fn(() => new Promise<void>((r) => (finish = r)))
    const skipIntro = vi.fn(() => finish())
    renderLobby({ scene: { playIntro, skipIntro }, live: true, quality: "tinggi" })
    await userEvent.click(await screen.findByRole("button", { name: "Lewati" }))
    expect(skipIntro).toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole("button", { name: "Lewati" })).toBeNull())
  })
  it("keeps the places inert while it plays", async () => {
    const playIntro = vi.fn(() => new Promise<void>(() => {}))
    renderLobby({ scene: { playIntro }, live: true, quality: "tinggi" })
    await screen.findByRole("button", { name: "Lewati" })
    expect(screen.queryByRole("button", { name: "Rak buku" })).toBeNull()
  })
})
```

`renderLobby` adalah helper yang sudah ada di tes ini (sesuaikan namanya dan cara ia mengatur `quality`/`live`/mock scene). Bila helper itu belum bisa menerima mock `playIntro`, perluas.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/LobbyStage.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementasi**

`LobbyStage.tsx`:

```tsx
const [introPlaying, setIntroPlaying] = useState(false)
const introTried = useRef(false)
useEffect(() => {
  if (!sceneLive || popup || introTried.current) return
  introTried.current = true
  if (!shouldPlayIntro({ seen: readIntroSeen(), quality: sceneQuality, reducedMotion: prefersReducedMotion() })) {
    rememberIntroSeen()
    return
  }
  rememberIntroSeen() // remembered at the start: a reload mid-intro does not play it again
  setIntroPlaying(true)
  void sceneRef.current?.playIntro().finally(() => setIntroPlaying(false))
}, [sceneLive, popup, sceneQuality])
```

- `sceneQuality` diambil dari `onQualityChange` yang sudah ada di `LobbyScene`/`LobbyCanvas`. Bila belum diteruskan ke `LobbyStage`, teruskan lewat callback baru `onQuality`.
- `prefersReducedMotion()` memakai helper yang sudah ada (cari dengan `grep -rn "prefers-reduced-motion" src/lib src/components`).
- Momen perubahan (`roomSeen`) menunggu `!introPlaying`: tambahkan syarat itu ke `roomSeen`.
- Selama `introPlaying`, `HotspotLayer` tidak dirender (oper `hotspots={[]}` atau prop `inert`) dan `PlaceHint` tidak muncul.
- Render `{introPlaying && <IntroSkip onSkip={() => sceneRef.current?.skipIntro()} />}`.
- Penanganan skip lewat ketuk atau tombol apa pun ada di `IntroSkip` (`useEffect` pada `window` untuk `keydown` dan `pointerdown`):

```tsx
// src/components/lobby/IntroSkip.tsx
import { useEffect } from "react"
import { Button } from "@/components/ui/button"

/** "Lewati" during the intro (spec 3H §4.1); any tap or key skips as well. */
export function IntroSkip({ onSkip }: { onSkip: () => void }) {
  useEffect(() => {
    const skip = () => onSkip()
    window.addEventListener("keydown", skip)
    window.addEventListener("pointerdown", skip)
    return () => {
      window.removeEventListener("keydown", skip)
      window.removeEventListener("pointerdown", skip)
    }
  }, [onSkip])
  return (
    <Button variant="outline" size="sm" className="lobby-intro-skip lobby-overlay" onClick={onSkip}>
      Lewati
    </Button>
  )
}
```

CSS: `.lobby-intro-skip { position: fixed; right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom)); }`. Di HP, letakkan di atas dock (cek tinggi dock di CSS dock).

`IntroSkip.test.tsx`: klik tombol, tekan tombol keyboard, dan `pointerdown` di `window` masing-masing memanggil `onSkip`.

- [ ] **Step 4: Jalankan tes**

Run: `npx vitest run src/components/lobby`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A src
git commit -m "feat(3h): animasi masuk sekali per perangkat, dengan Lewati

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Tokoh Anda dewasa, jalan di lantai bawah, 4 kegiatan

> Direvisi 2026-12-05 (spec tambahan `2026-12-05-tahap-3h-tokoh-dewasa-dan-kontrol-design.md` §2).

**Files:**
- Modify: `src/components/lobby/scene/people.ts`; Create: `src/components/lobby/scene/people.test.ts`
- Modify: `src/components/lobby/scene/activities.ts`, `activities.test.ts`
- Modify: `src/components/lobby/scene/motion.ts`, `motion.test.ts`
- Modify: `src/components/lobby/scene/stage.ts`
- Modify: `src/components/lobby/scene/walk.test.ts` (rute di ruangan baru)
- Modify: `scripts/lobby-harness.mjs` (`acts` untuk 4 kegiatan, plus `idle` dan `walk`)

**Interfaces:**
- Consumes: `StarMap.flash()` (Task 9); `ambientOn` di `stage.ts` (Task 7).
- Produces (`activities.ts`):
  - `ActivityId = "ambil-buku" | "duduk-baca" | "menulis" | "menengadah"`; `ACTIVITY_OF["peta-bintang"] = "menengadah"`.
  - `Pose` mendapat `elbows: readonly [number, number]` (positif = lengan bawah menekuk ke depan). `STAND.elbows = [0.15, 0.15]`.
  - `export const BREATH_SECONDS = 4`, `export const BREATH_LIFT = 0.01` (meter).
  - `export function idleLook(t: number): number` — putaran kepala (rad, sumbu Y) saat diam: 0 kecuali di jendela 1,2 detik tiap 8 detik, bergantian kiri/kanan, puncak ±0,35, naik-turun halus.
- Produces (`people.ts`):
  - `export const FIGURE_HEIGHT = 1.7`.
  - `Figure` mendapat `elbows: Array<THREE.Group>` (sendi siku, anak dari `arms[i]`) dan `chest: THREE.Group` (bagian badan yang naik-turun saat bernapas). `hand` kini di ujung `elbows[1]`.
- Produces (`motion.ts`): `Motion.setAmbient(on: boolean)` — saat on dan Anda berdiri diam (tanpa rute, tanpa kegiatan berjalan, tanpa pose kegiatan), `update` menerapkan napas dan `idleLook`; saat off keduanya 0.

- [ ] **Step 1: Tes yang gagal**

```ts
// people.test.ts (baru)
import * as THREE from "three"
import { beforeAll, describe, expect, it } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { createKit } from "./kit"
import { FIGURE_HEIGHT, buildPeople } from "./people"

describe("Anda, an adult in proportion (spec 3H tambahan §2.1)", () => {
  beforeAll(() => stubCanvas())
  const build = () => buildPeople(createKit(new THREE.Scene()), [4, 4])

  it("stands about 1.70 m tall", () => {
    const { anda, ring, held } = build()
    ring.visible = false
    for (const thing of Object.values(held)) thing.visible = false
    const box = new THREE.Box3().setFromObject(anda.root, true)
    expect(box.max.y - box.min.y).toBeGreaterThan(FIGURE_HEIGHT - 0.06)
    expect(box.max.y - box.min.y).toBeLessThan(FIGURE_HEIGHT + 0.06)
  })

  it("has a head about a seventh of the height", () => {
    const { anda } = build()
    const head = new THREE.Box3().setFromObject(anda.head, true)
    const ratio = (head.max.y - head.min.y) / FIGURE_HEIGHT
    expect(ratio).toBeGreaterThan(0.12)
    expect(ratio).toBeLessThan(0.17)
  })

  it("bends at the elbows and holds things in the working hand", () => {
    const { anda } = build()
    expect(anda.elbows).toHaveLength(2)
    expect(anda.elbows[1].children).toContain(anda.hand)
  })

  it("is made of at most 40 meshes (ring and held things aside)", () => {
    const { anda, ring, held } = build()
    const skip = new Set<THREE.Object3D>([ring, ...Object.values(held)])
    let meshes = 0
    const count = (o: THREE.Object3D) => {
      if (skip.has(o)) return
      if ((o as THREE.Mesh).isMesh) meshes++
      o.children.forEach(count)
    }
    count(anda.root)
    expect(meshes).toBeLessThanOrEqual(40)
  })
})
```

Catatan: `Box3.setFromObject(obj, true)` menghitung objek yang `visible = false` juga; bila begitu, ganti dengan traversal yang melewati objek tersembunyi. Pakai pola `stubCanvas`/`createKit` yang sama dengan `room.test.ts`.

```ts
// activities.test.ts (additions)
it("looks up at the star map from the foot of the stairs (spec 3H §3.8)", () => {
  expect(ACTIVITY_OF["peta-bintang"]).toBe("menengadah")
  const pose = poseAt("menengadah", ACTIVITY_SECONDS)
  expect(pose.head).toBeLessThan(STAND.head) // chin up: the head tilts back
  expect(seatOf("peta-bintang")).toBeNull()
})
it("has an activity for each of the four places and no other", () => {
  expect(Object.keys(ACTIVITY_OF).sort()).toEqual(["katalog", "meja-baca", "peta-bintang", "rak"])
})
it("gives every pose two elbows, and blends them", () => {
  for (const pose of Object.values(POSES)) expect(pose.elbows).toHaveLength(2)
  const half = poseAt("menulis", 0.5)
  expect(half.elbows[1]).toBeGreaterThan(Math.min(STAND.elbows[1], POSES.menulis.elbows[1]) - 1e-9)
  expect(half.elbows[1]).toBeLessThan(Math.max(STAND.elbows[1], POSES.menulis.elbows[1]) + 1e-9)
})
describe("idleLook", () => {
  it("keeps the head still most of the time", () => {
    expect(idleLook(3)).toBe(0)
    expect(idleLook(11)).toBe(0)
  })
  it("turns at most 0.35 rad, one side then the other", () => {
    let left = 0
    let right = 0
    for (let t = 0; t < 16; t += 0.05) {
      const a = idleLook(t)
      expect(Math.abs(a)).toBeLessThanOrEqual(0.35 + 1e-9)
      left = Math.min(left, a)
      right = Math.max(right, a)
    }
    expect(left).toBeLessThan(-0.3)
    expect(right).toBeGreaterThan(0.3)
  })
})
```

`walk.test.ts`:
- `findPath` dari `ANDA_START` ke setiap `stand` berhasil, dan panjangnya ≤ 9 m;
- tidak ada titik jalur di dalam footprint tangga.

`motion.test.ts`:
- kegiatan `peta-bintang` memanggil `onActivity("peta-bintang")` (hook ditambahkan di Step 3 untuk memicu `flash`);
- `setAmbient(true)` lalu `update(1, 0.1)` saat diam menggeser `figure.chest.position.y` dari nilai awalnya; `setAmbient(false)` lalu `update(2, 0.1)` mengembalikannya dan `figure.head.rotation.y === 0`;
- selama berjalan (`walkTo` lalu `update`) napas tidak diterapkan (`chest.position.y` sama dengan nilai awal).

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/scene/people.test.ts src/components/lobby/scene/activities.test.ts src/components/lobby/scene/walk.test.ts src/components/lobby/scene/motion.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementasi**

- **`people.ts`:** tulis ulang `anda()` sesuai spec tambahan §2.1:
  - tinggi `FIGURE_HEIGHT`; kepala ±1/7 tinggi (bola sedikit lonjong, ±0,24 m tinggi); leher;
  - `chest` (dada lebih lebar dari pinggang) di dalam `torso`; panggul;
  - lengan: `arms[i]` (bahu) → lengan atas → `elbows[i]` → lengan bawah → tangan (blok kecil membulat); `hand` di ujung `elbows[1]`;
  - kaki: `hip` → paha → `knee` → betis → sepatu (struktur `legs` tetap);
  - rambut bervolume pendek–sedang (beberapa bola/kapsul pipih menutup ubun-ubun dan belakang kepala);
  - kardigan panjang sampai paha (warna hangat, mis. `#b5654a`), kaus berkerah terang di dalamnya, celana gelap;
  - wajah: mata dan alis saja, `cast: false`.
  - `HIP_Y` disesuaikan dengan kaki baru. `applyPose` juga mengatur `elbows[i].rotation.x = -pose.elbows[i]`; `figure.hand.rotation.x` tetap menjaga benda tegak (ikutkan siku).
  - Penampilan netral. ≤ 40 mesh.
- **`activities.ts`:**
  - `Pose.elbows`, `STAND.elbows = [0.15, 0.15]`, dan `elbows` di setiap `POSES` (duduk-baca ±1,2 kedua tangan memegang buku; ambil-buku ±0,2 lengan yang menjangkau; menulis kanan ±1,3, kiri ±0,9; menengadah kanan ±0,4).
  - Pose `menengadah`: berdiri, `head` ≈ −0,5, satu lengan sedikit terangkat menunjuk (`arms[1]` ±1,4). `HELD.menengadah` tidak ada.
  - `drop` pose duduk disesuaikan dengan kaki baru supaya duduk tepat di kursi baca dan kursi meja tulis (cek di harness).
  - `poseAt` mencampur `elbows` seperti field lain.
  - `BREATH_SECONDS`, `BREATH_LIFT`, `idleLook`:

```ts
/** Breathing while standing idle: the chest rises this much, once every BREATH_SECONDS (spec 3H tambahan §2.2). */
export const BREATH_SECONDS = 4
export const BREATH_LIFT = 0.01

const LOOK_PERIOD = 8
const LOOK_SECONDS = 1.2
const LOOK_ANGLE = 0.35

/** The head's turn about Y while idle: still, except a glance aside every 8 s, alternating sides. */
export function idleLook(t: number): number {
  const cycle = Math.floor(t / LOOK_PERIOD)
  const k = (t - cycle * LOOK_PERIOD) / LOOK_SECONDS
  if (k <= 0 || k >= 1) return 0
  const side = cycle % 2 === 0 ? 1 : -1
  return side * LOOK_ANGLE * Math.sin(Math.PI * k) ** 2
}
```

- **`motion.ts`:**
  - `createMotion(people, hooks?: { onActivity?: (id: HotspotId) => void })` memanggil `onActivity` saat fase `act` dimulai. `perform` meneruskan `id`; bila tanda tangannya kini hanya menerima `ActivityId`, tambahkan parameter `id`.
  - `setAmbient(on)`. Di `update`, setelah jalan dan kegiatan: bila `on`, tanpa rute, tanpa `run` aktif, dan `actFrom === null` → `chest.position.y = base + BREATH_LIFT * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / BREATH_SECONDS))` dan `head.rotation.y = idleLook(t)`; selain itu `chest.position.y = base` dan `head.rotation.y = 0`.
  - Ayunan jalan (`stride`) ikut menekuk siku sedikit (±0,25 di ayunan ke belakang); ayunan lengan tetap berlawanan dengan kaki.
- **`stage.ts`:**
  - `createMotion(people, { onActivity: (id) => { if (id === "peta-bintang") starMap.flash() } })`.
  - Panggil `motion.setAmbient(ambientOn)` di tempat yang sama dengan `atmosphere.setOn(...)` (reduced-motion sudah membuat kualitas `diam`, jadi `ambientOn` false di sana).
- **Harness:** `acts` membuat 4 PNG (satu per kegiatan); tambah `idle` (diam, napas di puncak) dan `walk` (tengah langkah).

- [ ] **Step 4: Jalankan tes, typecheck**

Run: `npx vitest run src/components/lobby` lalu `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Harness**

Run: `node scripts/lobby-harness.mjs acts <scratchpad>/3h-acts` (siang dan malam)
Expected: PNG untuk 4 kegiatan, diam, dan berjalan. Anda dewasa (tinggi ±1,70 m) berdiri di tangga geser rak, duduk tepat di kursi baca (tidak tenggelam atau melayang), duduk menulis di meja tulis, dan menengadah di kaki tangga. Lengan berayun berlawanan dengan kaki saat berjalan. Sertakan path absolut tiap PNG di laporan.

- [ ] **Step 6: Commit**

```bash
git add -A src/components/lobby/scene scripts
git commit -m "feat(3h): Anda dewasa berjalan di lantai bawah dengan 4 kegiatan; bintang menyala saat menengadah

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11b: Kontrol tokoh: WASD, joystick, kartu nama dari kedekatan

> Baru 2026-12-05 (spec tambahan §3, §4).

**Files:**
- Create: `src/components/lobby/scene/steer.ts`, `steer.test.ts`
- Modify: `src/components/lobby/scene/projection.ts`, `projection.test.ts` (`followView`)
- Modify: `src/components/lobby/scene/motion.ts`, `motion.test.ts` (`drive`)
- Modify: `src/components/lobby/scene/stage.ts`, `src/components/lobby/LobbyCanvas.tsx`, `src/components/lobby/LobbyScene.tsx` (teruskan `drive`, `andaAt`)
- Create: `src/components/lobby/use-drive-keys.ts`, `use-drive-keys.test.ts`
- Create: `src/components/lobby/Joystick.tsx`, `Joystick.test.tsx`
- Create: `src/components/lobby/use-drive.ts`, `use-drive.test.ts`
- Modify: `src/components/lobby/place-hint.ts`, `place-hint.test.ts`, `src/components/lobby/PlaceHint.tsx`, `src/lib/local/keys.ts` (petunjuk WASD)
- Modify: `src/components/lobby/LobbyStage.tsx`, `LobbyStage.test.tsx`
- Modify: `src/styles.css` (joystick; jarak kiri kartu di HP)

**Interfaces:**
- Consumes: `walkable`, `Box2` (`walk.ts`); `WALK_BOUNDS`, `walkBlockers`, `ANDA_RADIUS`, `HOTSPOT_SPOTS`/`spotOf` (`layout.ts`); `WALK_SPEED` (`activities.ts`); `project`, `panBy`, `clampView`, `SCREEN_RIGHT` (`projection.ts`); `Motion` (Task 11); status intro yang sedang diputar di `LobbyStage` (Task 10: state yang menampilkan `IntroSkip`).
- Produces (`steer.ts`):

```ts
export const NEAR_PLACE_M = 0.9
/** Turn speed toward the way of travel, radians per second (spec 3H tambahan §3.4). */
export const TURN_SPEED = 2 * Math.PI
/** A screen direction (x right, y up) as a floor direction (x, z), same length. */
export function screenToFloor(screen: Point2): Point2
/** One step of a steered walk: full step, else x alone, else z alone, else stay. */
export function steerStep(at: Point2, dir: Point2, distance: number, bounds: Box2, blocked: ReadonlyArray<Box2>, radius: number): Point2
/** The place whose stand point is nearest `at`, within `max` metres; null when none. */
export function nearestPlace(at: Point2, max?: number): HotspotId | null
```

- Produces (`projection.ts`): `export function followView(view: View, point: Point3, viewport: Viewport, k: number): View` — bila `project(point)` di luar 70% tengah (x dan y di luar 15..85 %), geser view sejauh `k` (0..1) dari jarak yang diperlukan supaya titik kembali ke tepi area itu; selain itu `view` yang sama (referensi sama). Belum di-clamp.
- Produces (`motion.ts`): `Motion.drive(dir: Point2 | null, amount: number): void` (arah lantai, panjang 1; `amount` 0..1); `Motion.driving(): boolean`; `Motion.at(): Point2`.
- Produces (`Stage`, `LobbySceneHandle`): `drive(dir: Point2 | null, amount: number): void` dan `andaAt(): Point2 | null` (null bila stage belum ada).
- Produces (React):
  - `use-drive-keys.ts`: `export function driveVector(keys: ReadonlySet<string>): Point2 | null` (arah layar, panjang 1) dan `export function useDriveKeys(o: { enabled: boolean; onChange: (screen: Point2 | null) => void }): void`.
  - `Joystick.tsx`: `export function joystickVector(dx: number, dy: number, radius: number): { dir: Point2; amount: number } | null` dan `export function Joystick(p: { onChange: (screen: Point2 | null, amount: number) => void }): JSX.Element`.
  - `use-drive.ts`: `export function useDrive(o: { scene: RefObject<LobbySceneHandle | null>; enabled: boolean; onStart: () => void; onStop: (at: Point2) => void }): (screen: Point2 | null, amount: number) => void`.
  - `place-hint.ts`: `export function useDriveHint(o: { fine: boolean; placeHintDone: boolean; live: boolean; popup: boolean }): { shown: boolean; end: () => void }`; kunci `DRIVE_HINT_KEY = "glosa:drive-hint-seen"` di `src/lib/local/keys.ts`.

- [ ] **Step 1: Tes yang gagal (logika murni)**

```ts
// steer.test.ts
import { describe, expect, it } from "vitest"
import { ANDA_RADIUS, WALK_BOUNDS, spotOf, walkBlockers } from "./layout"
import { NEAR_PLACE_M, nearestPlace, screenToFloor, steerStep } from "./steer"
import { walkable } from "./walk"

const S = Math.SQRT1_2

describe("screenToFloor (spec 3H tambahan §3.1)", () => {
  it.each([
    [[0, 1], [-S, -S]],
    [[0, -1], [S, S]],
    [[1, 0], [S, -S]],
    [[-1, 0], [-S, S]],
  ] as const)("maps screen %j to floor %j", (screen, floor) => {
    const [x, z] = screenToFloor(screen)
    expect(x).toBeCloseTo(floor[0])
    expect(z).toBeCloseTo(floor[1])
  })
  it("keeps the length", () => {
    const [x, z] = screenToFloor([S, S])
    expect(Math.hypot(x, z)).toBeCloseTo(1)
  })
})

describe("steerStep (spec 3H tambahan §3.4)", () => {
  const box = { x0: 0, x1: 8, z0: 0, z1: 8 }
  it("steps freely by the distance", () => {
    expect(steerStep([4, 4], [1, 0], 0.5, box, [], 0.3)).toEqual([4.5, 4])
  })
  it("slides along a wall", () => {
    const [x, z] = steerStep([7.6, 4], [S, S], 0.4, box, [], 0.3)
    expect(x).toBe(7.6)
    expect(z).toBeCloseTo(4 + 0.4 * S)
  })
  it("stays put in a corner", () => {
    expect(steerStep([7.7, 7.7], [S, S], 0.4, box, [], 0.3)).toEqual([7.7, 7.7])
  })
  it("never ends inside furniture or outside the room (200 random steps)", () => {
    const blocked = walkBlockers()
    let at = spotOf("meja-baca").stand
    let seed = 7
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 200; i++) {
      const angle = random() * 2 * Math.PI
      at = steerStep(at, [Math.cos(angle), Math.sin(angle)], 0.15, WALK_BOUNDS, blocked, ANDA_RADIUS)
      expect(walkable(at, WALK_BOUNDS, blocked, ANDA_RADIUS)).toBe(true)
    }
  })
})

describe("nearestPlace (spec 3H tambahan §3.6)", () => {
  it("finds the place within 0.9 m", () => {
    const [x, z] = spotOf("rak").stand
    expect(nearestPlace([x + 0.5, z])).toBe("rak")
  })
  it("finds none further away", () => {
    const [x, z] = spotOf("rak").stand
    expect(nearestPlace([x + NEAR_PLACE_M + 0.05, z], NEAR_PLACE_M)).toBeNull()
  })
})
```

Catatan: tes "never ends inside" mulai dari titik `stand` kursi baca yang sudah pasti bisa diinjak. Bila `nearestPlace([x + 0.95, z])` ternyata dekat dengan benda lain, geser arah uji supaya menjauhi semua benda.

```ts
// projection.test.ts (additions)
describe("followView (spec 3H tambahan §3.7)", () => {
  const viewport = { width: 1000, height: 800 }
  it("leaves the view alone while the point is in the middle 70%", () => {
    const view = startView(viewport)
    expect(followView(view, view.target, viewport, 1)).toBe(view)
  })
  it("brings a point outside back to the edge of the middle 70%", () => {
    const view = startView(viewport)
    const far: Point3 = [view.target[0] + 20, view.target[1], view.target[2] - 20] // far to screen-right
    const moved = followView(view, far, viewport, 1)
    expect(project(far, moved, viewport).x).toBeCloseTo(85, 1)
  })
  it("moves only part of the way with k < 1", () => {
    const view = startView(viewport)
    const far: Point3 = [view.target[0] + 20, view.target[1], view.target[2] - 20]
    const half = project(far, followView(view, far, viewport, 0.5), viewport).x
    expect(half).toBeGreaterThan(85)
    expect(half).toBeLessThan(project(far, view, viewport).x)
  })
})
```

```ts
// use-drive-keys.test.ts
import { describe, expect, it } from "vitest"
import { driveVector } from "./use-drive-keys"

describe("driveVector (spec 3H tambahan §3.2)", () => {
  it("is null with no key", () => expect(driveVector(new Set())).toBeNull())
  it("maps W A S D to screen up, left, down, right", () => {
    expect(driveVector(new Set(["w"]))).toEqual([0, 1])
    expect(driveVector(new Set(["a"]))).toEqual([-1, 0])
    expect(driveVector(new Set(["s"]))).toEqual([0, -1])
    expect(driveVector(new Set(["d"]))).toEqual([1, 0])
  })
  it("normalises diagonals", () => {
    const v = driveVector(new Set(["w", "d"]))
    expect(Math.hypot(v![0], v![1])).toBeCloseTo(1)
  })
  it("is null when opposite keys cancel", () => {
    expect(driveVector(new Set(["w", "s"]))).toBeNull()
  })
})
```

Ditambah tes hook dengan `renderHook` dan `fireEvent.keyDown(window, …)`:
- `W` dan `w` sama; `onChange([0, 1])` saat ditekan, `onChange(null)` saat dilepas;
- diabaikan bila `enabled` false, bila Ctrl/Alt/Meta ditekan, dan bila `event.target` adalah `input`, `textarea`, `select`, atau `contenteditable`;
- `window` `blur` → `onChange(null)` dan semua tombol dilepas;
- tombol panah tidak memanggil `onChange`;
- `keydown` berulang (`event.repeat`) tidak memanggil `onChange` lagi bila arah tidak berubah.

```ts
// Joystick.test.tsx (logika)
import { describe, expect, it } from "vitest"
import { joystickVector } from "./Joystick"

describe("joystickVector (spec 3H tambahan §3.3)", () => {
  it("is null inside the 15% dead zone", () => {
    expect(joystickVector(5, 0, 44)).toBeNull()
  })
  it("points screen-up when dragged up (screen y grows down)", () => {
    const v = joystickVector(0, -44, 44)!
    expect(v.dir[0]).toBeCloseTo(0)
    expect(v.dir[1]).toBeCloseTo(1)
    expect(v.amount).toBeCloseTo(1)
  })
  it("caps the amount at 1 beyond the rim", () => {
    expect(joystickVector(200, 0, 44)!.amount).toBe(1)
  })
  it("rescales past the dead zone to 0..1", () => {
    const v = joystickVector(44 * 0.575, 0, 44)! // halfway between 15% and 100%
    expect(v.amount).toBeCloseTo(0.5)
  })
})
```

Ditambah tes komponen: `pointerdown` + `pointermove` di dalam joystick memanggil `onChange(dir, amount)`; `pointerup` dan `pointercancel` memanggil `onChange(null, 0)` dan kenop kembali ke tengah; `pointerdown` tidak merambat ke adegan (`stopPropagation`); elemen punya `aria-hidden="true"`.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/scene/steer.test.ts src/components/lobby/scene/projection.test.ts src/components/lobby/use-drive-keys.test.ts src/components/lobby/Joystick.test.tsx`
Expected: FAIL (modul belum ada).

- [ ] **Step 3: Implementasi logika murni**

```ts
// steer.ts
import { HOTSPOT_SPOTS, type HotspotId, type Point2 } from "./layout"
import { type Box2, walkable } from "./walk"

export const NEAR_PLACE_M = 0.9
export const TURN_SPEED = 2 * Math.PI

const S = Math.SQRT1_2

export function screenToFloor([x, y]: Point2): Point2 {
  // Screen-right is floor (1, -1)/√2; screen-up is floor (-1, -1)/√2 (CAMERA_OFFSET [40, 40, 40]).
  return [S * (x - y), -S * (x + y)]
}

export function steerStep(
  [x, z]: Point2,
  [dx, dz]: Point2,
  distance: number,
  bounds: Box2,
  blocked: ReadonlyArray<Box2>,
  radius: number
): Point2 {
  const tries: Array<Point2> = [
    [x + dx * distance, z + dz * distance],
    [x + dx * distance, z],
    [x, z + dz * distance],
  ]
  return tries.find((p) => walkable(p, bounds, blocked, radius)) ?? [x, z]
}

export function nearestPlace(at: Point2, max = NEAR_PLACE_M): HotspotId | null {
  let best: HotspotId | null = null
  let bestDistance = max
  for (const spot of HOTSPOT_SPOTS) {
    const d = Math.hypot(spot.stand[0] - at[0], spot.stand[1] - at[1])
    if (d <= bestDistance) {
      best = spot.id
      bestDistance = d
    }
  }
  return best
}
```

```ts
// projection.ts (addition)
const FOLLOW_EDGE = 15 // percent: the middle 70% of the scene

/** The view moved `k` of the way to bring `point` back inside the middle 70% (spec 3H tambahan §3.7). Not clamped yet. */
export function followView(
  view: View,
  point: Point3,
  viewport: Viewport,
  k: number
): View {
  const { x, y } = project(point, view, viewport)
  const clampedX = Math.min(100 - FOLLOW_EDGE, Math.max(FOLLOW_EDGE, x))
  const clampedY = Math.min(100 - FOLLOW_EDGE, Math.max(FOLLOW_EDGE, y))
  if (clampedX === x && clampedY === y) return view
  // panBy moves the view by a share of the screen; screen y grows downward.
  return panBy(view, ((x - clampedX) / 100) * k, (-(y - clampedY) / 100) * k, viewport)
}
```

```ts
// use-drive-keys.ts (driveVector)
const KEY_DIR: Record<string, Point2> = { w: [0, 1], a: [-1, 0], s: [0, -1], d: [1, 0] }

export function driveVector(keys: ReadonlySet<string>): Point2 | null {
  let x = 0
  let y = 0
  for (const key of keys) {
    const dir = KEY_DIR[key]
    if (dir) {
      x += dir[0]
      y += dir[1]
    }
  }
  const length = Math.hypot(x, y)
  return length === 0 ? null : [x / length, y / length]
}
```

`useDriveKeys`: listener `keydown`/`keyup` di `window`; `event.key.toLowerCase()`; abaikan bila `!enabled`, `ctrlKey || altKey || metaKey`, atau target kolom isian (`input`, `textarea`, `select`, `[contenteditable]`, `isContentEditable`). Simpan set di `useRef`; panggil `onChange(driveVector(set))` hanya bila hasilnya berubah. `blur` dan `enabled` menjadi false → kosongkan set dan `onChange(null)` (bila sebelumnya bergerak). Jangan `preventDefault` tombol lain.

```ts
// Joystick.tsx (joystickVector)
export const JOYSTICK_DEAD_ZONE = 0.15

export function joystickVector(dx: number, dy: number, radius: number): { dir: Point2; amount: number } | null {
  const distance = Math.hypot(dx, dy)
  const reach = Math.min(1, distance / radius)
  if (reach <= JOYSTICK_DEAD_ZONE) return null
  return {
    dir: [dx / distance, -dy / distance],
    amount: Math.min(1, (reach - JOYSTICK_DEAD_ZONE) / (1 - JOYSTICK_DEAD_ZONE)),
  }
}
```

Komponen `Joystick`: `<div className="lobby-joystick lobby-overlay" aria-hidden="true">` berisi dasar 88 px dan kenop 40 px (jari-jari gerak 44 px). `onPointerDown`: `setPointerCapture`, `stopPropagation`, simpan pusat dasar. `onPointerMove`: hitung `dx, dy` dari pusat, batasi kenop di lingkaran, panggil `onChange(v?.dir ?? null, v?.amount ?? 0)`. `onPointerUp`/`onPointerCancel`/`onLostPointerCapture`: kenop ke tengah, `onChange(null, 0)`. `touch-action: none`.

- [ ] **Step 4: Jalankan tes logika, pastikan lulus**

Run: `npx vitest run src/components/lobby/scene/steer.test.ts src/components/lobby/scene/projection.test.ts src/components/lobby/use-drive-keys.test.ts src/components/lobby/Joystick.test.tsx`
Expected: PASS.

- [ ] **Step 5: Tes gagal untuk motion, use-drive, petunjuk, dan LobbyStage**

`motion.test.ts`:
- `drive([1, 0], 1)` lalu `update(t, 0.5)` menggeser `root.position.x` sebesar `WALK_SPEED * 0.5` (bila tidak terhalang) dan `driving() === true`; `drive(null, 0)` → `driving() === false`, pose `STAND`;
- `drive` dengan `amount = 0.5` bergerak setengahnya;
- arah badan menuju arah gerak paling cepat `TURN_SPEED * dt` per frame (dari menghadap +Z, `drive([0, -1], 1)` dan `update(t, 0.1)` → `root.rotation.y` berubah ≤ `TURN_SPEED * 0.1`);
- saat kegiatan berjalan (`perform(...)` belum selesai), `drive([1, 0], 1)` menyelesaikan janji `perform` dan menyembunyikan benda yang dipegang;
- dari pose duduk (`perform("duduk-baca", …, seat)` lalu `skip()`), `drive([1, 0], 1)` dan `update(t, 0.1)` tidak memindahkan Anda dulu (sedang berdiri); setelah total ±0,3 detik Anda mulai bergerak dari titik akhir jalan (`actFrom.at`), bukan dari kursi;
- `drive` saat jalan otomatis membatalkan rute (`walking() === false`);
- `walkTo(p, false)` ketika Anda sudah di `p` (jarak < 0,01 m) dan berdiri tidak mengubah apa pun.

`use-drive.test.ts` (dengan `renderHook` dan handle tiruan `{ drive: vi.fn(), andaAt: () => [2, 3] }`):
- `drive([0, 1], 1)` memanggil `scene.drive(screenToFloor([0, 1]), 1)` dan `onStart` sekali;
- panggilan berikutnya yang masih bergerak tidak memanggil `onStart` lagi;
- `drive(null, 0)` memanggil `scene.drive(null, 0)` lalu `onStop([2, 3])` sekali;
- `enabled` menjadi false saat bergerak → `scene.drive(null, 0)` dan `onStop`.

`place-hint.test.ts`: `useDriveHint` tampil hanya bila `fine && placeHintDone && live && !popup` dan kunci belum ada; `end()` menyimpan `DRIVE_HINT_KEY`; tidak tampil lagi setelah itu.

`LobbyStage.test.tsx` (pakai `renderLobby` dan handle tiruan yang ada; tambahkan `drive` dan `andaAt` ke tiruan):
- menekan `D` di desktop memanggil `scene.drive` dengan arah tidak null; melepasnya dengan `andaAt` di dekat `stand` rak → kartu "Rak buku" tampil;
- dengan kartu kedekatan tampil, Enter membuka Rak Saya (navigasi ke `/shelf`);
- menekan `D` lagi menutup kartu kedekatan;
- menekan `D` saat popup terbuka tidak memanggil `scene.drive`;
- dengan pointer kasar (`useFinePointer` false), joystick tampil (cari `.lobby-joystick`); dengan popup terbuka tidak tampil; dengan pointer halus tidak tampil;
- di kualitas `diam` joystick tidak tampil dan `D` tidak memanggil `scene.drive`;
- saat Anda sedang menuju benda (setelah ketuk, `perform` belum selesai), menekan `D` membuat halaman benda itu **tidak** terbuka setelah `perform` selesai;
- `onStop` menyimpan posisi lewat `moveAnda` (posisi per sesi tetap seperti 1D §5.1).

- [ ] **Step 6: Jalankan, pastikan gagal**

Run: `npx vitest run src/components/lobby/scene/motion.test.ts src/components/lobby/use-drive.test.ts src/components/lobby/place-hint.test.ts src/components/lobby/LobbyStage.test.tsx`
Expected: FAIL.

- [ ] **Step 7: Implementasi motion dan stage**

- **`motion.ts`:**
  - State `drive: { dir: Point2; amount: number } | null` dan `standUp: number` (detik tersisa untuk berdiri, 0 bila tidak).
  - `drive(dir, amount)`:
    - `dir === null` atau `amount <= 0` → hentikan, `gait(figure, null)`;
    - saat mulai: rute dibatalkan (`route = []`); bila `run` aktif → `run = finishRun()`, `dropProp()`, `settle()`; bila `actFrom` tidak null (masih dalam pose kegiatan) → mulai berdiri: `standUp = 0.3`, campur pose dari pose sekarang ke `STAND`, lalu `rest()` (posisi kembali ke `actFrom.at`).
  - Di `update`: bila `drive` dan `standUp > 0` → kurangi `standUp`, campur pose, jangan bergerak. Bila tidak: `next = steerStep(at, dir, WALK_SPEED * amount * dt, WALK_BOUNDS, blockers(), ANDA_RADIUS)`; pindahkan `root`; putar `root.rotation.y` menuju `atan2(dir[0], dir[1])` lewat jalan terpendek, paling banyak `TURN_SPEED * dt`; `gait(figure, t * CADENCE)` bila bergerak, `gait(figure, null)` bila tertahan. `root.scale.x = 1`.
  - `driving()`, `at()`.
  - `walkTo`: bila tanpa rute, `actFrom === null`, dan jarak ke tujuan < 0,01 m → return tanpa `rest()`.
- **`stage.ts`:**
  - `drive(dir, amount)` → `motion.drive(dir, amount)` lalu `requestRender()`.
  - `andaAt()` → `motion.at()`.
  - Di `step`: `walking: motion.walking() || motion.driving()`. Saat `motion.driving()`, ikuti kamera: `const next = clampView(followView(view, [x, 1, z], viewport, 1 - Math.exp(-6 * dt)), viewport)`; bila berbeda dari `view`, set `view`, `frameCamera()`, `options.onView(view, viewport)`.
  - Bila `!animates()` (kualitas `diam`, termasuk reduced-motion) atau mode bukan `normal`: `drive` tidak melakukan apa-apa.
- **`LobbyCanvas.tsx` / `LobbyScene.tsx`:** teruskan `drive` dan `andaAt` di handle (`LobbySceneHandle`), seperti `perform`/`skip`; bila adegan tidak hidup, `drive` diabaikan dan `andaAt` mengembalikan `null`.

- [ ] **Step 8: Implementasi React**

- **`use-drive.ts`:**

```ts
export function useDrive({ scene, enabled, onStart, onStop }: {
  scene: RefObject<LobbySceneHandle | null>
  enabled: boolean
  onStart: () => void
  onStop: (at: Point2) => void
}): (screen: Point2 | null, amount: number) => void {
  const moving = useRef(false)
  const callbacks = useRef({ onStart, onStop })
  useEffect(() => {
    callbacks.current = { onStart, onStop }
  })
  const drive = useCallback(
    (screen: Point2 | null, amount: number) => {
      const handle = scene.current
      if (!handle) return
      const go = enabled && screen !== null && amount > 0
      handle.drive(go ? screenToFloor(screen) : null, go ? amount : 0)
      if (go && !moving.current) {
        moving.current = true
        callbacks.current.onStart()
      } else if (!go && moving.current) {
        moving.current = false
        const at = handle.andaAt()
        if (at) callbacks.current.onStop(at)
      }
    },
    [scene, enabled]
  )
  useEffect(() => {
    if (!enabled) drive(null, 0)
  }, [enabled, drive])
  return drive
}
```

- **`LobbyStage.tsx`:**
  - `driveEnabled = sceneLive && quality !== "diam" && !popup && !paused && !introPlaying`.
    - `introPlaying`: state Task 10 yang menampilkan `IntroSkip`.
    - `quality`: `LobbyScene` sudah tahu kualitasnya (atribut `data-quality`). Bila `LobbyStage` belum menerimanya, tambahkan callback `onQualityChange` di `LobbyScene` (seperti `onLiveChange`).
    - Di kualitas `diam` (termasuk reduced-motion dan tanpa WebGL) tidak ada joystick dan WASD tidak bekerja (spec tambahan §3.8).
  - `const near = useRef(false)` (kartu muncul karena kedekatan) dan `const aborted = useRef(false)`.
  - `onStart`: bila `running.current` → `aborted.current = true` (motion sudah menyelesaikan janji `perform`); bila `near.current` → `setChosen(null)`, `near.current = false`; `setReadingHint(false)`; `driveHint.end()`.
  - `onStop(at)`: `moveAnda(at)`; `const id = nearestPlace(at)`; bila ada → `setChosen(id)`, `near.current = true`.
  - Di `activate`, setelah `await sceneRef.current.perform(id)` (di dalam `try` setelah `finally`): `if (aborted.current) { aborted.current = false; return }`. Saat `activate` mulai, `aborted.current = false`.
  - Ketuk benda / pilih kartu lewat ketukan → `near.current = false`.
  - `useDriveKeys({ enabled: driveEnabled && fine, onChange: (s) => drive(s, s ? 1 : 0) })`.
  - Joystick: `{driveEnabled && !fine && <Joystick onChange={drive} />}`.
  - Enter: listener `keydown` di `window` aktif bila `cardId && near.current && fine`; abaikan bila target kolom isian atau `button`/`a`; Enter → `activate(cardId, { keyboard: true })`.
  - Petunjuk WASD: `driveHint = useDriveHint({ fine, placeHintDone: !hint.shown && readPlaceHintSeen(), live: sceneLive, popup })`; tampilkan `<PlaceHint text="Tekan W A S D untuk berjalan" onDone={driveHint.end} />` bila `driveHint.shown && !hint.shown && !cardId`. Ubah `PlaceHint` supaya menerima `text` opsional (bawaan: teks lama menurut `fine`).
- **`styles.css`:**
  - `.lobby-joystick`: `position: absolute; left: 0.75rem; bottom: calc(var(--lobby-sheet-h, 0px) + 0.75rem); z-index: 12; width: 88px; height: 88px; border-radius: 9999px; background: color-mix(in oklab, var(--color-panel) 55%, transparent); border: 1px solid var(--border); touch-action: none;` dengan kenop `.lobby-joystick-knob` 40 px di tengah (`translate` mengikuti jari).
  - Di HP (`@media (pointer: coarse)`), `.lobby-card` mendapat `inset-inline-start: calc(0.75rem + 88px + 0.5rem)`.

- [ ] **Step 9: Jalankan tes, typecheck, lint**

Run: `npx vitest run src/components/lobby` lalu `npx tsc --noEmit` lalu `npx eslint src/components/lobby src/lib/local` lalu `npm run check`
Expected: PASS.

- [ ] **Step 10: Lihat geraknya di harness**

E2E dan Playwright biasa berakhir di kualitas `diam` (tanpa gerak), jadi gerak yang dikendalikan dilihat lewat harness stage. Tambahkan parameter harness `drive=<arah layar x>,<arah layar y>,<detik>` (mis. `drive=1,0,1.5`): setelah stage siap, panggil `stage.drive(screenToFloor(normalize([x, y])), 1)`, jalankan frame selama `<detik>`, lalu `stage.drive(null, 0)` dan ambil gambar.

```
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t11b-kanan.png mode=normal&mood=day&drive=1,0,1.5
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t11b-dinding.png mode=normal&mood=day&drive=1,1,4
node scripts/lobby-harness.mjs shot <scratchpad>/3h-t11b-hp.png mode=normal&mood=night&drive=0,-1,2&phone
```

Expected: Anda berpindah dari titik awal ke arah layar yang diminta; pada `drive=1,1,4` Anda berhenti di dinding atau meluncur di tepi perabot, tidak menembusnya; di HP kamera sudah bergeser sehingga Anda tetap di 70% tengah. Sertakan path absolut PNG dan uraian singkat di laporan.

- [ ] **Step 11: Commit**

```bash
git add -A src/components/lobby src/lib/local/keys.ts src/styles.css
git commit -m "feat(3h): kendalikan Anda dengan WASD dan joystick; kartu nama saat berhenti di dekat benda

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Gambar diam, kinerja, pembersihan

**Files:**
- Modify: `src/assets/lobby/still/*` (dibuat ulang)
- Modify: `src/components/lobby/LobbyStill.tsx` (posisi hotspot di atas gambar, bila dihitung manual)
- Modify: `src/components/lobby/scene/stage.ts` (batas lampu)
- Modify: `pwa/` atau `scripts/build-sw.mjs` (daftar precache, bila memuat `models/`)
- Modify: `src/components/lobby/scene/quality.ts` (hanya bila tes kinerja menuntut)

- [ ] **Step 1: Tes yang gagal: anggaran lampu**

Di `stage.test.ts` (buat bila belum ada, dengan pola mock WebGL dari `LobbyCanvas.test.tsx`), atau sebagai tes murni pada fungsi baru `activePointLights(quality, introPlaying): number` di `stage.ts`:

```ts
it("keeps to the point-light budget (spec 3H §5.3)", () => {
  expect(activePointLights("tinggi", false)).toBeLessThanOrEqual(4)
  expect(activePointLights("tinggi", true)).toBeLessThanOrEqual(4)
  expect(activePointLights("rendah", false)).toBeLessThanOrEqual(2)
  expect(activePointLights("diam", false)).toBe(0)
})
```

`activePointLights` adalah fungsi murni yang dipakai `setQuality` dan intro untuk menentukan lampu mana yang `visible`. Pindahkan keputusan itu ke dalamnya supaya tes ini menguji kode yang sama.

- [ ] **Step 2: Jalankan, pastikan gagal, lalu implementasi, lalu lulus**

Run: `npx vitest run src/components/lobby/scene`
Expected: FAIL sebelum implementasi, PASS sesudahnya.

- [ ] **Step 3: Gambar diam**

Run: `node scripts/lobby-harness.mjs still`
Expected: `src/assets/lobby/still/lobby-still*.{avif,webp}` dibuat ulang. Isinya potongan ruangan, malam, sinyal netral, dan peta bintang netral; setiap berkas ≤ 250 kB.

Hotspot di atas gambar diam memakai `project(anchorOf(id), startView, STILL_SIZE)`. Bila `LobbyStill.tsx` menyimpan posisi manual, ganti dengan hitungan itu, lalu perbarui `LobbyStill.test.ts`.

- [ ] **Step 4: Pembersihan**

Cari sisa yang tidak terpakai dan hapus:

```
grep -rn "tanaman\|lemari\|troli\b\|meja-admin\|perapian\|papan\|pintu\|PlantStage\|plantStage\|parcel\|showcase\|corkboard" src --include=*.ts --include=*.tsx
```

`troli` sebagai saringan Rak (`ShelfFilter`) tetap. `PlantStage`/`plantStage` di `reading-habit.ts` dibiarkan bila masih dipakai `HabitPanel`.

Cek `scripts/build-sw.mjs` dan `pwa/sw.template.js` untuk pola `models/`/`.glb`, lalu hapus. Cek `vite.config.ts`/`vitest.config.ts` `assetsInclude` `.glb`; hapus bila tidak dipakai lagi.

- [ ] **Step 5: Cek kinerja manual di harness**

Run: `node scripts/lobby-harness.mjs serve`, lalu buka di Chrome desktop dengan DevTools Performance selama 5 detik di mode normal malam.
Expected:
- frame ≤ 16,7 ms saat kamera digeser;
- saat diam dan hanya gerak suasana yang berjalan, ±30 frame/detik.

Catat angkanya di laporan task.

- [ ] **Step 6: Jalankan semuanya**

Run: `npx vitest run` lalu `npx tsc --noEmit` lalu `npx eslint` lalu `npx prettier --check "**/*.{ts,tsx,js,jsx}"`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore(3h): gambar diam baru, anggaran lampu, sisa ruang lama dibersihkan

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: E2E dan verifikasi akhir

**Files:**
- Modify: `e2e/lobby-3d.spec.ts`, `e2e/*` yang menyentuh lobi, toko, sorotan, kilas balik, dan kebiasaan (cari dengan `grep -rln "lobby\|/shop\|/highlights\|/recap\|/habits\|Toko\|Sorotan\|Kilas balik" e2e`)

- [ ] **Step 1: Perbarui dan tambah E2E**

Kasus (pakai pola login dan data yang ada di `e2e/`):
1. **Ruang baca 3D:** 4 tombol tempat ("Rak buku", "Kursi baca", "Meja tulis", "Peta bintang") ada di lapisan hotspot setelah animasi masuk. Sebelum tes, set `localStorage["glosa:intro-seen-v1"] = "1"`, kecuali di kasus 6.
2. **Kursi baca** → Buka → halaman baca buku terakhir.
3. **Meja tulis** → Buka → `/vocabulary`. Klik tab "Sorotan" → daftar sorotan. "Buka di buku" membuka pembaca di sorotan itu (pindahkan langkah ini dari E2E `/highlights` yang lama).
4. **Peta bintang** → Buka → `/habits`. Tab "Kilas balik" → `RecapPanel`.
5. **Rak buku** → Buka → `/shelf`. Dengan buku tanpa genre, "Atur" membuka dialog pemilahan.
6. **Animasi masuk:** tanpa penanda, tombol "Lewati" muncul; klik → tombol hilang dan tempat-tempat muncul. Muat ulang → tidak ada "Lewati".
7. **Pengalihan:** `/shop` → `/lobby`; `/highlights` → `/vocabulary?tab=sorotan`; `/recap?periode=2026-11` → `/habits?tab=kilas-balik&periode=2026-11`.
8. **Hapus** E2E toko (beli, pasang, pratinjau), lemari, tanaman, papan, dan pintu.
9. **Kontrol tokoh di kualitas diam:** E2E tidak bisa mencapai kualitas bergerak (lihat komentar di `e2e/lobby.spec.ts` sekitar "Without WebGL the scene is at \"diam\" quality"). Jadi cukup satu kasus: di kualitas diam tidak ada `.lobby-joystick` (proyek `[mobile]`), dan menahan `d` (desktop) tidak memunculkan kartu dan tidak mengubah `sessionStorage["glosa:lobby-anda"]`. Kontrol yang bergerak diuji di tes unit/komponen Task 11b, harness Task 11b Step 10, dan pengecekan manual pemilik.

- [ ] **Step 2: Jalankan E2E**

Run: `npx playwright test --workers=2` (di port 3100 bila 3000 dipakai).
Expected: PASS, termasuk proyek `[mobile]`. Kegagalan timeout yang hanya terjadi di `[mobile]` dijalankan ulang sekali sebelum diselidiki.

- [ ] **Step 3: Verifikasi akhir**

Run: `npx vitest run` lalu `npx tsc --noEmit` lalu `npx eslint` lalu `npm run build`
Expected: semua lulus, dan build menghasilkan `dist/` tanpa peringatan berkas `.glb` hilang.

- [ ] **Step 4: Commit**

```bash
git add -A e2e
git commit -m "test(3h): E2E ruang studi dengan 4 tempat, tab, pengalihan, animasi masuk, dan kontrol tokoh

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 5: Laporan untuk pemilik**

Ringkas apa yang selesai dan yang perlu dicek pemilik di HP (spec §8 "Manual di HP pemilik"). Lalu lanjut ke superpowers:finishing-a-development-branch.
