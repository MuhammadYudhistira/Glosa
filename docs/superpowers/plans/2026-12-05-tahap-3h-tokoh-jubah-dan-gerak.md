# Tahap 3H lanjutan: tokoh berjubah, gerak dan ekspresi — Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tokoh Anda tampil dengan jubah akademi warna Glosa, wajah lebih hidup, dan gerak serta ekspresi baru. Gerak baru: kedip, menoleh ke benda, ayunan syal dan jubah, gerakan sesekali, melambai, dan lompat gembira.

**Architecture:**
- Tampilan:
  - `people.ts` membangun kerangka, kulit, rambut, wajah, dan kaki, dan memegang `AndaLook`;
  - `outfit.ts` (baru) memasang pakaian;
  - `drapeRobe` menggerakkan tiga panel jubah mengikuti paha.
- Gerak, sebagai fungsi murni:
  - `gestures.ts`: pose tambahan per gerakan;
  - `gesture-schedule.ts`: kapan berkedip dan kapan gerakan sesekali diputar;
  - `sway.ts`: pegas syal dan jubah.
- `motion.ts` hanya memanggil modul-modul itu, di atas pose dasar.
- `stage.ts`:
  - meneruskan `react`;
  - menjalankan lompat setelah momen;
  - menjawab `tapsAnda` lewat `picker.ts`.

**Tech Stack:** TypeScript, React, three.js 0.160 (tanpa dependensi baru), vitest dari PowerShell, Playwright untuk harness dan E2E.

**Spec:** `docs/superpowers/specs/2026-12-05-tahap-3h-tokoh-jubah-dan-gerak-design.md` (commit b4d7da1). Branch `tahap-3h-tokoh-jubah`.

## Global Constraints

**Dependensi dan aset:**
- Tanpa model `.glb` dan tanpa dependensi npm baru. Semua lewat `kit.ts`.
- Tanpa tekstur baru. Detail kecil (wajah, kancing, garis, kacamata, bintang) memakai `cast: false`.

**Tampilan:**
- `DEFAULT_LOOK`:

  | Bagian | Warna |
  |---|---|
  | skin | `#e2a982` |
  | hair | `#4a2e1f` |
  | eyes | `#2a1a12` |
  | robe | `#1d2a4a` |
  | lining | `#d29a2e` |
  | vest | `#5b5a66` |
  | shirt | `#efe6d4` |
  | tie | `#1d2a4a` |
  | tieStripe | `#e0a93a` |
  | scarf | `#e0a93a` |
  | scarfStripe | `#1d2a4a` |
  | trousers | `#2e2f3a` |
  | shoes | `#2a1f1a` |
  | sole | `#6a5442` |
  | gold | `#d8b45a` |

  `glasses` bernilai `true`.
- Tinggi tokoh tetap 1,70 m (±0,06), dan kepala sekitar sepertujuh tinggi badan (spec tokoh dewasa §2.1).
- Tidak ada nama, lambang, atau warna khas Gryffindor. Lambang di dada adalah bintang Glosa.

**Gerak dan kualitas:**
- Kedip, menoleh, gerakan sesekali, dan `idleLook` hanya berjalan saat gerak suasana menyala: kualitas `tinggi`, mode `normal`, tidak di belakang popup (`motion.setAmbient`). Batas 30 fps saat hanya gerak suasana yang berjalan tetap berlaku.
- Ayunan, lambai, dan lompat berjalan di kualitas `tinggi` dan `rendah`. Di kualitas `diam`, tidak ada gerak apa pun.
- Prioritas, dari yang paling menang: kegiatan dan berjalan (termasuk dikendalikan), reaksi, gerakan sesekali, menoleh, `idleLook`.

**Cara kerja:**
- Vitest **hanya dari PowerShell**: `npx vitest run <path>`. Di Git Bash, semua berkas gagal dengan "no tests".
- E2E lokal memakai `--workers=2`. Bila port 3000 dipakai proyek lain, jalankan di 3100. Jangan matikan proses milik proyek lain, dan jangan tinggalkan server menyala.
- Teks berbahasa Inggris untuk kode dan komentar; dokumen untuk pemilik berbahasa Indonesia.
- Setiap commit diakhiri `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Jangan stage `.claude/`, `.superpowers/`, atau `scratch/`. Jangan push.

## Struktur berkas

| Berkas | Tanggung jawab |
|---|---|
| `src/components/lobby/scene/people.ts` | `AndaLook`, `DEFAULT_LOOK`, kerangka tokoh, kulit, rambut, wajah (mata, mata tersenyum, mulut), kaki, `applyPose`, `drapeRobe`, `buildPeople` |
| `src/components/lobby/scene/outfit.ts` (baru) | `buildOutfit`: jubah 3 panel, bagian atas jubah, rompi, kemeja, dasi, lengan, tudung, bintang, syal, kacamata |
| `src/components/lobby/scene/sway.ts` (baru) | pegas teredam dan sasaran ayunan syal dan jubah |
| `src/components/lobby/scene/gestures.ts` (baru) | `GestureId`, lama gerakan, `gesturePose`, `applyGesture` |
| `src/components/lobby/scene/gesture-schedule.ts` (baru) | RNG ber-seed, jadwal kedip dan gerakan sesekali |
| `src/components/lobby/scene/motion.ts` | memanggil semua modul di atas; API baru `react`, `busy` |
| `src/components/lobby/scene/picker.ts` | `andaFirst`: apakah ketukan kena tokoh Anda lebih dulu |
| `src/components/lobby/scene/stage.ts` | `react`, `tapsAnda`, lompat setelah momen, reaksi yang menunggu momen, `debugGesture` |
| `src/components/lobby/LobbyScene.tsx`, `LobbyStage.tsx` | ketuk tokoh memicu lambai; lambai sekali saat ruangan siap |
| `scripts/lobby-harness/main.ts`, `scripts/lobby-harness.mjs` | `?gesture=&u=`; perintah `gestures` dan `perf` |

**Penyimpangan kecil dari spec** (alasannya ditulis di task masing-masing):
- Lompat setelah momen diputuskan di `stage.ts` (Task 7), bukan di `LobbyStage`. Stage yang tahu kapan momen selesai.
- "Langkah ringan": `gait` sudah memantul 3 cm (`BOB`), jadi Task 4 hanya menambah anggukan kepala.
- "Menoleh ke benda" mengarah ke titik yang dihadap kegiatan tempat itu (`facingOf`). Itu titik yang sudah dipakai kegiatannya.
- Spec §3.1 menulis ujung syal "condong ke belakang 0,35 rad" saat berjalan. Di rencana ini, sasarannya `-0.35` (ke depan, menjauh dari dada), karena ujung syal tergantung di depan dada. Bila condong ke belakang, ujung syal menembus badan. Hasilnya sama dengan mockup yang disetujui: ujung syal terangkat dan berkibar.
- Kasus E2E "ketuk tokoh di kualitas diam" diganti tes komponen dan tes murni (Task 7). E2E tidak punya posisi layar tokoh yang stabil tanpa kait khusus tes.

---

### Task 1: Wajah, rambut, tangan, dan `AndaLook`

**Files:**
- Modify: `src/components/lobby/scene/people.ts`
- Test: `src/components/lobby/scene/people.test.ts`

**Interfaces:**
- Produces:
  - `export type AndaLook` dan `export const DEFAULT_LOOK: AndaLook`;
  - `buildPeople(kit: Kit, at: Point2, look: AndaLook = DEFAULT_LOOK): People`;
  - `Figure` bertambah tiga field:
    - `eyes: Array<THREE.Group>`: [kiri, kanan], `scale.y` untuk kedip;
    - `happyEyes: Array<THREE.Mesh>`: [kiri, kanan], tersembunyi;
    - `mouth: THREE.Mesh`: `scale` untuk senyum.

- [ ] **Step 1: Tulis tes yang gagal**

Tambahkan ke `people.test.ts`:

```ts
import { DEFAULT_LOOK, FIGURE_HEIGHT, buildPeople } from "./people"

describe("Anda's look and face (spec 3H lanjutan §2.1, §2.2)", () => {
  beforeAll(() => stubCanvas())
  const build = () => buildPeople(createKit(new THREE.Scene()), [4, 4])

  it("keeps the default look's colours", () => {
    expect(DEFAULT_LOOK).toEqual({
      skin: "#e2a982",
      hair: "#4a2e1f",
      eyes: "#2a1a12",
      robe: "#1d2a4a",
      lining: "#d29a2e",
      vest: "#5b5a66",
      shirt: "#efe6d4",
      tie: "#1d2a4a",
      tieStripe: "#e0a93a",
      scarf: "#e0a93a",
      scarfStripe: "#1d2a4a",
      trousers: "#2e2f3a",
      shoes: "#2a1f1a",
      sole: "#6a5442",
      gold: "#d8b45a",
      glasses: true,
    })
  })

  it("has two eyes that can shut, each with a white glint", () => {
    const { anda } = build()
    expect(anda.eyes).toHaveLength(2)
    for (const eye of anda.eyes) {
      const glint = eye.children.find(
        (o) =>
          o instanceof THREE.Mesh &&
          o.material instanceof THREE.MeshBasicMaterial
      )
      expect(glint).toBeDefined()
      expect(eye.scale.y).toBe(1)
    }
  })

  it("keeps the smiling eyes hidden, and has a mouth", () => {
    const { anda } = build()
    expect(anda.happyEyes).toHaveLength(2)
    for (const arc of anda.happyEyes) expect(arc.visible).toBe(false)
    expect(anda.mouth).toBeInstanceOf(THREE.Mesh)
  })

  it("casts no shadow from the face's small parts", () => {
    const { anda } = build()
    const small = [
      ...anda.eyes.flatMap((eye) => eye.children),
      ...anda.happyEyes,
      anda.mouth,
    ]
    for (const part of small) expect(part.castShadow).toBe(false)
  })

  it("takes another look's colours", () => {
    const people = buildPeople(createKit(new THREE.Scene()), [4, 4], {
      ...DEFAULT_LOOK,
      hair: "#aa0000",
    })
    let red = 0
    people.anda.head.traverse((o) => {
      if (
        o instanceof THREE.Mesh &&
        o.material instanceof THREE.MeshStandardMaterial &&
        o.material.color.getHexString() === "aa0000"
      ) {
        red++
      }
    })
    expect(red).toBeGreaterThan(3)
  })
})
```

Ubah batas di tes "is made of at most 40 meshes" menjadi `60`, dan judulnya menjadi `"is made of at most 60 meshes (ring and held things aside)"`.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run (PowerShell): `npx vitest run src/components/lobby/scene/people.test.ts`
Expected: FAIL, karena `DEFAULT_LOOK` tidak diekspor dan `eyes` undefined.

- [ ] **Step 3: Implementasi di `people.ts`**

1. Ganti konstanta `LOOK` dengan:

```ts
/** Anda's colours and options (spec 3H lanjutan §2.1): what a shop item will one day swap. */
export type AndaLook = {
  skin: string
  hair: string
  eyes: string
  robe: string
  lining: string
  vest: string
  shirt: string
  tie: string
  tieStripe: string
  scarf: string
  scarfStripe: string
  trousers: string
  shoes: string
  sole: string
  gold: string
  glasses: boolean
}

/** The academy robe in Glosa's colours: night blue, mustard lining and scarf. */
export const DEFAULT_LOOK: AndaLook = {
  skin: "#e2a982",
  hair: "#4a2e1f",
  eyes: "#2a1a12",
  robe: "#1d2a4a",
  lining: "#d29a2e",
  vest: "#5b5a66",
  shirt: "#efe6d4",
  tie: "#1d2a4a",
  tieStripe: "#e0a93a",
  scarf: "#e0a93a",
  scarfStripe: "#1d2a4a",
  trousers: "#2e2f3a",
  shoes: "#2a1f1a",
  sole: "#6a5442",
  gold: "#d8b45a",
  glasses: true,
}
```

2. Ubah `anda(kit)` menjadi `anda(kit, look: AndaLook)`, dan setiap `LOOK.x` menjadi `look.x`. Sampai Task 2, kardigan memakai `look.robe` dan kemeja memakai `look.shirt`.

3. `buildPeople(kit, at, look = DEFAULT_LOOK)` meneruskan `look` ke `anda`.

4. Di setiap kaki, setelah sepatu, tambahkan sol:

```ts
kit.block(0.106, 0.025, 0.26, look.sole, 0, -SHIN - 0.04, 0.045, {
  parent: knee,
  r: 0.01,
})
```

5. Di setiap tangan (blok kulit di `elbows`), tambahkan ibu jari. `side` diambil dari `[-1, 1].map((side) => ...)`, jadi indeks lengan perlu ikut dibawa ke pembuatan siku:

```ts
kit.mesh(
  capsule(0.012, 0.03).rotateZ(side * -0.5),
  look.skin,
  side * -0.03,
  -FOREARM - 0.03,
  0.012,
  { parent: elbow, cast: false }
)
```

6. Ganti blok mata dan alis dengan versi berikut. Mata menjadi grup, ditambah kilau, mata tersenyum, pipi, hidung, dan mulut:

```ts
const eyes: Array<THREE.Group> = []
const happyEyes: Array<THREE.Mesh> = []
for (const side of [-1, 1]) {
  const eye = new THREE.Group()
  eye.position.set(side * 0.04, 0.105, 0.124)
  head.add(eye)
  kit.mesh(egg(0.016, 0.019, 0.008), look.eyes, 0, 0, 0, {
    parent: eye,
    cast: false,
  })
  kit.mesh(
    new THREE.SphereGeometry(0.0055, 8, 6),
    new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    0.005,
    0.006,
    0.007,
    { parent: eye, cast: false }
  )
  eyes.push(eye)
  // Shut in a smile: shown only when happy (spec 3H lanjutan §3.2, §3.3).
  const arc = kit.mesh(
    new THREE.TorusGeometry(0.014, 0.004, 6, 12, Math.PI),
    look.eyes,
    side * 0.04,
    0.1,
    0.127,
    { parent: head, cast: false }
  )
  arc.visible = false
  happyEyes.push(arc)
  kit.mesh(
    egg(0.02, 0.011, 0.006),
    kit.mat("#e77f6f", { transparent: true, opacity: 0.55, roughness: 1 }),
    side * 0.062,
    0.082,
    0.112,
    { parent: head, cast: false }
  )
  const brow = kit.block(0.042, 0.009, 0.012, look.hair, side * 0.042, 0.135, 0.12, {
    parent: head,
    cast: false,
    r: 0.004,
  })
  brow.rotation.z = side * -0.12
}
kit.mesh(egg(0.012, 0.016, 0.012), "#d59472", 0, 0.088, 0.128, {
  parent: head,
  cast: false,
})
const mouth = kit.mesh(
  new THREE.TorusGeometry(0.014, 0.0035, 6, 12, Math.PI),
  "#8a4a3a",
  0,
  0.065,
  0.118,
  { parent: head, cast: false }
)
mouth.rotation.z = Math.PI
```

`MeshBasicMaterial` untuk kilau dibuat sendiri, bukan lewat `kit.mat`, jadi kit tidak membebaskannya. Daftarkan ke penampung yang dibebaskan bersama tokoh. Bila `kit` sudah punya cara membebaskan material buatan sendiri (lihat `kit.ts`, `owned`), pakai cara itu. Bila belum, buat satu `MeshBasicMaterial` per tokoh dan pakai bersama untuk kedua kilau.

7. Setelah poni, tambahkan tiga helai poni dan sejumput rambut mencuat. Puncak rambut harus tetap di 1,70 m ±0,06, jadi ukurannya kecil:

```ts
for (const [x, y, rz] of [
  [-0.05, 0.19, 0.5],
  [0.0, 0.2, 0.15],
  [0.05, 0.185, -0.35],
] as const) {
  const lock = kit.mesh(egg(0.03, 0.05, 0.03), look.hair, x, y, 0.1, {
    parent: head,
  })
  lock.rotation.set(0.5, 0, rz)
}
const tuft = kit.mesh(
  new THREE.ConeGeometry(0.016, 0.06, 8).translate(0, 0.03, 0),
  look.hair,
  0.01,
  0.23,
  0,
  { parent: head }
)
tuft.rotation.set(-0.3, 0, -0.5)
```

8. Kembalikan `eyes`, `happyEyes`, dan `mouth` di objek `Figure`, lalu tambahkan ketiganya ke `type Figure` beserta komentar dokumennya.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run (PowerShell): `npx vitest run src/components/lobby/scene`
Expected: PASS. Tes tinggi 1,70 m dan tes kepala sepertujuh tetap lulus.

- [ ] **Step 5: Commit**

```bash
git add src/components/lobby/scene/people.ts src/components/lobby/scene/people.test.ts
git commit -m "feat(3h): wajah Anda lebih hidup, rambut berjumput, AndaLook untuk warna

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Jubah akademi (`outfit.ts`) dan panel yang mengikuti paha

**Files:**
- Create: `src/components/lobby/scene/outfit.ts`, `src/components/lobby/scene/outfit.test.ts`
- Modify:
  - `src/components/lobby/scene/people.ts`: hapus kardigan, pasang pakaian, tambahkan `drapeRobe`;
  - `src/components/lobby/scene/people.test.ts`;
  - `src/components/lobby/scene/motion.ts`: `gait` memanggil `drapeRobe`.
- Regenerate: `src/assets/lobby/still/*`

**Interfaces:**
- Consumes: `AndaLook`, `Figure` dari Task 1.
- Produces, di `outfit.ts`:
  - `export const ROBE_TOP = 0.09`;
  - `export const ROBE_LENGTH = 0.62`;
  - `export type OutfitJoints = { torso: THREE.Group; chest: THREE.Group; head: THREE.Group; arms: Array<THREE.Group>; elbows: Array<THREE.Group> }`;
  - `export type Outfit = { robe: { left: THREE.Group; right: THREE.Group; back: THREE.Group }; scarfEnds: [THREE.Group, THREE.Group] }`;
  - `export function buildOutfit(kit: Kit, joints: OutfitJoints, look: AndaLook): Outfit`.
- Produces, di `people.ts`:
  - `Figure.hem` diganti `Figure.robe: Outfit["robe"]`, dan `Figure` bertambah `scarfEnds: Outfit["scarfEnds"]`;
  - `export function drapeRobe(figure: Figure): void`, dipanggil di akhir `applyPose` dan di akhir `gait`.

- [ ] **Step 1: Tulis tes yang gagal**

Buat `outfit.test.ts`:

```ts
import * as THREE from "three"
import { beforeAll, describe, expect, it } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { POSES } from "./activities"
import { createKit } from "./kit"
import { ROBE_LENGTH, ROBE_TOP } from "./outfit"
import { DEFAULT_LOOK, applyPose, buildPeople, drapeRobe } from "./people"

beforeAll(() => stubCanvas())
const build = (look = DEFAULT_LOOK) =>
  buildPeople(createKit(new THREE.Scene()), [4, 4], look)

const colourOf = (o: THREE.Object3D) =>
  o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial
    ? `#${o.material.color.getHexString()}`
    : null

describe("the academy robe (spec 3H lanjutan §2.3)", () => {
  it("hangs three panels from the waist, lined inside", () => {
    const { anda } = build()
    const { left, right, back } = anda.robe
    for (const panel of [left, right, back]) {
      expect(panel.position.y).toBeCloseTo(ROBE_TOP)
      const colours = panel.children.map(colourOf)
      expect(colours).toContain(DEFAULT_LOOK.robe)
      expect(colours).toContain(DEFAULT_LOOK.lining)
      const lining = panel.children.find(
        (o) => colourOf(o) === DEFAULT_LOOK.lining
      ) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
      expect(lining.material.side).toBe(THREE.BackSide)
    }
  })

  it("wears the scarf, the vest, the tie and the Glosa star", () => {
    const { anda } = build()
    const colours = new Set<string | null>()
    anda.root.traverse((o) => colours.add(colourOf(o)))
    for (const c of [
      DEFAULT_LOOK.scarf,
      DEFAULT_LOOK.scarfStripe,
      DEFAULT_LOOK.vest,
      DEFAULT_LOOK.tie,
      DEFAULT_LOOK.tieStripe,
      DEFAULT_LOOK.gold,
    ]) {
      expect(colours).toContain(c)
    }
    expect(anda.scarfEnds).toHaveLength(2)
  })

  it("wears the glasses only when the look says so", () => {
    const count = (look = DEFAULT_LOOK) => {
      let gold = 0
      build(look).anda.head.traverse((o) => {
        if (colourOf(o) === DEFAULT_LOOK.gold) gold++
      })
      return gold
    }
    expect(count()).toBeGreaterThan(0)
    expect(count({ ...DEFAULT_LOOK, glasses: false })).toBe(0)
  })

  it("casts no shadow from the small parts", () => {
    const { anda } = build()
    anda.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.computeBoundingSphere()
      const radius = o.geometry.boundingSphere?.radius ?? 1
      if (radius < 0.03) expect(o.castShadow).toBe(false)
    })
  })

  it("keeps the whole figure within 110 meshes", () => {
    const { anda, ring, held } = build()
    const skip = new Set<THREE.Object3D>([ring, ...Object.values(held)])
    let meshes = 0
    const count = (o: THREE.Object3D) => {
      if (skip.has(o)) return
      if (o instanceof THREE.Mesh) meshes++
      o.children.forEach(count)
    }
    count(anda.root)
    expect(meshes).toBeLessThanOrEqual(110)
  })
})

describe("the robe follows the legs (spec 3H lanjutan §2.4)", () => {
  it("hangs straight standing", () => {
    const { anda } = build()
    applyPose(anda, POSES["ambil-buku"])
    const { left, right, back } = anda.robe
    expect(left.rotation.x).toBeCloseTo(0)
    expect(right.rotation.x).toBeCloseTo(0)
    expect(back.rotation.x).toBeCloseTo(0.1) // leaning back 0.1: the back panel keeps plumb
  })

  it("swings the front panel with a thigh ahead, the back one with a thigh behind", () => {
    const { anda } = build()
    applyPose(anda, POSES["ambil-buku"])
    anda.torso.rotation.x = 0
    anda.legs[0].hip.rotation.x = -0.45 // left thigh ahead
    anda.legs[1].hip.rotation.x = 0.45 // right thigh behind
    drapeRobe(anda)
    expect(anda.robe.left.rotation.x).toBeCloseTo(-0.45)
    expect(anda.robe.right.rotation.x).toBeCloseTo(0)
    expect(anda.robe.back.rotation.x).toBeCloseTo(0.45)
  })

  it("lays the front over the lap to the knees and gathers the back, seated", () => {
    const { anda } = build()
    applyPose(anda, POSES["duduk-baca"])
    const pose = POSES["duduk-baca"]
    const thighs = Math.min(...pose.hips)
    for (const panel of [anda.robe.left, anda.robe.right]) {
      expect(panel.rotation.x).toBeCloseTo(-(thighs + pose.lean))
      expect(panel.position.y).toBeCloseTo(0)
      expect(panel.scale.y * ROBE_LENGTH).toBeLessThan(0.5)
    }
    expect(anda.robe.back.scale.y).toBeLessThan(0.5)
  })
})
```

Di `people.test.ts`, hapus tes "is made of at most 60 meshes" (diganti tes 110 di atas).

- [ ] **Step 2: Jalankan, pastikan gagal**

Run (PowerShell): `npx vitest run src/components/lobby/scene/outfit.test.ts`
Expected: FAIL, karena `./outfit` belum ada.

- [ ] **Step 3: Buat `outfit.ts`**

```ts
import * as THREE from "three"
import type { Kit } from "./kit"
import type { AndaLook } from "./people"

/** Where the robe's panels hang from, above the hips, and how long they are (to mid-calf). */
export const ROBE_TOP = 0.09
export const ROBE_LENGTH = 0.62
/** The front stays open this much either side of +Z (radians). */
const OPEN = 0.42
/** The back panel spans this arc about −Z; the front panels take the rest. */
const BACK_FROM = Math.PI * 0.62
const BACK_TO = Math.PI * 1.38

export type OutfitJoints = {
  torso: THREE.Group
  chest: THREE.Group
  head: THREE.Group
  /** [left, right] shoulders and elbows. */
  arms: Array<THREE.Group>
  elbows: Array<THREE.Group>
}

export type Outfit = {
  /** The robe below the waist, each panel pivoting at its top (spec 3H lanjutan §2.4). */
  robe: { left: THREE.Group; right: THREE.Group; back: THREE.Group }
  /** The scarf's ends, pivoting where they leave the neck: [left, right]. */
  scarfEnds: [THREE.Group, THREE.Group]
}

const capsule = (radius: number, length: number) =>
  new THREE.CapsuleGeometry(radius, length, 6, 14)
const egg = (x: number, y: number, z: number) =>
  new THREE.SphereGeometry(1, 22, 16).scale(x, y, z)

/** The robe's top: a lathe from the waist up, wider at the chest, round over the shoulders. */
function chestShape(): THREE.BufferGeometry {
  const profile = [
    [0.0, -0.06],
    [0.152, -0.06],
    [0.153, 0.04],
    [0.163, 0.18],
    [0.172, 0.3],
    [0.168, 0.36],
    [0.14, 0.415],
    [0.075, 0.45],
    [0.0, 0.455],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  return new THREE.LatheGeometry(profile, 20).scale(1, 1, 0.66)
}

/** A five-pointed star, flat, `r` to its tips. */
function star(r: number): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2
    const k = i % 2 ? r * 0.45 : r
    if (i === 0) shape.moveTo(Math.cos(a) * k, Math.sin(a) * k)
    else shape.lineTo(Math.cos(a) * k, Math.sin(a) * k)
  }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.004, bevelEnabled: false })
}

/**
 * Dresses Anda in the academy robe (spec 3H lanjutan §2.3): the robe in
 * three panels, its top, the vest, shirt and tie in its opening, wide lined
 * sleeves, the hood down the back, the Glosa star, the scarf and the glasses.
 */
export function buildOutfit(
  kit: Kit,
  joints: OutfitJoints,
  look: AndaLook
): Outfit {
  const { torso, chest, head, arms, elbows } = joints
  const lining = kit.mat(look.lining, { side: THREE.BackSide })

  // Three panels hung at the waist; theta runs from +Z (front) toward +X (Anda's right).
  const panel = (from: number, to: number) => {
    const pivot = new THREE.Group()
    pivot.position.y = ROBE_TOP
    torso.add(pivot)
    const geometry = new THREE.CylinderGeometry(
      0.15,
      0.24,
      ROBE_LENGTH,
      10,
      1,
      true,
      from,
      to - from
    ).scale(1, 1, 0.72)
    kit.mesh(geometry, look.robe, 0, -ROBE_LENGTH / 2, 0, {
      parent: pivot,
      receive: false,
    })
    kit.mesh(geometry, lining, 0, -ROBE_LENGTH / 2, 0, {
      parent: pivot,
      cast: false,
      receive: false,
    })
    return pivot
  }
  const robe = {
    right: panel(OPEN, BACK_FROM),
    back: panel(BACK_FROM, BACK_TO),
    left: panel(BACK_TO, Math.PI * 2 - OPEN),
  }

  // The top, and in its opening the vest, the shirt's V and the tie.
  kit.mesh(chestShape(), look.robe, 0, 0, 0, { parent: chest })
  kit.block(0.15, 0.4, 0.02, look.vest, 0, 0.0, 0.105, { parent: chest, r: 0.02 })
  kit.mesh(
    new THREE.ConeGeometry(0.07, 0.16, 3)
      .rotateX(Math.PI)
      .rotateY(Math.PI)
      .scale(1, 1, 0.3),
    look.shirt,
    0,
    0.35,
    0.118,
    { parent: chest }
  )
  kit.mesh(
    new THREE.TorusGeometry(0.058, 0.02, 8, 20).rotateX(Math.PI / 2 - 0.25),
    look.shirt,
    0,
    0.44,
    0.012,
    { parent: chest }
  )
  const tie = kit.block(0.03, 0.17, 0.01, look.tie, 0, 0.215, 0.125, {
    parent: chest,
    cast: false,
    r: 0.004,
  })
  for (let i = 0; i < 4; i++) {
    const stripe = kit.block(0.032, 0.008, 0.011, look.tieStripe, 0, 0.15 - i * 0.04, 0, {
      parent: tie,
      cast: false,
      r: 0.002,
    })
    stripe.rotation.z = 0.5
  }
  for (const side of [-1, 1]) {
    const edge = kit.block(0.025, 0.42, 0.012, look.lining, side * 0.085, -0.01, 0.108, {
      parent: chest,
      cast: false,
      r: 0.006,
    })
    edge.rotation.z = side * -0.08
  }
  kit.mesh(star(0.022), look.gold, -0.105, 0.29, 0.112, {
    parent: chest,
    cast: false,
  })
  // The hood, folded down the back, its lined rim.
  kit.mesh(egg(0.12, 0.08, 0.055), look.robe, 0, 0.4, -0.12, { parent: chest })
  kit.mesh(
    new THREE.TorusGeometry(0.105, 0.012, 6, 24, Math.PI).rotateX(-0.35),
    look.lining,
    0,
    0.4,
    -0.155,
    { parent: chest, cast: false }
  )

  // Sleeves: the upper arm in the robe, the forearm widening to the wrist, lined, the shirt's cuff inside.
  for (const arm of arms) {
    kit.mesh(capsule(0.05, 0.2), look.robe, 0, -0.15, 0, { parent: arm })
  }
  for (const elbow of elbows) {
    const sleeve = new THREE.CylinderGeometry(0.05, 0.085, 0.27, 16, 1, true)
    kit.mesh(sleeve, look.robe, 0, -0.14, 0, { parent: elbow })
    kit.mesh(sleeve, lining, 0, -0.14, 0, { parent: elbow, cast: false })
    kit.mesh(capsule(0.032, 0.16), look.shirt, 0, -0.14, 0, {
      parent: elbow,
      cast: false,
    })
  }

  // The scarf: round the neck, two striped ends with a fringe, each on its own pivot.
  kit.mesh(
    new THREE.TorusGeometry(0.07, 0.034, 10, 24)
      .rotateX(Math.PI / 2 - 0.15)
      .scale(1, 1, 0.9),
    look.scarf,
    0,
    0.44,
    0.008,
    { parent: chest }
  )
  const ends = (
    [
      [-0.04, 0.125, 0.06, 0.46],
      [0.045, 0.133, -0.1, 0.4],
    ] as const
  ).map(([x, z, turn, length]) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, 0.42, z)
    pivot.rotation.z = turn
    chest.add(pivot)
    const end = kit.block(0.075, length, 0.024, look.scarf, 0, -length, 0, {
      parent: pivot,
      r: 0.008,
    })
    for (let i = 0; i < 5; i++) {
      kit.block(0.077, 0.02, 0.026, look.scarfStripe, 0, length - 0.06 - i * 0.075, 0, {
        parent: end,
        cast: false,
        r: 0.004,
      })
    }
    for (let i = 0; i < 4; i++) {
      kit.mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.04, 5),
        look.scarfStripe,
        -0.027 + i * 0.018,
        -0.02,
        0,
        { parent: end, cast: false }
      )
    }
    return pivot
  })

  if (look.glasses) {
    for (const side of [-1, 1]) {
      kit.mesh(
        new THREE.TorusGeometry(0.027, 0.0045, 8, 24),
        look.gold,
        side * 0.042,
        0.105,
        0.133,
        { parent: head, cast: false }
      )
    }
    kit.mesh(
      new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6).rotateZ(Math.PI / 2),
      look.gold,
      0,
      0.11,
      0.135,
      { parent: head, cast: false }
    )
  }

  return { robe, scarfEnds: [ends[0], ends[1]] }
}
```

Catatan untuk implementer:
- `kit.block` berdiri di `y` (lihat dokumen `block`: "A rounded box standing on y"). Karena itu, ujung syal berdiri di `-length` supaya puncaknya di engsel, dan garis-garisnya diukur dari bawah (`length - 0.06 - i * 0.075`). Periksa sekali di harness bahwa garis jatuh di bagian atas ujung syal dan rumbai di bawahnya. Bila `block` ternyata berpusat di `y`, sesuaikan dan tulis di laporan.
- Rompi dan tepi lapisan juga memakai `y` sebagai dasar.

- [ ] **Step 4: Ubah `people.ts`**

1. Hapus kode kardigan:
   - `chestShape`, `skirtHalf`, `SKIRT_TOP`, `SKIRT`, `SKIRT_GATHER`;
   - material `cloth`, rok dua bagian, `hem`;
   - mesh `chestShape` di dada, segitiga kemeja, kerah, kapsul lengan atas, dan kapsul lengan bawah.

   Leher (silinder kulit), tangan, ibu jari, kaki, sepatu, sol, blok pinggul, kepala, rambut, dan wajah tetap ada.
2. Setelah semua sendi dibuat, panggil `const outfit = buildOutfit(kit, { torso, chest, head, arms, elbows }, look)`.
3. Di `type Figure`, ganti `hem` dengan `robe: Outfit["robe"]` (komentar: "The robe below the waist, in three panels that follow the thighs (spec 3H lanjutan §2.4)"), lalu tambahkan `scarfEnds: Outfit["scarfEnds"]`. Kembalikan `robe: outfit.robe, scarfEnds: outfit.scarfEnds`.
4. Tambahkan `drapeRobe`, lalu ganti blok hem di akhir `applyPose` dengan `drapeRobe(figure)`. Pernyataan `figure.hand.rotation.x = …` tetap.

```ts
/** From here (thighs ahead, radians) Anda counts as seated: the "menulis" hips. */
const SEATED_THIGHS = 1.3
/** Seated, the front panels reach the knees: this share of their length. */
const LAP = (THIGH + 0.04) / ROBE_LENGTH
/** Seated, this much of the back panel gathers up on the seat. */
const ROBE_GATHER = 0.7

/**
 * Hangs the robe's panels from the legs as they are now (spec 3H lanjutan
 * §2.4): a front panel swings ahead with its thigh, the back one back with
 * the thigh furthest behind; seated, the front lies over the lap to the
 * knees and the back gathers on the seat. The angles are in the torso's
 * frame, so the lean is taken off.
 */
export function drapeRobe(figure: Figure) {
  const ahead = figure.legs.map(({ hip }) => Math.max(0, -hip.rotation.x))
  const behind = Math.max(0, ...figure.legs.map(({ hip }) => hip.rotation.x))
  const lean = figure.torso.rotation.x
  const seated = Math.min(1, Math.min(...ahead) / SEATED_THIGHS)
  ;[figure.robe.left, figure.robe.right].forEach((panel, i) => {
    panel.rotation.x = -Math.max(0, ahead[i] + lean)
    panel.position.y = ROBE_TOP * (1 - seated)
    panel.scale.y = 1 - (1 - LAP) * seated
  })
  figure.robe.back.rotation.x = Math.max(0, behind - lean)
  figure.robe.back.scale.y = 1 - ROBE_GATHER * seated
}
```

Impor `ROBE_LENGTH`, `ROBE_TOP`, `type Outfit`, dan `buildOutfit` dari `./outfit`. `outfit.ts` hanya mengimpor **tipe** `AndaLook` dari `people.ts`, jadi tidak ada impor melingkar saat runtime.

Tes "hangs straight standing" mengharapkan panel belakang tetap tegak lurus saat badan condong ke belakang 0,1 rad (`ambil-buku`). Dengan `behind = 0` dan `lean = -0.1`, nilai `max(0, 0 + 0.1) = 0.1` memenuhi harapan itu.

5. Di `motion.ts`, akhir fungsi `gait`: panggil `drapeRobe(figure)` setelah `stride(...)`. Impor `drapeRobe` dari `./people`.

- [ ] **Step 5: Jalankan, pastikan lulus**

Run (PowerShell): `npx vitest run src/components/lobby/scene`
Expected: PASS.

Bila ada tes lama yang menyebut `hem`, ubah supaya memakai `robe`, lalu catat di laporan. Hasil grep saat rencana ini ditulis: tidak ada tes yang memakai `hem`.

- [ ] **Step 6: Cek mata di harness**

Run:
- `node scripts/lobby-harness.mjs acts scratch/3h-jubah/acts`
- `node scripts/lobby-harness.mjs moods scratch/3h-jubah/moods`
- `node scripts/lobby-harness.mjs shot scratch/3h-jubah/walk.png "mode=normal&drive=1,0,1.5&focus=4.6,0.9,6.2"`

Periksa:
- jubah tidak ditembus kaki saat berjalan;
- saat duduk (`meja-baca`, `katalog`), panel depan rebah sampai lutut;
- lengan lebar tidak menutupi buku atau pena;
- ujung syal jatuh di depan dada;
- tokoh terbaca di suasana malam.

Lampirkan daftar berkas PNG di laporan.

- [ ] **Step 7: Gambar diam dan semua tes**

Run:
- `node scripts/lobby-harness.mjs still` (avif dan webp ≤ 250 kB);
- lalu, dari PowerShell, `npx vitest run`, `npx tsc --noEmit`, `npx eslint src scripts e2e`, `npx prettier --check "src/**/*.{ts,tsx}" "scripts/**/*.ts"`.

Expected: semua lulus.

- [ ] **Step 8: Commit**

```bash
git add src/components/lobby/scene src/assets/lobby/still
git commit -m "feat(3h): Anda berjubah akademi warna Glosa: jubah 3 panel, syal, dasi, bintang, kacamata

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Titik cek visual pemilik (STOP)

Controller, bukan implementer, yang mengerjakan task ini.

- [ ] **Step 1:** Kirim ke pemilik gambar dari Task 2 Step 6, ditambah gambar diam yang baru (`src/assets/lobby/still/lobby-still-1280.webp`).
- [ ] **Step 2:** Tanyakan secara khusus: apakah biru malam terlalu gelap di suasana malam, dan apakah panjang jubah, syal, dan kacamata sudah pas.
- [ ] **Step 3:** Bila pemilik minta perubahan warna atau ukuran, ubah `DEFAULT_LOOK` atau angka di `outfit.ts`, buat ulang gambar, lalu commit `fix(3h): …`. **Jangan lanjut ke Task 4 sebelum pemilik menyetujui.**

---

### Task 4: Ayunan syal dan jubah, anggukan langkah (`sway.ts`)

**Files:**
- Create: `src/components/lobby/scene/sway.ts`, `src/components/lobby/scene/sway.test.ts`
- Modify: `src/components/lobby/scene/motion.ts`, `src/components/lobby/scene/motion.test.ts`

**Interfaces:**
- Consumes: `Figure.scarfEnds`, `Figure.robe`, `drapeRobe` dari Task 2.
- Produces:
  - `sway.ts`: `type Spring = { x: number; v: number }`, `REST: Spring`, `springStep(s, target, dt): Spring`, `atRest(s, target?): boolean`, `scarfTarget(phase: number | null, i: number): number`, `robeTarget(phase: number | null): number`;
  - `Motion.busy(): boolean`: benar selama pegas belum tenang (Task 6 menambah reaksi);
  - `gait` mengangguk: `figure.head.rotation.x = phase === null ? 0 : NOD * Math.cos(2 * phase)`, dengan `NOD = 0.06`, dan mengatur `figure.torso.rotation.x = 0` serta `figure.head.rotation.z = 0`.

- [ ] **Step 1: Tulis tes yang gagal**

`sway.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import {
  REST,
  atRest,
  robeTarget,
  scarfTarget,
  springStep,
} from "./sway"

const run = (target: number, seconds: number, dt = 1 / 60) => {
  let s = REST
  let peak = 0
  for (let t = 0; t < seconds; t += dt) {
    s = springStep(s, target, dt)
    peak = Math.max(peak, Math.abs(s.x))
  }
  return { s, peak }
}

describe("the scarf's and the robe's spring (spec 3H lanjutan §3.1)", () => {
  it("settles on its target", () => {
    const { s } = run(-0.35, 3)
    expect(s.x).toBeCloseTo(-0.35, 2)
    expect(atRest(s, -0.35)).toBe(true)
  })
  it("overshoots a little, not much", () => {
    const { peak } = run(-0.35, 3)
    expect(peak).toBeGreaterThan(0.35)
    expect(peak).toBeLessThan(0.35 * 1.4)
  })
  it("stays stable with a long frame", () => {
    let s = REST
    for (let i = 0; i < 20; i++) s = springStep(s, 0.3, 0.5)
    expect(Number.isFinite(s.x)).toBe(true)
    expect(Math.abs(s.x)).toBeLessThan(1)
  })
  it("is at rest when still at its target", () => {
    expect(atRest(REST)).toBe(true)
    expect(atRest({ x: 0.01, v: 0 })).toBe(false)
  })
  it("lifts the scarf off the chest and trails the robe while walking; nothing standing", () => {
    expect(scarfTarget(null, 0)).toBe(0)
    expect(robeTarget(null)).toBe(0)
    for (let p = 0; p < 7; p += 0.5) {
      expect(scarfTarget(p, 0)).toBeLessThan(-0.1)
      expect(robeTarget(p)).toBeGreaterThan(0)
      expect(robeTarget(p)).toBeLessThan(0.2)
    }
  })
})
```

Di `motion.test.ts`, tambahkan tes berikut. Ikuti cara pembuatan `people` dan `motion` yang sudah ada di berkas itu (`buildPeople(createKit(new THREE.Scene()), [x, z])`, `createMotion(people)`, dan `stubCanvas` bila berkas itu memakainya).

```ts
describe("the scarf and the robe swing (spec 3H lanjutan §3.1)", () => {
  it("trail while walking, then settle once Anda stops", () => {
    const people = buildPeople(createKit(new THREE.Scene()), [4.6, 6.2])
    const motion = createMotion(people)
    motion.drive([1, 0], 1)
    let t = 0
    for (let i = 0; i < 60; i++) motion.update((t += 1 / 60), 1 / 60)
    expect(people.anda.scarfEnds[0].rotation.x).toBeLessThan(-0.1)
    expect(motion.busy()).toBe(true)
    motion.drive(null, 0)
    for (let i = 0; i < 240; i++) motion.update((t += 1 / 60), 1 / 60)
    expect(people.anda.scarfEnds[0].rotation.x).toBeCloseTo(0, 2)
    expect(motion.busy()).toBe(false)
  })
  it("nods the head with the step", () => {
    const people = buildPeople(createKit(new THREE.Scene()), [4.6, 6.2])
    gait(people.anda, 0)
    expect(people.anda.head.rotation.x).toBeCloseTo(0.06)
    gait(people.anda, null)
    expect(people.anda.head.rotation.x).toBe(0)
  })
})
```

`[1, 0]` adalah arah lantai +X dari `ANDA_START`. Bila ada penghalang dalam satu detik, pakai arah yang bebas dan tulis di laporan.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run (PowerShell): `npx vitest run src/components/lobby/scene/sway.test.ts src/components/lobby/scene/motion.test.ts`
Expected: FAIL, karena `./sway` belum ada dan `motion.busy` bukan fungsi.

- [ ] **Step 3: Buat `sway.ts`**

```ts
/** A damped spring for the scarf's ends and the robe's panels (spec 3H lanjutan §3.1). */
export type Spring = { x: number; v: number }

export const REST: Spring = { x: 0, v: 0 }
const STIFFNESS = 60
const DAMPING = 8
/** A long frame is cut to this, so the spring stays stable. */
const MAX_DT = 0.05
const EPS = 1e-3

/** The spring moved on by dt (semi-implicit Euler, dt capped). */
export function springStep(s: Spring, target: number, dt: number): Spring {
  const h = Math.min(MAX_DT, Math.max(0, dt))
  const v = s.v + ((target - s.x) * STIFFNESS - s.v * DAMPING) * h
  return { x: s.x + v * h, v }
}

export function atRest(s: Spring, target = 0): boolean {
  return Math.abs(s.x - target) < EPS && Math.abs(s.v) < EPS
}

/**
 * Where a scarf end swings to while walking at `phase` (null: standing): it
 * lifts off the chest (negative swings forward) and flutters with the step.
 */
export function scarfTarget(phase: number | null, i: number): number {
  return phase === null ? 0 : -0.35 + 0.18 * Math.sin(2 * phase - 0.8 + i)
}

/** Where the robe's panels trail while walking (positive: behind), a third of the scarf's. */
export function robeTarget(phase: number | null): number {
  return phase === null ? 0 : 0.12 + 0.06 * Math.sin(2 * phase - 0.8)
}
```

- [ ] **Step 4: Sambungkan di `motion.ts`**

1. Di `gait`:
   - setelah `figure.chest.rotation.z = -sway`, tambahkan `figure.torso.rotation.x = 0`, `figure.head.rotation.z = 0`, dan `figure.head.rotation.x = phase === null ? 0 : NOD * Math.cos(2 * phase)`;
   - deklarasikan `const NOD = 0.06` di samping `BOB`, dengan komentar "The head nods with each step (spec 3H lanjutan §3.1)".

   `gait` dipanggil saat Anda berdiri dengan `STAND`, yang `head` dan `lean`-nya 0, jadi menimpa keduanya aman.
2. Di `createMotion`:
   - tambahkan `let stepPhase: number | null = null`;
   - di `walk`, saat `gait(figure, t * CADENCE)`, isi `stepPhase = t * CADENCE`;
   - di `driveStep`, isi `stepPhase = moved ? t * CADENCE : null`;
   - di awal `update`, set `stepPhase = null`, sebelum `walk`, `play`, dan `driveStep`.
3. Tambahkan pegas, dan di akhir `update` (setelah `idle(...)`):

```ts
let scarf: [Spring, Spring] = [REST, REST]
let robe: Spring = REST

/** The scarf's ends and the robe trail the walk and settle after it (spec 3H lanjutan §3.1). */
function swing(dt: number) {
  scarf = [
    springStep(scarf[0], scarfTarget(stepPhase, 0), dt),
    springStep(scarf[1], scarfTarget(stepPhase, 1), dt),
  ]
  robe = springStep(robe, robeTarget(stepPhase), dt)
  drapeRobe(figure)
  figure.scarfEnds[0].rotation.x = scarf[0].x
  figure.scarfEnds[1].rotation.x = scarf[1].x
  for (const panel of [figure.robe.left, figure.robe.right, figure.robe.back]) {
    panel.rotation.x += robe.x
  }
}
const swinging = () =>
  !atRest(scarf[0]) || !atRest(scarf[1]) || !atRest(robe)
```

   Panggil `swing(dt)` di akhir `update`. Di objek kembalian, tambahkan `busy: () => swinging()` dan tipe `busy: () => boolean` di `Motion`, dengan komentar "Something of Anda still moves on its own: the scarf and the robe settling (and, from Task 6, a reaction). The stage keeps drawing."
4. Di `stage.ts`, pada `lastActivity`, ubah `acting: motion.acting()` menjadi `acting: motion.acting() || motion.busy()`.

- [ ] **Step 5: Jalankan, pastikan lulus**

Run (PowerShell): `npx vitest run src/components/lobby/scene`
Expected: PASS, termasuk `frame-loop.test.ts`.

- [ ] **Step 6: Commit**

```bash
git add src/components/lobby/scene/sway.ts src/components/lobby/scene/sway.test.ts src/components/lobby/scene/motion.ts src/components/lobby/scene/motion.test.ts src/components/lobby/scene/stage.ts
git commit -m "feat(3h): syal dan jubah berayun saat berjalan, kepala mengangguk tiap langkah

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Gerakan dan penjadwal (fungsi murni)

**Files:**
- Create:
  - `src/components/lobby/scene/gestures.ts`, `gestures.test.ts`;
  - `src/components/lobby/scene/gesture-schedule.ts`, `gesture-schedule.test.ts`.

**Interfaces:**
- Consumes: `Figure` (`arms`, `elbows`, `legs`, `torso`, `chest`, `head`, `body`, `eyes`, `happyEyes`, `mouth`, `scarfEnds`) dan konvensi tanda `applyPose`.
- Produces, di `gestures.ts`:
  - `type GestureId = "kacamata" | "syal" | "regang" | "sekeliling" | "lambai" | "lompat"`;
  - `type Fidget = "kacamata" | "syal" | "regang" | "sekeliling"`;
  - `type Reaction = "lambai" | "lompat"`;
  - `FIDGETS`, `GESTURE_SECONDS`, `type GestureDelta`, `ZERO`;
  - `gesturePose(id, u): GestureDelta`;
  - `applyGesture(figure, delta, weight): void`;
  - `holdReaction(waiting: Reaction | null, id: Reaction): Reaction`: reaksi yang ditahan selama momen (lompat menang);
  - `reactionAfterMoment(changes: ReadonlyArray<string>, waiting: Reaction | null): Reaction | null`: lompat bila ada `"star"` atau `"gallery"`, selain itu yang ditahan.
- Produces, di `gesture-schedule.ts`:
  - `type Rng = () => number`, `seeded(seed: number): Rng`;
  - `BLINK_MIN = 3`, `BLINK_MAX = 6`, `BLINK_SECONDS = 0.14`, `FIDGET_MIN = 10`, `FIDGET_MAX = 20`, `LONG_IDLE = 60`;
  - `createSchedule(rng?: Rng): Schedule`, dengan `Schedule = { blink(t: number): boolean; fidget(t: number, idle: boolean): Fidget | null }`.

- [ ] **Step 1: Tulis tes yang gagal**

`gestures.test.ts`:

```ts
import * as THREE from "three"
import { beforeAll, describe, expect, it } from "vitest"
import { stubCanvas } from "@/test/canvas"
import { STAND } from "./activities"
import {
  FIDGETS,
  GESTURE_SECONDS,
  type GestureDelta,
  type GestureId,
  ZERO,
  applyGesture,
  gesturePose,
  holdReaction,
  reactionAfterMoment,
} from "./gestures"
import { createKit } from "./kit"
import { applyPose, buildPeople } from "./people"

const IDS: Array<GestureId> = [...FIDGETS, "lambai", "lompat"]
const numbers = (d: GestureDelta) =>
  Object.entries(d).flatMap(([, v]) =>
    typeof v === "number" ? [v] : Array.isArray(v) ? v : []
  )

describe("the gestures (spec 3H lanjutan §3.2, §3.3)", () => {
  it.each(IDS)("%s starts and ends at rest", (id) => {
    for (const u of [0, 1]) {
      const d = gesturePose(id, u)
      for (const n of numbers(d)) expect(n).toBeCloseTo(0, 5)
      expect(d.happy).toBe(false)
    }
  })
  it.each(IDS)("%s keeps the joints within reach", (id) => {
    for (let u = 0; u <= 1; u += 0.05) {
      for (const n of numbers(gesturePose(id, u))) {
        expect(Math.abs(n)).toBeLessThanOrEqual(3)
      }
    }
  })
  it("has the spec's lengths", () => {
    expect(GESTURE_SECONDS).toEqual({
      kacamata: 1.6,
      syal: 1.5,
      regang: 2.2,
      sekeliling: 2.6,
      lambai: 1.8,
      lompat: 1.3,
    })
  })
  it("smiles with the eyes only at the stretch's top and through the hop", () => {
    expect(gesturePose("regang", 0.1).happy).toBe(false)
    expect(gesturePose("regang", 0.5).happy).toBe(true)
    expect(gesturePose("lompat", 0.5).happy).toBe(true)
    expect(gesturePose("lambai", 0.5).happy).toBe(false)
    expect(gesturePose("lambai", 0.5).smile).toBeGreaterThan(0.3)
  })
  it("raises the right arm out to wave, both arms up to hop", () => {
    expect(gesturePose("lambai", 0.5).armsOut[1]).toBeGreaterThan(2)
    expect(gesturePose("lambai", 0.5).armsOut[0]).toBe(0)
    const hop = gesturePose("lompat", 0.45)
    expect(hop.armsOut[0]).toBeGreaterThan(2)
    expect(hop.lift).toBeGreaterThan(0.1)
  })
  it("hops after a new star or a finished book, else plays what waited", () => {
    expect(reactionAfterMoment(["star"], null)).toBe("lompat")
    expect(reactionAfterMoment(["gallery", "shelf"], "lambai")).toBe("lompat")
    expect(reactionAfterMoment(["shelf"], "lambai")).toBe("lambai")
    expect(reactionAfterMoment(["shelf"], null)).toBeNull()
  })
  it("holds a hop over a wave while a moment plays", () => {
    expect(holdReaction(null, "lambai")).toBe("lambai")
    expect(holdReaction("lompat", "lambai")).toBe("lompat")
    expect(holdReaction("lambai", "lompat")).toBe("lompat")
  })
  it("ZERO adds nothing", () => {
    for (const n of numbers(ZERO)) expect(n).toBe(0)
  })
})

describe("applyGesture", () => {
  beforeAll(() => stubCanvas())
  it("adds to the pose, and weight 0 leaves it as it was", () => {
    const { anda } = buildPeople(createKit(new THREE.Scene()), [4, 4])
    applyPose(anda, STAND)
    const before = anda.arms[1].rotation.z
    applyGesture(anda, gesturePose("lambai", 0.5), 0)
    expect(anda.arms[1].rotation.z).toBeCloseTo(before)
    applyGesture(anda, gesturePose("lambai", 0.5), 1)
    expect(anda.arms[1].rotation.z).toBeGreaterThan(before + 2)
    expect(anda.mouth.scale.x).toBeGreaterThan(1.3)
  })
  it("shows the smiling eyes instead of the open ones when happy", () => {
    const { anda } = buildPeople(createKit(new THREE.Scene()), [4, 4])
    applyPose(anda, STAND)
    applyGesture(anda, gesturePose("lompat", 0.5), 1)
    for (const eye of anda.eyes) expect(eye.visible).toBe(false)
    for (const arc of anda.happyEyes) expect(arc.visible).toBe(true)
    applyGesture(anda, ZERO, 1)
    for (const eye of anda.eyes) expect(eye.visible).toBe(true)
    for (const arc of anda.happyEyes) expect(arc.visible).toBe(false)
  })
})
```

`gesture-schedule.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import {
  BLINK_MAX,
  BLINK_MIN,
  BLINK_SECONDS,
  FIDGET_MAX,
  FIDGET_MIN,
  createSchedule,
  seeded,
} from "./gesture-schedule"

const DT = 1 / 30

describe("blinking (spec 3H lanjutan §3.1)", () => {
  it("blinks every 3 to 6 s, for 0.14 s", () => {
    const s = createSchedule(seeded(1))
    const starts: Array<number> = []
    let shut = false
    let shutFrames = 0
    for (let t = 0; t < 120; t += DT) {
      const now = s.blink(t)
      if (now && !shut) starts.push(t)
      if (now) shutFrames++
      shut = now
    }
    const gaps = starts.slice(1).map((t, i) => t - starts[i])
    expect(gaps.length).toBeGreaterThan(15)
    for (const gap of gaps) {
      expect(gap).toBeGreaterThanOrEqual(BLINK_MIN - DT)
      expect(gap).toBeLessThanOrEqual(BLINK_MAX + BLINK_SECONDS + 2 * DT)
    }
    expect(shutFrames / starts.length).toBeCloseTo(BLINK_SECONDS / DT, 0)
  })
  it("does not blink for a missed stretch of time", () => {
    const s = createSchedule(seeded(2))
    s.blink(0)
    expect(s.blink(1000)).toBe(false)
  })
})

describe("fidgets (spec 3H lanjutan §3.2, §3.4)", () => {
  const firsts = (seed: number) => {
    const s = createSchedule(seeded(seed))
    for (let t = 0; t < 30; t += DT) if (s.fidget(t, true)) return t
    return null
  }
  it("starts the first one 10 to 20 s into standing idle", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const t = firsts(seed)
      expect(t).not.toBeNull()
      expect(t!).toBeGreaterThanOrEqual(FIDGET_MIN - DT)
      expect(t!).toBeLessThanOrEqual(FIDGET_MAX + DT)
    }
  })
  it("never repeats one right after itself", () => {
    const s = createSchedule(seeded(3))
    const picked: Array<string> = []
    for (let t = 0; t < 1200; t += DT) {
      const f = s.fidget(t, true)
      if (f) picked.push(f)
    }
    expect(picked.length).toBeGreaterThan(30)
    for (let i = 1; i < picked.length; i++) expect(picked[i]).not.toBe(picked[i - 1])
  })
  it("stretches twice as often after a minute idle", () => {
    const share = (from: number) => {
      let stretch = 0
      let all = 0
      for (let seed = 1; seed <= 200; seed++) {
        const s = createSchedule(seeded(seed))
        for (let t = 0; t < from + 120; t += 0.1) {
          const f = s.fidget(t, true)
          if (f && t >= from) {
            all++
            if (f === "regang") stretch++
          }
        }
      }
      return stretch / all
    }
    expect(share(60)).toBeGreaterThan(share(0) * 1.4)
  })
  it("starts over once Anda moves", () => {
    const s = createSchedule(seeded(4))
    for (let t = 0; t < 9; t += DT) s.fidget(t, true)
    s.fidget(9, false)
    for (let t = 9; t < 9 + FIDGET_MIN - 0.5; t += DT) {
      expect(s.fidget(t, true)).toBeNull()
    }
  })
})
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run (PowerShell): `npx vitest run src/components/lobby/scene/gestures.test.ts src/components/lobby/scene/gesture-schedule.test.ts`
Expected: FAIL, karena modulnya belum ada.

- [ ] **Step 3: Buat `gestures.ts`**

```ts
import type { Figure } from "./people"

export type GestureId =
  | "kacamata"
  | "syal"
  | "regang"
  | "sekeliling"
  | "lambai"
  | "lompat"
export type Fidget = "kacamata" | "syal" | "regang" | "sekeliling"
export type Reaction = "lambai" | "lompat"

export const FIDGETS: ReadonlyArray<Fidget> = [
  "kacamata",
  "syal",
  "regang",
  "sekeliling",
]

/** Seconds (spec 3H lanjutan §3.2, §3.3). */
export const GESTURE_SECONDS: Record<GestureId, number> = {
  kacamata: 1.6,
  syal: 1.5,
  regang: 2.2,
  sekeliling: 2.6,
  lambai: 1.8,
  lompat: 1.3,
}

/**
 * What a gesture adds to the pose, [left, right] for pairs, in applyPose's
 * signs (positive: arms and thighs ahead, elbows and knees folded, the torso
 * and the head tipped forward). `armsOut`: raised out to the side (negative:
 * in across the body). `forearmsOut`: the forearm turned out at the elbow.
 */
export type GestureDelta = {
  arms: [number, number]
  armsOut: [number, number]
  elbows: [number, number]
  forearmsOut: [number, number]
  hips: [number, number]
  knees: [number, number]
  lean: number
  headPitch: number
  headYaw: number
  headRoll: number
  /** Metres: the body up (negative: a crouch); the chest up. */
  lift: number
  chestLift: number
  /** The left scarf end pulled (its pivot's x, radians). */
  scarfTug: number
  /** How much wider the mouth is (0: as it is). */
  smile: number
  /** The eyes shut in a smile. */
  happy: boolean
}

export const ZERO: GestureDelta = {
  arms: [0, 0],
  armsOut: [0, 0],
  elbows: [0, 0],
  forearmsOut: [0, 0],
  hips: [0, 0],
  knees: [0, 0],
  lean: 0,
  headPitch: 0,
  headYaw: 0,
  headRoll: 0,
  lift: 0,
  chestLift: 0,
  scarfTug: 0,
  smile: 0,
  happy: false,
}

const clamp01 = (u: number) => Math.min(1, Math.max(0, u))
/** 0 → 1 → 0 over u. */
const arc = (u: number) => Math.sin(Math.PI * clamp01(u))
const smooth = (u: number) => {
  const k = clamp01(u)
  return k * k * (3 - 2 * k)
}
/** Up over the first `edge`, held, down over the last `edge`. */
const hold = (u: number, edge: number) =>
  Math.min(smooth(u / edge), smooth((1 - u) / edge))

/** The gesture's addition to the pose at u (0..1 of its length); ZERO outside. */
export function gesturePose(id: GestureId, u: number): GestureDelta {
  if (!(u > 0 && u < 1)) return ZERO
  switch (id) {
    case "kacamata": {
      const k = hold(u, 0.3)
      return {
        ...ZERO,
        arms: [0, 1.75 * k],
        armsOut: [0, -0.45 * k],
        elbows: [0, 1.95 * k],
        headPitch: 0.08 * k,
      }
    }
    case "syal": {
      const k = hold(u, 0.3)
      return {
        ...ZERO,
        arms: [0.45 * k, 0],
        armsOut: [-0.55 * k, 0],
        elbows: [(1.25 + 0.15 * Math.sin(u * 4 * Math.PI)) * k, 0],
        headPitch: 0.15 * k,
        scarfTug: -0.15 * arc(u * 2),
      }
    }
    case "regang": {
      const k = hold(u, 0.35)
      return {
        ...ZERO,
        arms: [2.9 * k, 2.9 * k],
        armsOut: [0.25 * k, 0.25 * k],
        elbows: [0.3 * k, 0.3 * k],
        lean: -0.12 * k,
        headPitch: -0.25 * k,
        chestLift: 0.02 * k,
        happy: k >= 0.5,
      }
    }
    case "sekeliling":
      return {
        ...ZERO,
        headYaw: 0.75 * Math.sin(2 * Math.PI * u) * arc(u),
        headPitch: -0.1 * arc(u),
      }
    case "lambai": {
      const k = hold(u, 0.2)
      return {
        ...ZERO,
        armsOut: [0, 2.5 * k],
        forearmsOut: [0, 0.35 * Math.sin(u * 2 * Math.PI * 3.5) * k],
        headRoll: -0.08 * k,
        smile: 0.4 * k,
      }
    }
    case "lompat": {
      const jump = u > 0.2 && u < 0.7 ? Math.sin((Math.PI * (u - 0.2)) / 0.5) : 0
      const crouch = u < 0.2 ? arc(u / 0.4) : u > 0.7 ? arc((u - 0.7) / 0.6) : 0
      const k = hold(u, 0.25)
      return {
        ...ZERO,
        armsOut: [2.3 * k, 2.3 * k],
        forearmsOut: [-0.4 * k, -0.4 * k],
        hips: [0.5 * crouch, 0.5 * crouch],
        knees: [0.9 * crouch, 0.9 * crouch],
        lift: 0.14 * jump - 0.05 * crouch,
        smile: 0.5 * k,
        happy: true,
      }
    }
  }
}

/** What waits for a moment to end: a hop wins over a wave (spec 3H lanjutan §3.3). */
export function holdReaction(waiting: Reaction | null, id: Reaction): Reaction {
  return waiting === "lompat" ? "lompat" : id
}

/**
 * What Anda does once a moment of change ends (spec 3H lanjutan §3.3): a
 * hop for a new star or a finished book, else what waited (or nothing).
 */
export function reactionAfterMoment(
  changes: ReadonlyArray<string>,
  waiting: Reaction | null
): Reaction | null {
  return changes.includes("star") || changes.includes("gallery")
    ? "lompat"
    : waiting
}

/** Outward is −X for the left arm, +X for the right. */
const SIDE = [-1, 1] as const
/** The arms hang this far out at rest (people.ts ARM_SPLAY). */
const ARM_SPLAY = 0.07

/**
 * Adds `weight` (0..1) of a gesture to the pose set this frame. The joints'
 * forward angles add to what applyPose or gait set; the side angles, the
 * head's roll, the eyes and the mouth are set outright, as nothing else
 * sets them.
 */
export function applyGesture(
  figure: Figure,
  d: GestureDelta,
  weight: number
): void {
  const w = Math.min(1, Math.max(0, weight))
  figure.arms.forEach((arm, i) => {
    arm.rotation.x -= w * d.arms[i]
    arm.rotation.z = SIDE[i] * (ARM_SPLAY + w * d.armsOut[i])
  })
  figure.elbows.forEach((elbow, i) => {
    elbow.rotation.x -= w * d.elbows[i]
    elbow.rotation.z = SIDE[i] * w * d.forearmsOut[i]
  })
  figure.legs.forEach(({ hip, knee }, i) => {
    hip.rotation.x -= w * d.hips[i]
    knee.rotation.x += w * d.knees[i]
  })
  figure.torso.rotation.x += w * d.lean
  figure.head.rotation.x += w * d.headPitch
  figure.head.rotation.y += w * d.headYaw
  figure.head.rotation.z = w * d.headRoll
  figure.body.position.y += w * d.lift
  figure.chest.position.y += w * d.chestLift
  figure.scarfEnds[0].rotation.x += w * d.scarfTug
  const smile = 1 + w * d.smile
  figure.mouth.scale.set(smile, smile, 1)
  const happy = d.happy && w > 0.5
  for (const eye of figure.eyes) eye.visible = !happy
  for (const arc of figure.happyEyes) arc.visible = happy
}
```

Catatan:
- Kalau `ARM_SPLAY` di `people.ts` diekspor, impor dari sana dan jangan didefinisikan ulang.
- Untuk "lompat", `smile` bernilai `0.5 * k`, sehingga skala mulut 1,5 × 1,5, bukan 1,5 × 1,6 seperti di spec. Selisih ini tidak terlihat, jadi tidak perlu sumbu terpisah.

- [ ] **Step 4: Buat `gesture-schedule.ts`**

```ts
import { FIDGETS, type Fidget, GESTURE_SECONDS } from "./gestures"

export type Rng = () => number

/** A small seeded generator (mulberry32), for tests and for nothing that must be secret. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const BLINK_MIN = 3
export const BLINK_MAX = 6
export const BLINK_SECONDS = 0.14
export const FIDGET_MIN = 10
export const FIDGET_MAX = 20
/** After this long standing idle, a stretch is twice as likely. */
export const LONG_IDLE = 60

export type Schedule = {
  /** Whether the eyes are shut at t (seconds of the stage's clock). */
  blink: (t: number) => boolean
  /** The fidget to start at t, or null; `idle`: Anda stands idle now (false starts the wait over). */
  fidget: (t: number, idle: boolean) => Fidget | null
}

/** When Anda blinks and fidgets (spec 3H lanjutan §3.4). Pure but for the generator. */
export function createSchedule(rng: Rng = Math.random): Schedule {
  const between = (min: number, max: number) => min + (max - min) * rng()
  let nextBlink: number | null = null
  let idleSince: number | null = null
  let nextFidget = 0
  let last: Fidget | null = null

  return {
    blink(t) {
      // The first call, or the blink is over (or went by while no frame ran).
      if (nextBlink === null || t >= nextBlink + BLINK_SECONDS) {
        nextBlink = t + between(BLINK_MIN, BLINK_MAX)
      }
      return t >= nextBlink
    },
    fidget(t, idle) {
      if (!idle) {
        idleSince = null
        return null
      }
      if (idleSince === null) {
        idleSince = t
        nextFidget = t + between(FIDGET_MIN, FIDGET_MAX)
      }
      if (t < nextFidget) return null
      const choices = FIDGETS.filter((f) => f !== last)
      const weight = (f: Fidget) =>
        f === "regang" && t - idleSince! >= LONG_IDLE ? 2 : 1
      const total = choices.reduce((sum, f) => sum + weight(f), 0)
      let pick = rng() * total
      let chosen = choices[0]
      for (const f of choices) {
        pick -= weight(f)
        if (pick < 0) {
          chosen = f
          break
        }
      }
      last = chosen
      nextFidget = t + GESTURE_SECONDS[chosen] + between(FIDGET_MIN, FIDGET_MAX)
      return chosen
    },
  }
}
```

`blink` mengembalikan `t >= nextBlink`. Bila `t` sudah lewat `nextBlink + BLINK_SECONDS`, cabang pertama menjadwalkan ulang lebih dulu. Karena itu, nilai `true` hanya muncul di jendela `[nextBlink, nextBlink + BLINK_SECONDS)`.

- [ ] **Step 5: Jalankan, pastikan lulus**

Run (PowerShell): `npx vitest run src/components/lobby/scene/gestures.test.ts src/components/lobby/scene/gesture-schedule.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/lobby/scene/gestures.ts src/components/lobby/scene/gestures.test.ts src/components/lobby/scene/gesture-schedule.ts src/components/lobby/scene/gesture-schedule.test.ts
git commit -m "feat(3h): gerakan Anda (kacamata, syal, regang, sekeliling, lambai, lompat) dan jadwalnya

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: `motion.ts`: kedip, menoleh, gerakan sesekali, reaksi

**Files:**
- Modify: `src/components/lobby/scene/motion.ts`, `src/components/lobby/scene/motion.test.ts`

**Interfaces:**
- Consumes:
  - `createSchedule`, `type Schedule` (Task 5);
  - `gesturePose`, `applyGesture`, `GESTURE_SECONDS`, `ZERO`, `type GestureId`, `type Reaction` (Task 5);
  - `nearestPlace`, `NEAR_PLACE_M` dari `./steer`, dan `facingOf` dari `./activities`.
- Produces:
  - `createMotion(people, hooks?, schedule?: Schedule)`. Parameter ketiga untuk tes, bawaannya `createSchedule()`.
  - `Motion.react(id: Reaction): boolean`. Benar bila reaksi dimulai; diabaikan saat berjalan, dikendalikan, berkegiatan, atau dalam pose kegiatan.
  - `Motion.busy()` juga benar selama reaksi berjalan.

- [ ] **Step 1: Tulis tes yang gagal**

Tambahkan ke `motion.test.ts`:

```ts
import { createSchedule, seeded } from "./gesture-schedule"

const fresh = (seed = 1) => {
  const people = buildPeople(createKit(new THREE.Scene()), [4.6, 6.2])
  const motion = createMotion(people, {}, createSchedule(seeded(seed)))
  return { people, motion, anda: people.anda }
}
const runFor = (motion: Motion, from: number, seconds: number, dt = 1 / 30) => {
  let t = from
  for (; t < from + seconds; t += dt) motion.update(t, dt)
  return t
}

describe("blinking and looking (spec 3H lanjutan §3.1)", () => {
  it("blinks with the ambient motion on, never with it off", () => {
    const { motion, anda } = fresh()
    motion.setAmbient(true)
    let shut = 0
    let t = 0
    for (; t < 20; t += 1 / 30) {
      motion.update(t, 1 / 30)
      if (anda.eyes[0].scale.y < 0.5) shut++
    }
    expect(shut).toBeGreaterThan(0)
    motion.setAmbient(false)
    for (; t < 40; t += 1 / 30) {
      motion.update(t, 1 / 30)
      expect(anda.eyes[0].scale.y).toBe(1)
    }
  })
  it("turns the head toward the place Anda stands by, within ±0.8 rad", () => {
    const { motion, anda } = fresh()
    motion.setAmbient(true)
    const stand = spotOf("katalog").stand
    motion.walkTo(stand, true)
    anda.root.rotation.y = 0
    runFor(motion, 0, 2)
    const [fx, fz] = facingOf("katalog")
    const want = Math.atan2(fx - stand[0], fz - stand[1])
    const expected = Math.max(-0.8, Math.min(0.8, Math.atan2(Math.sin(want), Math.cos(want))))
    expect(anda.head.rotation.y).toBeCloseTo(expected, 1)
  })
})

describe("fidgets (spec 3H lanjutan §3.2)", () => {
  it("plays one 10 to 20 s into standing idle, with the ambient motion on", () => {
    const { motion, anda } = fresh(5)
    motion.setAmbient(true)
    let moved = false
    let t = 0
    for (; t < 22; t += 1 / 30) {
      motion.update(t, 1 / 30)
      const z = anda.arms.map((a) => a.rotation.z)
      const x = anda.arms.map((a) => a.rotation.x)
      if (Math.abs(x[0]) + Math.abs(x[1]) > 0.3 || Math.abs(anda.head.rotation.y) > 0.4 || Math.abs(z[0] + 0.07) > 0.2 || Math.abs(z[1] - 0.07) > 0.2) {
        moved = true
      }
    }
    expect(moved).toBe(true)
  })
  it("plays none with the ambient motion off", () => {
    const { motion, anda } = fresh(5)
    runFor(motion, 0, 40)
    expect(anda.arms[1].rotation.z).toBeCloseTo(0.07)
    expect(anda.arms[1].rotation.x).toBeCloseTo(0)
  })
  it("fades out within 0.2 s once Anda walks", () => {
    const { motion, anda } = fresh(5)
    motion.setAmbient(true)
    expect(motion.react("lambai")).toBe(true)
    let t = runFor(motion, 0, 0.5)
    motion.drive([1, 0], 1)
    t = runFor(motion, t, 0.25)
    expect(anda.arms[1].rotation.z).toBeCloseTo(0.07, 1)
  })
})

describe("reactions (spec 3H lanjutan §3.3)", () => {
  it("waves at rendah too (the ambient motion off), and keeps the stage drawing while it does", () => {
    const { motion, anda } = fresh()
    expect(motion.react("lambai")).toBe(true)
    expect(motion.busy()).toBe(true)
    runFor(motion, 0, 0.9)
    expect(anda.arms[1].rotation.z).toBeGreaterThan(2)
    runFor(motion, 0.9, 1.2)
    expect(motion.busy()).toBe(false)
    expect(anda.arms[1].rotation.z).toBeCloseTo(0.07)
  })
  it("ignores a reaction while walking, driven, acting or posed", async () => {
    const { motion } = fresh()
    motion.drive([1, 0], 1)
    expect(motion.react("lambai")).toBe(false)
    motion.drive(null, 0)
    void motion.perform("ambil-buku", facingOf("rak"), null, "rak")
    expect(motion.react("lompat")).toBe(false)
    motion.skip()
    // In the activity's pose (actFrom kept): still no reaction.
    expect(motion.react("lambai")).toBe(false)
  })
  it("shuts the eyes in a smile through the hop", () => {
    const { motion, anda } = fresh()
    motion.react("lompat")
    runFor(motion, 0, 0.6)
    expect(anda.happyEyes[0].visible).toBe(true)
    runFor(motion, 0.6, 1)
    expect(anda.happyEyes[0].visible).toBe(false)
  })
})
```

Impor `spotOf` dari `./layout`, `facingOf` dari `./activities`, dan `type Motion` bila belum diimpor.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run (PowerShell): `npx vitest run src/components/lobby/scene/motion.test.ts`
Expected: FAIL, karena `react` bukan fungsi dan tidak ada kedipan.

- [ ] **Step 3: Implementasi di `motion.ts`**

1. Ubah tanda tangan menjadi `createMotion(people: People, hooks: MotionHooks = {}, schedule: Schedule = createSchedule())`.
2. Tambahkan state:

```ts
/** The gesture under way: which, when it began, and when it began to fade (interrupted); null: none. */
let gesture: { id: GestureId; start: number; fadeAt: number | null } | null = null
/** The head's turn toward a place, eased (spec 3H lanjutan §3.1). */
let lookYaw = 0
/** The last update's time, for a reaction asked between frames. */
let now = 0
const FADE_SECONDS = 0.2
const LOOK_MAX = 0.8
const LOOK_RATE = 4
const isReaction = (id: GestureId) => id === "lambai" || id === "lompat"
```

3. Tulis ulang `update`. Bagian setelah `driveStep` diganti:

```ts
function update(t: number, dt: number) {
  now = t
  stepPhase = null
  walk(t, dt)
  play(dt)
  driveStep(t, dt)
  const running = run !== null && run.phase !== "done"
  // Standing idle: not on the way, not driven, not in an activity's pose.
  const still =
    route.length === 0 && actFrom === null && driven === null && !running
  // A clean base each frame while standing: the gestures add to it.
  if (still) applyPose(figure, STAND)
  idle(figure, chestY, t, ambient && still)
  look(t, dt, still)
  gestureStep(t, still)
  face(t)
  swing(dt)
}
```

`swing` (Task 4) memanggil `drapeRobe` setelah gerakan, jadi jubah ikut jongkok dan regang.

4. Tambahkan fungsi berikut di dalam `createMotion`:

```ts
/** The head toward the place Anda stands by, else the idle glance (spec 3H lanjutan §3.1). */
function look(t: number, dt: number, still: boolean) {
  let target = ambient && still ? idleLook(t) : 0
  const place =
    ambient && still
      ? nearestPlace([root.position.x, root.position.z], NEAR_PLACE_M)
      : null
  if (place) {
    const [fx, fz] = facingOf(place)
    const world = Math.atan2(fx - root.position.x, fz - root.position.z)
    const turn = world - root.rotation.y
    const short = Math.atan2(Math.sin(turn), Math.cos(turn))
    target = Math.max(-LOOK_MAX, Math.min(LOOK_MAX, short))
  }
  lookYaw += (target - lookYaw) * Math.min(1, dt * LOOK_RATE)
  figure.head.rotation.y = lookYaw
}

/** Starts a fidget when due, fades one out when Anda moves, and adds the one under way. */
function gestureStep(t: number, still: boolean) {
  const free = ambient && still && gesture === null
  const fidget = schedule.fidget(t, ambient && still)
  if (free && fidget) gesture = { id: fidget, start: t, fadeAt: null }
  if (!gesture) {
    applyGesture(figure, ZERO, 1)
    return
  }
  if (!still && gesture.fadeAt === null) gesture.fadeAt = t
  const u = (t - gesture.start) / GESTURE_SECONDS[gesture.id]
  const weight =
    gesture.fadeAt === null
      ? 1
      : Math.max(0, 1 - (t - gesture.fadeAt) / FADE_SECONDS)
  if (u >= 1 || weight <= 0) {
    gesture = null
    applyGesture(figure, ZERO, 1)
    return
  }
  applyGesture(figure, gesturePose(gesture.id, u), weight)
}

/** The eyes: a blink now and then with the ambient motion, not while smiling. */
function face(t: number) {
  const shut = ambient && schedule.blink(t) && figure.eyes[0].visible
  for (const eye of figure.eyes) eye.scale.y = shut ? 0.1 : 1
}
```

Dua hal yang perlu diperhatikan:
- `look` berjalan sebelum `gestureStep`, dan `applyGesture` **menambah** `headYaw` ke `head.rotation.y`. Karena itu, "sekeliling" menambah di atas arah toleh.
- `schedule.fidget` dipanggil setiap frame, termasuk saat tidak diam, supaya jadwal mulai ulang ketika Anda bergerak.

5. Fungsi `react`:

```ts
function react(id: Reaction): boolean {
  const running = run !== null && run.phase !== "done"
  if (route.length > 0 || actFrom !== null || driven !== null || running) {
    return false
  }
  gesture = { id, start: now, fadeAt: null }
  return true
}
```

6. Di `setAmbient(on)`:
   - saat `!on`, selain `idle(figure, chestY, 0, false)`, set `lookYaw = 0`;
   - bila `gesture` bukan reaksi, `gesture = null`;
   - lalu `applyGesture(figure, ZERO, 1)` dan `for (const eye of figure.eyes) eye.scale.y = 1`;
   - bila Anda berdiri diam, panggil juga `applyPose(figure, STAND)`.
7. Di objek kembalian:
   - `react`;
   - `busy: () => gesture !== null && isReaction(gesture.id) ? true : swinging()`.

   Gerakan sesekali tidak membuat `busy`, karena gerak suasana sudah meminta frame dengan batas 30 fps.
8. Tambahkan ke `type Motion`:

```ts
/**
 * A wave or a hop (spec 3H lanjutan §3.3), standing idle only: true when it
 * starts; ignored on the way, driven, or in an activity or its pose.
 */
react: (id: Reaction) => boolean
```

   Perbarui komentar `busy`: "the scarf and the robe settling, or a reaction under way."

- [ ] **Step 4: Jalankan, pastikan lulus**

Run (PowerShell): `npx vitest run src/components/lobby/scene`
Expected: PASS. Tes motion lama (jalan, kegiatan, kendali, bernapas) tetap lulus.

Bila tes napas lama gagal karena `applyPose(STAND)` setiap frame, periksa urutannya: `idle` harus dipanggil **setelah** `applyPose`.

- [ ] **Step 5: Commit**

```bash
git add src/components/lobby/scene/motion.ts src/components/lobby/scene/motion.test.ts
git commit -m "feat(3h): Anda berkedip, menoleh ke benda, sesekali bergerak saat diam, dan bisa melambai atau melompat

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Stage dan lobi: ketuk tokoh, lambai saat siap, lompat setelah momen

**Files:**
- Modify:
  - `src/components/lobby/scene/picker.ts`, `picker.test.ts`;
  - `src/components/lobby/scene/stage.ts`;
  - `src/components/lobby/LobbyScene.tsx`, `LobbyScene.test.tsx`;
  - `src/components/lobby/LobbyStage.tsx`, `LobbyStage.test.tsx`;
  - `src/components/lobby/LobbyCanvas.tsx` dan semua mock `Stage` di tes, bila tipe `Stage` dipakai di sana.

**Interfaces:**
- Consumes: `Motion.react`, `Motion.busy` (Task 6); `type Reaction`, `holdReaction`, `reactionAfterMoment`, `applyGesture`, `gesturePose` (Task 5).
- Produces:
  - `picker.ts`: `andaFirst(point: { x: number; y: number }, view: View, viewport: Viewport, anda: Point2, volumes?: ReadonlyArray<PickVolume>): boolean`;
  - `Stage.react(id: Reaction): void`;
  - `Stage.tapsAnda(x: number, y: number): boolean`;
  - `StageOptions.debugGesture?: { id: GestureId; u: number }`, hanya untuk mode still;
  - `LobbySceneHandle.react(id: Reaction): void`, yang ditahan selama gambar diam memudar.

- [ ] **Step 1: Tulis tes yang gagal**

`picker.test.ts`. Pakai pembantu view dan viewport yang sudah ada di berkas itu (`startView`, ukuran 1440 × 900):

```ts
import { ANDA_START, spotOf } from "./layout"
import { andaFirst, pickAt } from "./picker"
import { project, startView } from "./projection"

describe("a tap on Anda (spec 3H lanjutan §3.5)", () => {
  const viewport = { width: 1440, height: 900 }
  const view = startView(viewport)
  it("hits Anda where Anda stands, at chest height", () => {
    const at = project([ANDA_START[0], 1.1, ANDA_START[1]], view, viewport)
    expect(andaFirst(at, view, viewport, ANDA_START)).toBe(true)
  })
  it("misses Anda away from them", () => {
    const at = project([ANDA_START[0] - 2, 1.1, ANDA_START[1] - 2], view, viewport)
    expect(andaFirst(at, view, viewport, ANDA_START)).toBe(false)
  })
  it("leaves a place in front of Anda to the place", () => {
    // Anda behind the desk, seen through it: the desk is nearer the camera.
    const stand = spotOf("katalog").stand
    const behind: [number, number] = [stand[0] - 1.2, stand[1] - 1.2]
    const at = project([behind[0], 0.6, behind[1]], view, viewport)
    if (pickAt(at, view, viewport) === "katalog") {
      expect(andaFirst(at, view, viewport, behind)).toBe(false)
    }
  })
})
```

Tes ketiga hanya berarti bila titik itu memang kena meja. Implementer harus memilih titik tempat `pickAt` mengembalikan `"katalog"`, lalu menghapus `if` itu. Caranya: geser `behind` ke belakang jangkar meja dari sudut kamera (kamera melihat dari +X +Z), dan cetak `pickAt` untuk memastikan. Tes tanpa `if` itu wajib ada.

`LobbyScene.test.tsx`:
- tambahkan `react: vi.fn()` dan `tapsAnda: vi.fn(() => false)` ke setiap mock stage;
- tambahkan tes berikut di dalam `describe("with the 3D scene running")`, mengikuti pola `goLive` dan ketukan yang sudah dipakai berkas itu (cari tes yang memicu `pointerdown` dan `pointerup` pada scene):

```ts
it("a tap on Anda waves and taps nowhere", async () => {
  const onTap = vi.fn()
  const { stage, tapAt } = await goLive({ onTap })
  stage.tapsAnda.mockReturnValue(true)
  tapAt(300, 300)
  expect(stage.react).toHaveBeenCalledWith("lambai")
  expect(onTap).toHaveBeenLastCalledWith(null)
  expect(stage.pick).not.toHaveBeenCalled()
})

it("holds a reaction until the room has faded in", async () => {
  vi.useFakeTimers()
  const { stage, ref } = await goLive()
  ref.current?.react("lambai")
  expect(stage.react).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(600))
  expect(stage.react).toHaveBeenCalledWith("lambai")
  vi.useRealTimers()
})
```

Bila `goLive` belum menerima `onTap` atau belum mengembalikan `tapAt`, tambahkan keduanya di pembantu itu: `tapAt` memicu `pointerDown` lalu `pointerUp` di titik yang sama pada elemen scene.

`LobbyStage.test.tsx`: tambahkan `react: vi.fn()` ke `handle` mock, lalu:

```ts
it("waves once when the room is first seen", async () => {
  localStorage.setItem("glosa:intro-seen-v1", "1")
  renderStage(false)
  await vi.waitFor(() => expect(scene.props).not.toBeNull())
  await act(async () => scene.props!.onQualityChange!("tinggi"))
  await act(async () => scene.props!.onLiveChange!(true))
  await vi.waitFor(() => expect(handle.react).toHaveBeenCalledWith("lambai"))
  expect(handle.react).toHaveBeenCalledTimes(1)
})
```

Pakai pembantu dan nama mock yang sudah ada di berkas itu (`renderStage`, `scene.props`, `handle`). Sesuaikan bila namanya berbeda, dan tulis di laporan.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run (PowerShell): `npx vitest run src/components/lobby/scene/picker.test.ts src/components/lobby/LobbyScene.test.tsx src/components/lobby/LobbyStage.test.tsx`
Expected: FAIL, karena `andaFirst`, `react`, dan `tapsAnda` belum ada.

- [ ] **Step 3: `picker.ts`**

1. Ubah `enter(origin, volume)` supaya menerima `{ min: Point3; max: Point3 }`, bukan `PickVolume`.
2. Pisahkan pembuatan titik asal sinar dari `pickAt` menjadi `function rayOrigin(point, view, viewport): Point3 | null`. Fungsi ini mengembalikan `null` di luar viewport.
3. Pisahkan juga putaran pencarian menjadi `function nearestHit(origin, volumes): { id: HotspotId; at: number } | null`. `pickAt` menjadi `const origin = rayOrigin(...); return origin ? (nearestHit(origin, volumes)?.id ?? null) : null`.
4. Tambahkan:

```ts
/** Anda's box for a tap: about the body's width, the whole height (spec 3H lanjutan §3.5). */
const ANDA_HALF_WIDTH = 0.25
const ANDA_HEIGHT = 1.75

/**
 * Whether a tap lands on Anda before any place (spec 3H lanjutan §3.5): a
 * place in front of Anda keeps the tap. Pure, like pickAt.
 */
export function andaFirst(
  point: { x: number; y: number },
  view: View,
  viewport: Viewport,
  anda: Point2,
  volumes: ReadonlyArray<PickVolume> = PICK_VOLUMES
): boolean {
  const origin = rayOrigin(point, view, viewport)
  if (!origin) return false
  const [x, z] = anda
  const at = enter(origin, {
    min: [x - ANDA_HALF_WIDTH, 0, z - ANDA_HALF_WIDTH],
    max: [x + ANDA_HALF_WIDTH, ANDA_HEIGHT, z + ANDA_HALF_WIDTH],
  })
  if (at === null) return false
  const place = nearestHit(origin, volumes)
  return place === null || at < place.at
}
```

Impor `type Point2` dari `./layout`.

- [ ] **Step 4: `stage.ts`**

1. Di `Stage`, tambahkan:

```ts
/** A wave or a hop (spec 3H lanjutan §3.3); held while a moment plays, nothing at "diam". */
react: (id: Reaction) => void
/** Whether a tap at (x, y) lands on Anda before any place (spec 3H lanjutan §3.5). */
tapsAnda: (x: number, y: number) => boolean
```

2. State `let pendingReaction: Reaction | null = null`. Implementasi:

```ts
react(id) {
  if (!animates() || paused) return
  // While the room plays what changed, wait: the moment's end decides (a hop wins).
  if (moment) {
    pendingReaction = holdReaction(pendingReaction, id)
    return
  }
  if (motion.react(id)) requestRender()
},
tapsAnda(x, y) {
  return andaFirst({ x, y }, view, viewport, motion.at(), PICK_VOLUMES)
},
```

3. Di frame loop, pada `if (moment) { … if (moment.t >= 1) moment = null }`, sebelum `moment = null`:

```ts
// A new star or a finished book: Anda hops for joy; else what waited goes on (spec 3H lanjutan §3.3).
const next = reactionAfterMoment(moment.changes, pendingReaction)
pendingReaction = null
if (next) motion.react(next)
```

   Di `finishMoment` (momen yang diakhiri karena popup), tambahkan `pendingReaction = null`.
4. `StageOptions.debugGesture?: { id: GestureId; u: number }`, dengan komentar "For the harness, in the still mode: Anda held at u of a gesture." Setelah blok `debugAnda`:

```ts
const debugGesture = mode === "still" ? options.debugGesture : undefined
if (debugGesture) {
  applyGesture(
    people.anda,
    gesturePose(debugGesture.id, debugGesture.u),
    1
  )
  drapeRobe(people.anda)
}
```

- [ ] **Step 5: `LobbyScene.tsx`**

1. Di `LobbySceneHandle`, tambahkan:

```ts
/** A wave or a hop (spec 3H lanjutan §3.3), once the room has faded in; nothing without a live 3D scene. */
react: (id: Reaction) => void
```

   Implementasinya mengikuti `playMoments`:
   - simpan di `waitingReaction` (ref) bila `fading`;
   - bila tidak, langsung `stageRef.current?.react(id)`;
   - di efek `[fading, live]` yang menjalankan `waitingMoments`, jalankan juga `waitingReaction` **setelah** momen, bila `live`, lalu kosongkan;
   - di efek pembersihan saat unmount, kosongkan.
2. Di `onPointerUp`, sebelum `onTap?.(…)`:

```ts
// A tap on Anda waves; it taps no place (spec 3H lanjutan §3.5).
if (live && stageRef.current?.tapsAnda(hit.x, hit.y)) {
  stageRef.current.react("lambai")
  onTap?.(null)
  return
}
```

3. Di pemilihan saat hover, `const id = at && !stageRef.current?.tapsAnda(at.x, at.y) ? (stageRef.current?.pick(at.x, at.y) ?? null) : null`. Dengan begitu, tempat di belakang tokoh Anda tidak tersorot.

- [ ] **Step 6: `LobbyStage.tsx`**

Di efek `roomSeen`, di dalam blok `if (!momentsPlayed.current) { … }`, setelah `playMoments` (bila ada), tambahkan:

```ts
// Anda waves once the room is first seen (spec 3H lanjutan §3.3); a moment playing holds it.
sceneRef.current?.react("lambai")
```

Blok itu hanya berjalan sekali per mount, jadi lambai juga hanya sekali.

- [ ] **Step 7: Jalankan, pastikan lulus**

Run (PowerShell): `npx vitest run src/components/lobby`
Expected: PASS.

Lalu `npx tsc --noEmit`. Tambahkan `react` dan `tapsAnda` ke setiap objek bertipe `Stage` yang ditunjuk tsc, termasuk mock di tes lain.

- [ ] **Step 8: Commit**

```bash
git add src/components/lobby
git commit -m "feat(3h): ketuk Anda untuk melambai; Anda menyapa saat ruangan siap dan melompat saat bintang baru atau buku selesai

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Harness, kinerja, E2E, dan verifikasi akhir

**Files:**
- Modify: `scripts/lobby-harness/main.ts`, `scripts/lobby-harness.mjs`

**Interfaces:**
- Consumes: `StageOptions.debugGesture` (Task 7), `GestureId` (Task 5).
- Produces:
  - parameter harness `?gesture=<id>&u=<0..1>`, untuk mode still;
  - perintah `node scripts/lobby-harness.mjs gestures [dir]`;
  - perintah `node scripts/lobby-harness.mjs perf`.

- [ ] **Step 1: Parameter di `main.ts`**

Setelah `debugAnda`:

```ts
// ?gesture=<id>&u=0..1: Anda held at that point of a gesture (mode=still).
const GESTURES: ReadonlyArray<GestureId> = [
  "kacamata",
  "syal",
  "regang",
  "sekeliling",
  "lambai",
  "lompat",
]
const gestureParam = params.get("gesture")
const gestureU = Number(params.get("u") ?? 0.5)
const debugGesture = GESTURES.find((id) => id === gestureParam)
  ? { id: gestureParam as GestureId, u: gestureU }
  : undefined
```

Teruskan `debugGesture` ke `createStage`.

- [ ] **Step 2: Perintah `gestures` dan `perf` di `lobby-harness.mjs`**

Tambahkan baris dokumentasi di kepala berkas, lalu:

```js
async function gestures(dir) {
  mkdirSync(dir, { recursive: true })
  const start = "focus=4.6,0.9,6.2"
  const shots = {
    kacamata: 0.45,
    syal: 0.4,
    regang: 0.5,
    sekeliling: 0.25,
    lambai: 0.4,
    lompat: 0.45,
  }
  for (const mood of ["day", "night"]) {
    for (const [id, u] of Object.entries(shots)) {
      const png = await render(
        { width: 1440, height: 900 },
        `mode=still&mood=${mood}&gesture=${id}&u=${u}&${start}`
      )
      await sharp(png).toFile(`${dir}/${id}-${mood}.png`)
      console.log(`wrote ${dir}/${id}-${mood}.png`)
    }
  }
}

// Frame cost on this machine's GPU (headed Chrome, not SwiftShader): Anda
// driven 5 s with the camera following, then the ambient-only frame rate.
async function perf() {
  const browser = await chromium.launch({
    headless: false,
    args: ["--ignore-gpu-blocklist"],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.addInitScript(() => {
      const w = window
      w.__perf = { frames: [], drew: false }
      for (const proto of [WebGL2RenderingContext.prototype, WebGLRenderingContext.prototype]) {
        for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
          const original = proto[name]
          if (!original) continue
          proto[name] = function (...args) {
            w.__perf.drew = true
            return original.apply(this, args)
          }
        }
      }
      const raf = w.requestAnimationFrame.bind(w)
      w.requestAnimationFrame = (callback) =>
        raf((t) => {
          w.__perf.drew = false
          const start = performance.now()
          callback(t)
          if (w.__perf.drew) w.__perf.frames.push({ at: start, cost: performance.now() - start })
        })
    })
    await page.goto(`${PAGE}?mode=normal&mood=night&drive=1,0.3,5`)
    await page.waitForFunction(() => document.body.dataset.andaAt, null, { timeout: 120_000 })
    const end = await page.evaluate(() => performance.now())
    await page.waitForTimeout(6000)
    const frames = await page.evaluate(() => window.__perf.frames)
    const stats = (list) => {
      const costs = list.map((f) => f.cost).sort((a, b) => a - b)
      const span = list.length > 1 ? (list.at(-1).at - list[0].at) / 1000 : 0
      const q = (p) => (costs.length ? costs[Math.min(costs.length - 1, Math.floor(costs.length * p))].toFixed(1) : "-")
      return { frames: list.length, fps: span ? ((list.length - 1) / span).toFixed(1) : "0", median: q(0.5), p95: q(0.95) }
    }
    console.log("driven:", stats(frames.filter((f) => f.at > end - 4500 && f.at < end)))
    console.log("idle:  ", stats(frames.filter((f) => f.at > end + 500)))
  } finally {
    await browser.close()
  }
}
```

Di pemilih perintah, tambahkan:

```js
else if (command === "gestures") await gestures(file ?? "scratch/gestures")
else if (command === "perf") await perf()
```

Bila `render` tidak mengembalikan PNG yang bisa langsung disimpan, ikuti cara `acts` menyimpan gambarnya.

- [ ] **Step 3: Jalankan harness, cek mata**

Run:
- `node scripts/lobby-harness.mjs gestures scratch/3h-gerak`
- `node scripts/lobby-harness.mjs shot scratch/3h-gerak/walk.png "mode=normal&drive=1,0,1.5&focus=4.6,0.9,6.2"`

Periksa:
- tangan menyentuh kacamata dan syal;
- regang dan lompat menampilkan mata tersenyum;
- lambai dengan tangan kanan;
- syal terangkat dari dada saat berjalan;
- jubah tidak ditembus.

Lampirkan daftar berkas di laporan.

- [ ] **Step 4: Ukur kinerja**

Run: `node scripts/lobby-harness.mjs perf` (membuka Chrome sungguhan beberapa detik).

Pembanding dari Task 12 (RTX 4060, layar 165 Hz):
- saat dikendalikan, median 1,3 ms dan p95 sekitar 5 ms;
- saat diam, sekitar 27 fps.

Expected:
- saat dikendalikan, median ≤ 1,7 ms dan p95 jauh di bawah 16,7 ms;
- saat diam, 25–31 fps.

Catat angkanya di laporan. Bila median naik lebih dari 25%, gabungkan bagian pakaian yang tidak bergerak per sendi (`mergeGeometries` dari `three/addons/utils/BufferGeometryUtils.js`, per material), lalu ukur lagi.

- [ ] **Step 5: E2E**

1. Cek port 3000: `curl -sL -m 5 localhost:3000/login | grep -o "<title>[^<]*"`. Bila yang menjawab bukan Glosa, pakai port 3100 seperti di Global Constraints.
2. Run: `npx playwright test --workers=2`
   Expected: semua lulus, termasuk `[mobile]` dan lobby-3d. Kegagalan timeout yang hanya terjadi di `[mobile]` dijalankan ulang sendiri sekali sebelum diselidiki.

- [ ] **Step 6: Verifikasi akhir**

Run, dari PowerShell untuk vitest:
- `npx vitest run`
- `npx tsc --noEmit`
- `npx eslint src scripts e2e`
- `npx prettier --check "src/**/*.{ts,tsx}" "scripts/**/*.{ts,mjs}" "e2e/**/*.ts"`
- `npm run build`

Expected: semua lulus.

- [ ] **Step 7: Commit**

```bash
git add scripts/lobby-harness/main.ts scripts/lobby-harness.mjs
git commit -m "chore(3h): harness gestures dan perf untuk tokoh berjubah

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 8: Laporan untuk pemilik** (controller)

Ringkas apa yang selesai, angka kinerjanya, dan yang perlu dicek pemilik di HP:
- tampilan jubah di ruangan malam;
- ketuk tokoh untuk melambai;
- frekuensi gerakan sesekali;
- kinerja di HP lama.

Lalu lanjut ke superpowers:finishing-a-development-branch.
