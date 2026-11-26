# Glosa: Landing Page: Desain

Tanggal: 2026-11-21
Mockup yang dipilih pemilik ada di `.superpowers/brainstorm/3287-1795261199/content/`: `arah-halaman.html` (arah A), `buku-v2.html` (buku desktop + HP datar), dan `jelajahi-ruang.html` (mode jelajah).

## 1. Ringkasan

Halaman `/` sekarang hanya kartu kecil "Selamat datang di Glosa" dengan dua tombol. Sebelum produksi (glos-a.tech), halaman ini diganti dengan landing page untuk **orang baru**. Pengunjung datang dari medsos, mesin pencari, atau teman dan belum mengenal Glosa. Tujuannya satu: mereka **membuat ruang baca** (daftar).

Gagasan utama: pengunjung langsung **mencoba ketuk kata** di halaman buku sungguhan, di depan ruang baca Glosa.

Desain ini juga merapikan **Privasi** dan **Ketentuan**, supaya celah hukum mengecil sebelum produksi.

## 2. Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Sasaran: orang baru, lalu daftar. Bukan daftar tunggu, bukan khusus beta tester. | Pilihan pemilik. |
| 2 | **Arah A "halaman buku"**: demo ketuk kata adalah inti hero. | Paling meyakinkan untuk fitur utama. |
| 3 | **Desktop: H1 + H2.** Ruang baca 3D bergerak pelan di belakang, dan buku terbuka **3D dari CSS** di depan. | Ruang baca membuat Glosa khas, buku menunjukkan fiturnya. |
| 4 | **HP: tanpa 3D di hero.** Gambar diam ruang baca, lalu satu halaman buku **datar** yang bisa diketuk. | Kebanyakan pengunjung memakai HP, dan HP harus cepat. |
| 5 | **Tombol "Jelajahi ruang baca"** memuat ruang 3D yang bisa diputar, dengan titik-titik label fitur. Di HP, 3D hanya dimuat lewat tombol ini, dan ukurannya disebut. | Pilihan pemilik. 3D bersifat sukarela, jujur soal kuota. |
| 6 | **Buku digambar dengan CSS, bukan model 3D.** | Teks tetap tajam, kata bisa diketuk dan dibaca pembaca layar, tanpa beban tambahan. |
| 7 | **Tidak menyebut harga** di mana pun, termasuk kata "gratis" untuk Glosa. "Gratis" hanya boleh untuk buku dari Standard Ebooks/Gutenberg. | Pilihan pemilik. |
| 8 | Fitur yang ditonjolkan: **ketuk kata → arti**, **kosakata dari bacaan**, **kebiasaan & kutipan**. Ruang baca tampil lewat hero dan mode jelajah, bukan kartu fitur. | Pilihan pemilik. |
| 9 | **Tanpa testimoni, statistik, atau angka pengguna.** | Belum ada data sungguhan. Klaim palsu berisiko hukum. |
| 10 | **Landing tanpa pelacak, analitik pihak ketiga, atau cookie untuk tamu.** Semua aset disajikan dari server sendiri. | Privasi dan UU PDP. Tidak perlu banner cookie. |
| 11 | **Demo berjalan tanpa server.** Data arti statis, disalin dari kamus Glosa beserta sumbernya, dengan baris kredit seperti di aplikasi. | Kata pengunjung tidak dikirim ke mana pun. Kredit CC BY-SA tetap dipenuhi. |
| 12 | Teks demo: pembuka *Pride and Prejudice* (Jane Austen, 1813). | Domain publik dan terkenal. |

## 3. Susunan halaman

Semua teks UI berbahasa Indonesia. Kata yang dilarang `src/lib/wording.test.ts` ("perpustakaan", "lobi", "anggota", "buku tamu", "petugas") tidak boleh dipakai.

### 3.1 Bilah atas
Logo "Glosa" di kiri. Di kanan, link "Masuk" (`/login`) dan tombol "Daftar" (`/register`).

### 3.2 Hero
- **Judul:** "Baca buku aslinya, pahami setiap katanya." (`SITE_TAGLINE`)
- **Subjudul:** "Ruang baca pribadimu untuk belajar bahasa Inggris lewat buku. Ketuk kata yang asing — artinya muncul dari halaman."
- **Tombol:** "Buat ruang baca" (utama, ke `/register`) dan "Jelajahi ruang baca" (sekunder).
- **Latar:** gambar diam ruang baca (`LobbyStill`, AVIF/WebP, di-preload sebagai LCP), digelapkan oleh gradien agar teks terbaca.
- **Desktop (≥ 1024 px):**
  - teks di kiri, buku 3D di kanan;
  - setelah halaman siap dan perangkat memenuhi syarat (§4.3), ruang 3D asli menggantikan gambar diam secara halus, dengan kamera bergeser pelan tanpa interaksi.
- **HP (< 1024 px):** urutan dari atas: gambar diam ruang baca → halaman buku datar (menumpang sedikit ke gambar) → judul, subjudul, dua tombol.

### 3.3 Demo buku (`BookDemo`)
**Isi:**
- kepala halaman "Pride and Prejudice", huruf awal besar, nomor halaman;
- desktop: dua halaman (kiri kalimat pembuka, kanan lanjutan paragraf);
- HP: satu halaman.

**Kata yang bisa diketuk:**
- 3–5 kata dengan garis titik-titik, misalnya *acknowledged*, *fortune*, *neighbourhood*;
- berupa `<button>` dengan `aria-expanded`;
- saat aktif, kata menyala mint dan kotak arti tampil;
- satu kata aktif dalam satu waktu; mengetuk kata yang sama lagi menutupnya;
- *acknowledged* sudah aktif saat halaman dibuka, supaya demo langsung terlihat.

**Kotak arti:**
- isinya kata, kelas kata, arti, dan baris kredit sumber (sama seperti popup aplikasi);
- tombol "+ Simpan ke kosakata" mengarah ke `/register`;
- kotak memakai `aria-live="polite"`.

**Desktop 3D (CSS):**
- sampul kain marun dan punggung buku;
- tumpukan tepi halaman;
- halaman melengkung ke lipatan, dengan bayangan;
- tekstur kertas (SVG noise inline);
- cahaya lampu hangat dan pita pembatas;
- buku miring mengikuti kursor lewat variabel CSS, diperbarui per `requestAnimationFrame`;
- kotak arti "terangkat" dari halaman dengan garis tipis ke katanya.

**HP:** halaman datar bertekstur dengan bayangan tebal halaman. Kotak arti tampil di bawah paragraf.

**Gerak:**
- 3D, miring ikut kursor, dan animasi melayang hanya aktif di `@media (min-width: 1024px) and (prefers-reduced-motion: no-preference)`;
- di luar itu, buku tampil datar;
- hanya `transform` dan `opacity` yang dianimasikan, dengan easing `cubic-bezier(0.22, 0.8, 0.24, 1)`.

### 3.4 Mode jelajah (`RoomExplorer`)

**Masuk dan keluar:**
- tombol "Jelajahi ruang baca" menyingkirkan judul dan buku (memudar dan bergeser);
- latar digelapkan lebih tipis;
- ruang 3D menjadi interaktif: seret/geser untuk memutar, roda atau cubit untuk mendekat, panah keyboard saat kanvas fokus;
- "← Kembali" atau Esc mengembalikan hero, lalu fokus kembali ke tombol "Jelajahi".

**Petunjuk dan tombol:**
- teks petunjuk: desktop "Seret untuk memutar ruangan · gulir untuk mendekat", HP "Geser untuk memutar";
- tombol "Buat ruang bacamu" tetap terlihat di pojok.

**Titik label khusus landing:**

| Titik | Label |
|---|---|
| Rak | "Rak Saya — buku EPUB-mu tersusun di sini." |
| Meja tulis | "Kosakata dari bacaan, siap diulang." |
| Kursi baca | "Lanjutkan bab terakhirmu." |
| Papan gabus | "Sorotan & kartu kutipan." |

Titik hanya menampilkan label dan tidak membuka fitur. Di HP, label cukup nama tempatnya.

**Di HP:**
- tombol berbunyi "Jelajahi ruang baca (±N MB)", dengan N diukur saat plan dikerjakan dari ukuran chunk 3D + model;
- selama memuat tampil "Menyiapkan ruang baca…".

**Kalau gagal:**
- WebGL tidak ada atau gagal: tampil pesan "Ruang 3D tidak bisa dibuka di perangkat ini.", lalu hero kembali dengan gambar diam;
- "kurangi gerakan": mode jelajah tetap bisa dibuka, tetapi tanpa geser kamera otomatis dan tanpa transisi.

### 3.5 Cara kerjanya
Tiga langkah bernomor:
1. **Bawa EPUB-mu.** Buku asli, bukan versi yang disederhanakan.
2. **Ketuk kata yang asing.** Arti muncul di halaman tanpa meninggalkan bacaan.
3. **Kata itu jadi kartu ulasan.** Kamu ulang sampai melekat.

### 3.6 Tiga fitur
Setiap fitur punya judul, dua kalimat, dan ilustrasi kecil dari HTML/CSS. Ilustrasi itu tiruan UI, bukan screenshot.
- **Ketuk kata → arti:** arti dari tiga sumber (Wiktionary, WordNet Bahasa, arti buatan AI), langsung di halaman.
- **Kosakata dari bacaan:** kata yang kamu simpan menjadi kartu ulasan lengkap dengan kalimat aslinya.
- **Kebiasaan & kutipan:** target baca harian, rekap, sorotan, dan kartu kutipan untuk dibagikan.

### 3.7 Belum punya EPUB?
- Satu paragraf: buku klasik berbahasa Inggris tersedia legal dan gratis di Standard Ebooks dan Project Gutenberg, hanya berupa link teks (tanpa logo).
- Satu kalimat kecil: "Glosa tidak berafiliasi dengan situs-situs tersebut."

### 3.8 Tanya jawab
Memakai `<details>`/`<summary>`, tanpa JavaScript:
- File apa yang bisa dibaca? (EPUB)
- Bisa dipakai di HP? (Ya: dari peramban, dan bisa dipasang sebagai aplikasi/PWA.)
- Apakah bukuku dilihat orang lain? (Tidak. Hanya kamu yang bisa membacanya. Lihat Privasi.)
- Apa arti "glosa"? (Catatan arti di pinggir halaman, seperti yang dulu ditulis pembaca di naskah.)
- Kenapa buku asli, bukan versi sederhana? (Kalimat aslinya; kamu belajar bahasa seperti yang benar-benar dipakai.)

Jawaban akhir ditulis di plan, dan setiap klaimnya harus benar terhadap aplikasi saat itu.

### 3.9 Penutup dan footer
**Penutup:** latar ruang baca (gambar diam), kalimat "Ruang bacamu sudah menunggu.", tombol "Buat ruang baca".

**Footer:**
- link Privasi (`/privacy`), Ketentuan (`/terms`), dan kontak (`mailto:LEGAL_CONTACT_EMAIL`);
- baris kredit "Model 3D: KayKit oleh Kay Lousberg (CC0)" dan "Arti kamus: Wiktionary (CC BY-SA 4.0), WordNet Bahasa (MIT)";
- © tahun berjalan, Glosa.

## 4. Arsitektur

### 4.1 Berkas
- `src/routes/index.tsx`:
  - `beforeLoad` tetap: pengguna yang sudah masuk dialihkan oleh `guestRedirect`;
  - komponen menjadi `<LandingPage />`;
  - `head` ditambah meta Open Graph (`og:title`, `og:description`, `og:image`, `og:url`, `twitter:card`) dan preload gambar diam.
- `src/components/landing/` (baru):
  - `LandingPage.tsx` menyusun bagian;
  - `LandingHero.tsx`;
  - `BookDemo.tsx`;
  - `landing-demo.ts`: data statis teks + arti + sumber;
  - `RoomExplorer.tsx`;
  - `landing-hotspots.ts`: titik dan label;
  - `HowItWorks.tsx`, `FeatureTrio.tsx`, `GetEpub.tsx`, `Faq.tsx`, `ClosingCta.tsx`, `LandingFooter.tsx`;
  - tes `*.test.tsx` di sebelah masing-masing berkas.
- CSS landing ditaruh di `src/styles.css` dalam blok berawalan `.landing-`, mengikuti pola berkas itu.
- `public/og-landing.jpg` (1200×630): gambar ruang baca + judul, dibuat sekali, ditulis langkahnya di plan.
- `src/routes/privacy.tsx` dan `src/routes/terms.tsx`: teks diperbarui (§6).

### 4.2 Data demo (`landing-demo.ts`)
- Paragraf disimpan sebagai potongan: `Array<string | { word: string; id: string }>`.
- Arti disimpan sebagai `Record<id, { lemma; pos; senses: Array<string>; sources: Array<"wiktionary" | "wordnet" | "ai"> }>`.
- Arti disalin dari kamus Glosa pada saat plan dikerjakan, dengan sumber yang benar.
- Baris kredit memakai komponen/format yang sama dengan popup arti di pembaca. Bila komponen kreditnya bisa dipakai ulang, pakai ulang.

### 4.3 Memuat 3D
- `RoomExplorer` memuat ruang 3D lewat `import()`. Ia memakai ulang `LobbyScene`/`LobbyCanvas` dengan konfigurasi tamu:
  - tanpa data pengguna;
  - `signals` netral, rak berisi warna contoh;
  - karakter di posisi bawaan;
  - `hotspots` dari `landing-hotspots.ts`, dengan `onActivate` hanya menampilkan label.
- Bila `LobbyScene` menarik modul yang bergantung pada data member, plan memisahkan bagian 3D murni (stage/canvas) dari bagian member, tanpa mengubah perilaku ruang baca member.
- **Desktop otomatis**, dimuat setelah `requestIdleCallback` (atau `load` + jeda) hanya bila semua syarat terpenuhi:
  - lebar ≥ 1024 px;
  - tanpa `prefers-reduced-motion: reduce`;
  - tanpa `navigator.connection.saveData`;
  - deteksi kualitas yang ada di ruang baca tidak memilih mode diam.
- Dalam mode otomatis, kanvas tidak menerima input dan kamera bergeser pelan bolak-balik. Tombol "Jelajahi" membuka kendali.
- **HP:** tidak ada `import()` 3D sebelum "Jelajahi" diketuk.
- Gambar diam tetap di bawah kanvas sampai kanvas melaporkan siap (`onReady`), lalu kanvas memudar masuk (opacity 400 ms).
- Saat tab tersembunyi atau kanvas di luar layar, render berhenti (`paused`), sama seperti ruang baca.

### 4.4 Batas performa
- Muatan awal `/` tidak berisi three.js, chunk stage 3D, atau file `.glb`.
- LCP = gambar diam AVIF yang di-preload, dengan `fetchpriority="high"`.
- Font memakai fontsource yang sudah ada, tanpa font baru.
- Tidak ada dependensi npm baru.

## 5. Aksesibilitas
- Kata demo berupa tombol dengan nama yang jelas, dan kotak arti dibacakan (`aria-live`).
- Mode jelajah:
  - "Jelajahi" dan "Kembali" adalah tombol;
  - Esc menutup;
  - fokus dipindah ke "Kembali" saat masuk dan dikembalikan saat keluar;
  - kanvas punya label "Ruang baca 3D, bisa diputar".
- Setiap tombol dan link punya `:focus-visible` yang terlihat.
- Gambar dekoratif memakai `alt=""`, dan judul serta teks berupa teks sungguhan.
- Kontras teks di atas gambar dijaga oleh gradien gelap, minimal AA.

## 6. Hukum dan privasi

### 6.1 Landing page
- Tanpa cookie, pelacak, analitik pihak ketiga, atau font/aset dari CDN luar.
- Tanpa permintaan ke server untuk demo.
- Teks demo domain publik, arti demo dengan kredit sumber.
- Standard Ebooks dan Gutenberg hanya berupa link teks plus kalimat "tidak berafiliasi".
- Kredit model 3D (CC0, sukarela tetapi sopan) dan kredit kamus di footer.
- Tanpa klaim mutlak ("100%", "pasti lancar"), testimoni, atau angka.

### 6.2 Privasi (`privacy.tsx`), tambahan
- **Arti buatan AI:**
  - sebagian arti kamus dibuat sekali oleh AI secara offline, lalu disimpan;
  - kata yang kamu ketuk dicari di kamus Glosa sendiri dan tidak dikirim ke layanan AI saat itu;
  - kata yang belum punya arti dicatat tanpa identitas (hanya katanya), dan daftar kata itu sesekali dikirim ke Anthropic untuk melengkapi kamus.
- **Landing page:** halaman depan tidak memakai cookie, pelacak, atau analitik.
- **Hakmu (UU PDP, UU 27/2022):** akses, koreksi, dan hapus data. Caranya lewat Pengaturan (hapus akun) atau email kontak. Kami menanggapi dalam waktu yang wajar.
- **Anak:** pengguna di bawah 18 tahun memakai Glosa dengan izin orang tua/wali.
- Tanggal "diperbarui" diganti.

### 6.3 Ketentuan (`terms.tsx`), tambahan
- **Apa adanya:**
  - Glosa disediakan apa adanya;
  - arti kamus, termasuk arti buatan AI, bisa keliru dan bukan jaminan ketepatan;
  - jangan memakainya untuk keperluan yang menuntut terjemahan resmi.
- **Batasan tanggung jawab:** sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung akibat pemakaian layanan.
- **Usia:** di bawah 18 tahun dengan izin orang tua/wali.
- **Kartu kutipan dan sorotan:** kamu bertanggung jawab atas yang kamu bagikan. Bagikan cuplikan pendek dengan menyebut judul dan penulis.
- **Laporan hak cipta:** kirim ke email kontak dengan isi:
  - identitas pelapor dan bukti hak;
  - judul karya;
  - alasan.

  Kami menghapus file yang terbukti melanggar dan dapat menutup akun pelanggar berulang.
- **Penghentian:** kami dapat menangguhkan atau menutup akun yang melanggar ketentuan.
- **Hukum yang berlaku:** hukum Republik Indonesia.
- Tanggal "diperbarui" diganti. Pengguna lama diberi tahu sesuai butir "Perubahan layanan" yang sudah ada. Cara pemberitahuannya diputuskan di plan, misalnya catatan di aplikasi.

### 6.4 Di luar kode (tugas pemilik)
- Mengganti `LEGAL_CONTACT_EMAIL` (`halo@glosa.app`, placeholder) dengan alamat sungguhan di glos-a.tech sebelum produksi.
- Meminta orang yang paham hukum Indonesia (terutama UU PDP) membaca Privasi dan Ketentuan sebelum produksi. Teks di desain ini bukan nasihat hukum.

## 7. Pengujian

### 7.1 Unit (vitest, dari PowerShell)
- **`BookDemo`:**
  - *acknowledged* aktif di awal;
  - mengetuk kata lain menampilkan artinya dan menutup yang lama;
  - mengetuk kata yang sama menutupnya;
  - Enter/Space bekerja;
  - `aria-expanded` benar;
  - link "Simpan" mengarah ke `/register`.
- **`landing-demo.ts`:** setiap kata yang bisa diketuk punya arti, ≥ 1 sense, dan ≥ 1 sumber yang dikenal.
- **`RoomExplorer`** (loader di-mock):
  - masuk → "Menyiapkan…" → siap;
  - Kembali/Esc mengembalikan fokus ke "Jelajahi";
  - loader gagal → pesan galat dan hero kembali.
- **Syarat muat otomatis desktop** (fungsi murni): lebar, reduced motion, save-data, dan kualitas menentukan ya/tidak.
- **`LandingPage`:** link "Masuk", "Daftar", "Buat ruang baca", Privasi, dan Ketentuan ada dengan `href` yang benar. Tidak ada kata "gratis" yang merujuk ke Glosa.
- `wording.test.ts` tetap hijau.

### 7.2 E2E (Playwright, paling banyak `--workers=2`)
- **Tamu desktop dan HP:**
  - landing tampil;
  - mengetuk *fortune* menampilkan artinya;
  - "Buat ruang baca" → `/register`, "Masuk" → `/login`.
- Pengguna yang sudah masuk membuka `/` lalu dialihkan ke ruang baca (perilaku lama tetap).
- **HP:**
  - tidak ada permintaan `.glb` atau chunk stage 3D sebelum "Jelajahi" diketuk;
  - setelah diketuk, kanvas muncul;
  - "Kembali" menutupnya.
- **Desktop + `reducedMotion: 'reduce'`:** buku tanpa transform 3D, dan tidak ada muat 3D otomatis.
- Footer: halaman Privasi dan Ketentuan terbuka dan memuat bagian baru (AI, UU PDP, hukum yang berlaku).

### 7.3 Cek manual pemilik
- Hero di HP pemilik: cepat dan halaman buku bisa diketuk.
- "Jelajahi" di HP: ukuran yang disebut masuk akal, dan ruangan bisa diputar.
- Desktop: ruang 3D muncul halus di belakang, buku miring mengikuti kursor.
- Pratinjau link di WhatsApp menampilkan `og-landing.jpg`.

## 8. Di luar cakupan
- Harga atau paket, testimoni, statistik, blog, dan multi-bahasa.
- Banner cookie, karena tidak ada cookie atau pelacak di landing.
- Analitik pengunjung. Bila nanti diinginkan, perlu spec sendiri yang memperbarui Privasi lebih dulu.
- Mengganti alamat email kontak dan pemeriksaan hukum profesional (§6.4).
