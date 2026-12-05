# Tahap 3H lanjutan: tokoh Anda berjubah, gerak dan ekspresi

Tanggal: 2026-12-05.

Spec ini melanjutkan dua spec sebelumnya:
- `2026-12-05-tahap-3h-tokoh-dewasa-dan-kontrol-design.md` ("spec tokoh dewasa");
- `2026-12-04-tahap-3h-ruang-studi-gotik-design.md` ("spec 3H").

Spec ini lahir dari brainstorming 2026-12-05, setelah pemilik menolak tokoh `.glb` dan memilih tetap memakai tokoh kode, dibuat lebih menarik. Mockup yang disetujui ada di `.superpowers/brainstorm/6676-1796470931/content/`:
- `tokoh-jubah.html`, pilihan **E**;
- `tokoh-gerak.html`.

Spec ini mengubah dua bagian spec tokoh dewasa:
- §2.1, bentuk dan warna;
- §2.2, gerak saat diam.

Bagian lain dari kedua spec tetap berlaku.

## 1. Keputusan pemilik

- **Tokoh tetap dibuat lewat kode.** Tanpa `.glb` dan tanpa dependensi npm baru.
- **Tampilan bawaan: "Jubah akademi, warna Glosa"** (mockup E):
  - jubah biru malam terbuka dengan lapisan kuning mustard;
  - syal kuning bergaris biru, rompi abu, kemeja, dasi bergaris;
  - kacamata bulat emas;
  - bintang Glosa di dada.
- Gaya jubah terinspirasi foto Gryffindor dari pemilik, tapi **tidak memakai** nama, lambang, atau perpaduan warna khas asrama itu. Alasannya: merek dagang Warner Bros.
- **Gerak dan ekspresi:** dipakai semua yang ada di mockup gerak, **kecuali kepala yang mengikuti kursor**.
- **Pendekatan kode A:**
  - pakaian di modul `outfit.ts`;
  - gerakan sekali-putar di `gestures.ts`;
  - penjadwal murni;
  - satu objek `AndaLook` yang diekspor.
- **Ditunda ke fitur berikutnya** (tidak dikerjakan di sini):
  - **Kustomisasi tokoh yang dibeli pengguna dengan koin** (isi toko yang dirancang ulang). Misalnya rok dan kaus kaki panjang, warna jubah lain, gaya "Pustakawan" (kardigan dan tas selempang), dan gaya rambut.
  - **Teman tokoh:** cahaya kecil yang melayang (mockup C), hewan peliharaan, dan sejenisnya.

## 2. Tampilan

### 2.1 `AndaLook`

Warna dan pilihan bentuk tokoh dikumpulkan dalam satu objek yang diekspor dari `people.ts`. Nanti, barang toko cukup mengganti sebagian objek ini.

```ts
export type AndaLook = {
  skin: string; hair: string; eyes: string
  robe: string; lining: string; vest: string; shirt: string
  tie: string; tieStripe: string
  scarf: string; scarfStripe: string
  trousers: string; shoes: string; sole: string
  gold: string
  glasses: boolean
}
```

Nilai bawaan (`DEFAULT_LOOK`):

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

Bila di ruangan sebenarnya biru malam terlalu gelap pada suasana malam, warna `robe` boleh dinaikkan sedikit. Ini diputuskan di titik cek visual (§6).

### 2.2 Tubuh dan wajah (`people.ts`)

Ukuran dan sendi tetap seperti spec tokoh dewasa: tinggi 1,70 m, kepala sepertujuh tinggi badan, sendi di pinggul, lutut, bahu, dan siku. Yang ditambahkan:

- **Mata:**
  - setiap mata jadi grup sendiri (`eyes[]`), sedikit lebih besar (0,016 × 0,019), dengan titik kilau putih;
  - `happyEyes[]` berbentuk lengkung, tersembunyi kecuali saat gembira.
- **Wajah:** hidung kecil, mulut berbentuk lengkung (`mouth`, bisa diskalakan untuk senyum), dan pipi merona tembus pandang.
- **Rambut:** poni tiga helai ditambah sejumput rambut mencuat di ubun-ubun.
- **Tangan dan sepatu:** tangan diberi ibu jari, sepatu diberi sol berwarna `sole`.
- **Bayangan:** semua detail wajah dan detail kecil tidak menebar bayangan (`cast: false`), seperti mata dan alis sekarang.

### 2.3 Pakaian (`outfit.ts`, baru)

`buildOutfit(kit, figure, look)` memasang pakaian pada sendi tokoh. Fungsi ini mengembalikan bagian yang bergerak sendiri:

```ts
type Outfit = {
  robe: { left: THREE.Group; right: THREE.Group; back: THREE.Group }
  scarfEnds: [THREE.Group, THREE.Group]
}
```

- **Jubah**, panjang dari pinggang sampai pertengahan betis (0,62 m dari atas panel), dibagi **tiga panel** yang digantung di pinggang:
  - kiri depan, kanan depan, dan belakang;
  - bagian depan terbuka sekitar 48° sehingga celana terlihat;
  - permukaan luar `robe`; lapisan dalam `lining` dipasang pada geometri yang sama dengan sisi belakang (`BackSide`).
- **Bagian atas jubah:**
  - menutup dada (bentuk dada yang sekarang);
  - di bukaannya terlihat rompi `vest`, kemeja `shirt`, dan dasi `tie` bergaris `tieStripe`;
  - lis `lining` di kedua tepi bukaan.
- **Lengan:**
  - lengan atas berwarna jubah;
  - lengan bawah melebar dari 0,05 ke 0,085 m, dengan lapisan dalam;
  - manset kemeja terlihat di ujungnya.
- **Tudung:** terlipat di punggung, di bawah leher, dengan lis `lining`.
- **Bintang Glosa:** bintang lima sudut emas di dada kiri, berjari-jari sekitar 2,2 cm.
- **Syal:**
  - lingkar leher;
  - dua ujung sepanjang 0,46 m dan 0,40 m, digantung pada engsel di atasnya (`scarfEnds`);
  - lima garis `scarfStripe` per ujung, dan rumbai di ujungnya.
- **Kacamata** (bila `look.glasses`): dua lingkar emas dan jembatan.
- **Sisa kardigan:**
  - `chestShape` tetap dipakai sebagai bagian atas jubah, dengan warna `robe`;
  - dua rok kardigan (`skirtHalf`) diganti tiga panel jubah;
  - warna kardigan dihapus dari `LOOK`;
  - saku, kancing, dan tas selempang **tidak** dipakai.

### 2.4 Panel jubah mengikuti tubuh

Panel jubah memperluas `hem.front` dan `hem.back` milik kardigan sekarang (`applyPose`).

**Berdiri dan berjalan:**
- Panel kiri depan berputar ke depan sebesar ayunan paha kiri bila paha itu ke depan, sama dengan panel kanan.
- Panel belakang berputar ke belakang sebesar ayunan paha yang paling jauh ke belakang, supaya betis tidak menembus jubah.

**Duduk:**
- Panel depan rebah sepanjang paha, sama seperti `hem.front` sekarang. Panjangnya diskalakan sampai lutut supaya tidak mencuat melewati lutut.
- Panel belakang terkumpul di kursi, sama seperti `hem.back` sekarang (`SKIRT_GATHER`).

**Ayunan:** pegas di §3.1 ditambahkan **di atas** sudut ini.

**Pose kegiatan** (ambil buku, menulis, menengadah, duduk membaca): dicek di harness `acts`. Lengan lebar tidak boleh menutupi benda yang dipegang.

## 3. Gerak dan ekspresi

### 3.1 Terus-menerus

- **Berkedip** (`eyes[i].scale.y = 0.1` selama 0,14 detik):
  - jedanya acak 3–6 detik dari penjadwal (§3.4);
  - berlaku saat diam, berjalan, maupun duduk;
  - tidak berkedip selama `happyEyes` tampil.
- **Menoleh ke benda terdekat:**
  - Syaratnya: Anda berdiri diam (tidak berjalan, tidak dikendalikan, tidak berkegiatan) dan `nearestPlace(at, NEAR_PLACE_M)` tidak `null`.
  - Kepala berputar menuju jangkar tempat itu.
  - Sudutnya dihitung dari arah badan dan dibatasi ±0,8 rad. Kepala mendekati sudut itu dengan laju 4 per detik.
  - Tanpa tempat terdekat, kepala kembali ke `idleLook` yang sudah ada.
- **Syal dan jubah berayun:**
  - setiap ujung syal dan setiap panel jubah punya pegas teredam: kekakuan 60, redaman 8, `dt` dibatasi 0,05 detik;
  - saat berjalan atau dikendalikan, sasarannya condong ke belakang 0,35 rad, ditambah ayunan kecil mengikuti fase langkah; saat berhenti, sasarannya 0;
  - pegas di jubah lebih kecil (sekitar sepertiga), karena panel jubah sudah ikut paha.
- **Langkah lebih ringan:** saat berjalan atau dikendalikan, badan naik `0.03 * |cos fase|` m dan kepala mengangguk `0.06 * cos(2 fase)` rad.

### 3.2 Sesekali saat diam

Ada empat gerakan, semuanya fungsi murni `pose(u)` dengan `u` dari 0 sampai 1. Setiap gerakan mulai dan berakhir tepat di pose dasar.

| Gerakan | Lama | Isi |
|---|---|---|
| kacamata | 1,6 s | tangan kanan naik ke kacamata, kepala sedikit menunduk |
| syal | 1,5 s | tangan kiri menarik syal, ujung syal kiri tertarik sedikit |
| regang | 2,2 s | kedua tangan ke atas, badan condong ke belakang, mata tersenyum di puncaknya |
| sekeliling | 2,6 s | kepala menengok kiri lalu kanan, sedikit menengadah |

- **Syarat:** Anda berdiri diam (tidak berjalan, tidak dikendalikan, tidak berkegiatan, tidak duduk), dan gerak suasana menyala (§4).
- **Jadwal** (§3.4):
  - gerakan pertama muncul 10–20 detik setelah Anda mulai diam, lalu setiap 10–20 detik;
  - gerakan yang sama tidak diulang berturut-turut;
  - setelah diam 60 detik, peluang "regang" naik dua kali lipat.
- **Terputus:** begitu Anda mulai berjalan, dikendalikan, atau sebuah tempat diketuk, gerakan memudar ke pose dasar dalam 0,2 detik, dan jadwal mulai ulang.

### 3.3 Reaksi

**Melambai** (1,8 detik):
- tangan kanan naik ke samping, lengan bawah berayun 3,5 kali, kepala sedikit miring, mulut tersenyum (skala 1,4).
- Dipicu dalam dua keadaan:
  1. **Sekali per kunjungan lobi** (satu kali per mount `LobbyScene`), saat ruangan siap: setelah animasi masuk selesai atau dilewati, atau saat adegan 3D pertama tampil bila tidak ada animasi masuk. Bila momen perubahan diputar di kunjungan yang sama, lambai menunggu momen itu selesai.
  2. **Saat tokoh Anda diketuk atau diklik** (§3.5).
- Tidak dipicu saat Anda duduk, berkegiatan, berjalan, atau dikendalikan.

**Lompat kecil gembira** (1,3 detik):
- jongkok sedikit, melompat 0,14 m, kedua tangan terangkat;
- `happyEyes` tampil, dan mulut melebar (skala 1,5 × 1,6).
- Dipicu sekali setelah `playMoments` selesai, bila daftar perubahannya berisi `"star"` (hari ini membaca) atau `"gallery"` (buku selesai).
- Tidak dipicu oleh perubahan lain.
- Tidak dipicu bila Anda duduk, berkegiatan, berjalan, atau dikendalikan.
- "Target harian tercapai" belum punya momen di ruangan dan tidak ditambahkan di sini.

### 3.4 Penjadwal (`gesture-schedule.ts`, murni)

Penjadwal adalah fungsi dan objek murni dengan RNG yang bisa diberi seed (untuk tes). Inputnya hanya status dan waktu; tidak menyentuh three.js. Tugasnya:
- kapan berkedip berikutnya;
- kapan gerakan sesekali berikutnya;
- gerakan mana yang diputar;
- kapan jadwal mulai ulang (Anda bergerak atau duduk).

### 3.5 Mengetuk tokoh Anda

- Mesh tubuh Anda bisa dipilih lewat raycast. Hasilnya hanya `"anda"`, bukan tempat.
- **Urutan pemilihan:** tokoh Anda terpilih hanya bila ia benda **pertama** yang kena ketukan. Selain itu, tempat di belakangnya yang terpilih, seperti sekarang.
- **Di HP:** ketukan pada Anda menutup kartu nama yang terbuka, sama seperti ketukan di ruang kosong, lalu memicu lambai.
- **Di desktop:** klik memicu lambai. Tidak ada sorotan, kursor tidak berubah, dan tidak ada kartu.
- Saat dikendalikan (WASD atau joystick), ketukan pada Anda tidak memicu apa pun.
- Tokoh Anda **tidak** masuk urutan Tab. Lambai hanya hiasan, jadi pengguna keyboard tidak kehilangan fungsi apa pun.

### 3.6 Prioritas

Urutannya, dari yang paling menang:
1. kegiatan dan berjalan (termasuk dikendalikan);
2. reaksi (lambai, lompat);
3. gerakan sesekali;
4. menoleh ke benda;
5. `idleLook`.

Semua gerakan ditulis sebagai tambahan di atas pose dasar (`applyPose`, `gait`, `idle`), jadi sistem jalan, duduk, dan kegiatan tidak diubah. Kedip, ayunan pegas, dan langkah ringan berjalan bersama apa pun yang menang, sesuai syarat masing-masing.

## 4. Kualitas, frame, dan kinerja

| Gerak | `tinggi` | `rendah` | `diam` / reduced motion |
|---|---|---|---|
| Kedip, menoleh, gerakan sesekali, `idleLook` | ya, bila gerak suasana menyala | tidak | tidak |
| Ayunan syal dan jubah, langkah ringan | ya | ya, saat berjalan | tidak |
| Lambai, lompat | ya | ya | tidak |

**Gerak suasana** tetap seperti spec 3H: hanya di kualitas `tinggi`, mode `normal`, dan tidak di belakang popup. Kedip dan gerakan sesekali dihitung sebagai gerak suasana (`motion.setAmbient`). Karena itu, batas 30 frame per detik saat hanya gerak suasana yang berjalan tetap berlaku.

**Lambai dan lompat** dihitung sebagai `Activity.acting`. Keduanya meminta frame penuh selama berjalan, lalu loop boleh berhenti lagi di kualitas `rendah`.

**Kualitas `diam`:** tokoh tampil dalam pose `STAND` dengan pakaian lengkap. Gambar diam lobi dibuat ulang (`node scripts/lobby-harness.mjs still`), dengan batas ≤ 250 kB per berkas.

**Anggaran:**
- Pakaian menambah sekitar 50 mesh kecil, tanpa tekstur baru.
- Ukuran kinerja Task 12 diulang di harness (Chrome dengan GPU, malam, mode normal):
  - frame saat berjalan tetap jauh di bawah 16,7 ms;
  - saat diam tetap ±30 frame per detik.
- Bila waktu frame naik lebih dari 25% dari angka Task 12, bagian pakaian yang tidak bergerak digabung per sendi (`mergeGeometries` per material). Ini hanya dikerjakan bila perlu.

## 5. Susunan kode

| Berkas | Isi |
|---|---|
| `scene/people.ts` | `AndaLook`, `DEFAULT_LOOK`, tubuh dan wajah baru. `Figure` bertambah `eyes`, `happyEyes`, `mouth`. `applyPose` menggerakkan panel jubah (§2.4). Sisa kardigan dihapus. |
| `scene/outfit.ts` (baru) | `buildOutfit(kit, figure, look): Outfit`: jubah, rompi, kemeja, dasi, lengan, tudung, bintang, syal, kacamata. |
| `scene/gestures.ts` (baru) | `GestureId = "kacamata" \| "syal" \| "regang" \| "sekeliling" \| "lambai" \| "lompat"`, lama tiap gerakan, `gesturePose(id, u)` yang mengembalikan tambahan sudut sendi dan ekspresi, serta `applyGesture(figure, id, u, weight)`. |
| `scene/gesture-schedule.ts` (baru) | Penjadwal kedip dan gerakan sesekali (§3.4). |
| `scene/sway.ts` (baru) | Pegas teredam untuk ujung syal dan panel jubah. |
| `scene/motion.ts` | Memanggil penjadwal, gerakan, pegas, menoleh, dan langkah ringan, sesuai prioritas §3.6. API baru: `motion.react("lambai" \| "lompat")`. `acting()` atau aktivitas frame bernilai benar selama reaksi berjalan. |
| `scene/stage.ts` | Meneruskan `react`. `pick` bisa mengembalikan `"anda"`. Mesh Anda punya `userData.anda`. |
| `LobbyScene.tsx`, `LobbyStage.tsx` | Lambai saat ruangan siap (sekali per mount), lompat setelah momen `star` atau `gallery`, ketuk Anda memicu lambai (§3.5). |
| `scripts/lobby-harness*` | Perintah baru `gestures`: pose tengah setiap gerakan, berjalan dengan ayunan, mata tersenyum. Parameter baru `?gesture=<id>&u=<0..1>` di mode still. |

`motion.ts` sudah 507 baris. Semua logika gerak baru diletakkan di modul-modul baru, dan `motion.ts` hanya memanggilnya.

## 6. Tes dan titik cek

**Tes unit** (vitest, dari PowerShell):
- `gestures.test.ts`:
  - setiap gerakan bernilai nol di `u = 0` dan `u = 1`;
  - sudut di dalam batas sendi;
  - `happyEyes` hanya tampil di puncak "regang" dan selama "lompat".
- `gesture-schedule.test.ts` (dengan seed):
  - jeda kedip di 3–6 detik;
  - gerakan pertama di 10–20 detik;
  - tidak ada pengulangan berturut-turut;
  - bobot "regang" naik setelah 60 detik;
  - jadwal mulai ulang saat bergerak atau duduk.
- `sway.test.ts`: tenang di sasaran, ayunan lebih terbatas, stabil dengan `dt` besar.
- `outfit.test.ts`:
  - semua bagian ada;
  - detail kecil `castShadow = false`;
  - `dispose` membebaskan semuanya;
  - tanpa kacamata bila `glasses: false`.
- `people.test.ts`: warna `DEFAULT_LOOK`; panel jubah saat berjalan dan duduk (§2.4).
- `motion.test.ts`:
  - menoleh ke tempat terdekat, dibatasi ±0,8 rad;
  - tanpa kedip dan gerakan sesekali bila gerak suasana mati;
  - gerakan sesekali memudar saat berjalan dimulai;
  - `react` diabaikan saat duduk, berkegiatan, atau dikendalikan;
  - reaksi membuat frame tetap diminta.
- `frame-loop.test.ts`: batas 30 fps saat hanya gerak suasana tetap berlaku.
- `LobbyScene.test.tsx` dan `LobbyStage.test.tsx`:
  - lambai sekali setelah intro, atau saat tampil tanpa intro;
  - lambai menunggu momen;
  - lompat hanya untuk momen `star` atau `gallery`;
  - ketuk Anda memicu lambai dan menutup kartu di HP;
  - tidak memicu apa pun saat dikendalikan.

**E2E:**
- Semua tes yang ada tetap lulus.
- Satu kasus baru: di kualitas `diam`, mengetuk tokoh Anda tidak membuka apa pun, dan tempat tetap bisa dibuka.

**Titik cek visual pemilik** (berhenti di sini sebelum gerak dikerjakan): gambar harness tokoh berjubah, berisi:
- berdiri, berjalan, duduk, dan 4 kegiatan;
- tiga suasana;
- ruangan penuh dan dari dekat.

Pemilik menyetujui tampilan, termasuk terang-gelapnya biru malam, sebelum bagian gerak dimulai.

**Manual di HP pemilik:**
- tampilan jubah di ruangan malam;
- ketuk tokoh untuk melambai;
- frekuensi gerakan sesekali;
- kinerja di HP lama.

## 7. Urutan kerja

1. `AndaLook`, tubuh dan wajah baru, `outfit.ts`, panel jubah (§2). Gambar diam dibuat ulang.
2. **Titik cek visual pemilik** (§6).
3. Pegas syal dan jubah, langkah ringan, kedip, menoleh (§3.1).
4. Gerakan dan penjadwal: gerakan sesekali (§3.2, §3.4).
5. Reaksi: `react`, lambai saat ruangan siap, lompat setelah momen, ketuk Anda (§3.3, §3.5).
6. Harness `gestures`, ukuran kinerja, E2E, verifikasi akhir.
