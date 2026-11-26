# Glosa: Landing Page: Demo Halaman Baca: Desain

Tanggal: 2026-11-26
Mengganti bagian dari `2026-11-21-landing-page-design.md`: keputusan 3, 4, dan 6 serta §3.3 (demo buku). Bagian lain spec itu tetap berlaku.
Mockup yang dipilih pemilik: `.superpowers/brainstorm/1451-1795679557/content/hero-reader-layout.html`, **pilihan A**.

## 1. Ringkasan

Buku 3D dari CSS di hero landing diganti dengan **tiruan setia halaman baca aplikasi**. Pengunjung langsung mencoba MVP Glosa:
- ketuk kata untuk melihat artinya;
- simpan kata;
- sorot teks dan buat kartu kutipan;
- pindah halaman;
- ubah tampilan.

Semua dengan komponen reader yang sama seperti di aplikasi. Alasannya: buku 3D menarik, tetapi tidak menunjukkan seperti apa membaca di Glosa. Halaman baca yang asli lebih jujur dan lebih meyakinkan.

## 2. Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | **Tiruan setia**: dirangkai dari komponen reader asli dengan teks dan arti statis. Bukan foliate-js sungguhan, bukan video. | Tampilan identik dengan aplikasi, ringan, tanpa server. Bila reader berubah, landing ikut berubah. |
| 2 | **Layout A**: jendela baca menggantikan buku di samping judul (desktop). Di HP: judul di atas, jendela baca selebar layar di bawah. Ruang 3D di belakang hero dan tombol "Jelajahi" tetap. | Judul dan CTA tetap di atas lipatan. Perubahan paling sedikit. |
| 3 | **Semua kata bisa diketuk.** Arti seluruh kata di teks demo diambil sekali dari kamus asli lewat script, lalu disimpan sebagai JSON statis. | Rasanya persis seperti aplikasi. |
| 4 | **Interaksi yang bisa dicoba:** ketuk kata, Simpan kata, pilih teks → Sorot/Catatan/Salin/Bagikan (kartu kutipan), pindah halaman, pengaturan tampilan. Daftar isi dan bookmark tampil tetapi nonaktif. | Pilihan pemilik. |
| 5 | **Tidak ada yang disimpan ke mana pun.** Setelah aksi pertama muncul ajakan halus di bawah jendela: "2 kata tersimpan · 1 sorotan — Buat ruang baca untuk menyimpannya." | Pilihan pemilik. Tanpa alur impor dan tanpa teks privasi tambahan. |
| 6 | **Demo tetap tanpa server** (keputusan 11 spec lama tetap berlaku). | Kata pengunjung tidak dikirim ke mana pun. Teks Privasi yang ada tetap benar. |

## 3. Jendela baca (`ReaderDemo`)

### 3.1 Isi

- **Toolbar:** `ReaderToolbar` asli, berisi kembali, judul *Pride and Prejudice*, daftar isi, Aa, dan bookmark.
  - Tombol kembali, daftar isi, dan bookmark nonaktif.
  - Aa membuka pengaturan.
- **Halaman:** awal Bab 1 *Pride and Prejudice* (±3 halaman, teks dari Standard Ebooks, domain publik), dengan tema default sepia.
- **Footer:** `ReaderFooter` asli ("Bab 1 · n% · … lagi di bab ini"). Persentase dan sisa waktu dihitung dari jumlah kata sebenarnya: posisi di teks demo terhadap panjang Bab 1 dan seluruh buku.
- **Ajakan:** muncul di bawah jendela setelah aksi pertama (Simpan, Sorot, atau Catatan).
  - Isinya menghitung kata tersimpan dan sorotan, dengan link "Buat ruang baca" ke `/register`.
  - Isinya hilang saat halaman ditutup.

### 3.2 Interaksi

- **Ketuk kata apa saja:** `WordPopup` asli terbuka dengan arti, frasa, dan baris kredit sumber.
  - **Simpan** bekerja; kata yang tersimpan ditandai seperti di aplikasi.
  - Frasa dikenali dengan aturan yang sama (memakai kata-kata berikutnya).
- **Pilih teks:** `SelectionMenu` asli muncul, dengan empat aksi:
  - **Sorot** memberi warna. Mengetuk sorotan membuka `AnnotationPopup` (ganti warna, catatan, hapus, arti, bagikan).
  - **Catatan** membuka `NoteEditor`.
  - **Salin** menyalin ke clipboard.
  - **Bagikan** membuka `QuoteCardDialog` asli. Kartu bisa diunduh atau dibagikan lewat Web Share bila tersedia. Sampul memakai sampul Standard Ebooks (CC0), disajikan dari server sendiri.
- **Pindah halaman:** ketuk tepi halaman, geser, atau tombol panah, dengan aturan dari `reader-input.ts` (`tapAction`, `swipeVelocity`, `keyMove`). Footer ikut berubah.
- **Pengaturan:** `ReaderSettingsPanel` asli, dengan opsi berikut:
  - huruf, ukuran huruf, spasi baris, margin, tema, rata, dan pemenggalan;
  - mode halaman atau gulir.

  Opsi "dua halaman" disembunyikan karena jendelanya kecil. Pengaturan hanya mengubah jendela demo dan tidak disimpan.
- **Pembukaan:** di desktop, kotak arti "acknowledged" langsung terbuka sebagai contoh. Di HP, petunjuk kecil "Ketuk kata mana saja" tampil sampai ketukan pertama.

## 4. Arsitektur

### 4.1 Berkas

| Berkas | Isi |
|---|---|
| `src/components/landing/ReaderDemo.tsx` (baru) | Merangkai toolbar, halaman, footer, popup, panel, dan ajakan. Memegang keadaan demo di memori: kata tersimpan, sorotan, catatan, halaman, dan pengaturan. |
| `src/components/landing/demo-page.tsx` (baru) | Teks sebagai DOM biasa (bukan iframe). Mode halaman memakai kolom CSS yang digeser per halaman; mode gulir memakai satu kolom yang di-scroll. Sorotan disimpan sebagai rentang `{ paragraf, awal, akhir, warna }` dan dirender sebagai `<mark>`. |
| `src/components/landing/demo-text.ts` (baru) | Paragraf Bab 1 beserta angka jumlah kata Bab 1 dan seluruh buku untuk progres. |
| `src/components/landing/use-demo-lookup.ts` (baru) | Mengembalikan `WordLookupState` (tipe yang sama dengan `useWordLookup`) dari `landing-glosses.json`, yang dimuat lewat dynamic import. |
| `src/components/landing/landing-glosses.json` (baru, hasil script) | Jawaban `lookup_word` untuk setiap kata di teks demo beserta kata-kata sesudahnya. |
| `scripts/build-landing-glosses.ts` (baru) | Script sekali jalan. Memanggil RPC `lookup_word` asli di database dev untuk setiap kata di `demo-text.ts`, lalu menulis JSON. Dijalankan ulang bila kamus berubah. |
| `public/landing/pride-and-prejudice-cover.jpg` (baru) | Sampul untuk kartu kutipan. |
| `ReaderSettingsPanel.tsx`, `ReaderToolbar.tsx` | Props opsional baru: sembunyikan opsi "dua halaman"; nonaktifkan tombol tertentu. Tanpa props itu, perilaku di aplikasi tidak berubah. |
| `LandingHero.tsx`, `styles.css` | `BookDemo` diganti `ReaderDemo`; CSS jendela baca. |
| Dihapus | `BookDemo.tsx` (+ tes), `use-book-tilt.ts`, `landing-demo.ts` (+ tes), CSS `.landing-book*`. `WordCredit` tetap. |

### 4.2 Logika yang dipakai ulang

- **Kata yang diketuk:** `wordAt`, `sentenceAround`, dan `nextWords` (`src/lib/words/word-at.ts`), dipanggil dengan `document` halaman.
- **Seleksi:** `selectedRange` dan `rectAt` (`src/lib/annotations/selection.ts`).
- **Pindah halaman:** `tapAction`, `swipeVelocity`, dan `keyMove` (`src/components/reader/reader-input.ts`).
- **Pengaturan:** tipe dan batas dari `src/lib/reader-settings.ts`. Pemetaan pengaturan ke CSS mengikuti cara reader menerapkannya.
- **Kartu kutipan:** `QuoteCardDialog` dengan props `lookup` diisi pencarian demo, dan `loadCover` memuat sampul lokal.

### 4.3 Muatan awal

- Aturan lama tetap berlaku: tanpa three.js, `stage.ts`, Room3D, atau `.glb`.
- `landing-glosses.json` dimuat setelah halaman tampil, lewat dynamic import.
- `QuoteCardDialog` (kanvas, font kartu) dan sampul baru dimuat saat Bagikan diketuk.
- Demo tidak mengimpor `lookup.ts` atau server function apa pun. Ia hanya mengimpor tipe.

## 5. Kegagalan

| Keadaan | Perilaku |
|---|---|
| `landing-glosses.json` gagal dimuat (offline, jaringan) | `WordPopup` menampilkan keadaan "gagal" dengan Coba lagi. Coba lagi memuat ulang JSON. |
| Kata tidak ada di data | Keadaan "belum ada arti" seperti di aplikasi. Tes menjaga agar ini tidak terjadi untuk teks demo. |
| `QuoteCardDialog` atau sampul gagal dimuat | Pesan singkat "Kartu kutipan tidak bisa dibuka". Demo tetap berjalan. |
| Clipboard ditolak | Pesan singkat, tanpa error. |
| `prefers-reduced-motion` | Pindah halaman tanpa animasi. |

## 6. Aksesibilitas

- Jendela baca adalah region berlabel "Contoh halaman baca". Halaman bisa difokus, dan panah kiri/kanan membalik halaman.
- Pengaturan, Simpan, popup, dan menu seleksi bisa dipakai dengan keyboard, sama seperti di aplikasi.
- Kata satu per satu tidak bisa difokus, sama seperti di aplikasi. Kotak arti contoh yang terbuka di awal (desktop) terbaca pembaca layar.

## 7. Pengujian

### 7.1 Unit (vitest, dari PowerShell)

- Setiap kata di `demo-text.ts`, beserta kata-kata sesudahnya, punya entri di `landing-glosses.json`.
- `use-demo-lookup`: keadaan loading, sukses, gagal, dan coba lagi.
- Render sorotan: pemisahan rentang, sorotan bertumpuk, dan hapus.
- Perhitungan halaman dan progres footer.
- Ajakan menghitung kata dan sorotan dengan benar.
- Props baru `ReaderSettingsPanel` dan `ReaderToolbar`: tanpa props itu, tes lama tetap hijau.

### 7.2 E2E (Playwright, desktop + HP, paling banyak `--workers=2`)

- Ketuk kata → arti tampil → Simpan → ajakan tampil.
- Pilih teks → Sorot → tanda warna tampil.
- Bagikan → kartu kutipan terbuka.
- Pindah halaman → footer berubah.
- Ganti tema → halaman berubah.
- Tidak ada permintaan server function (`/_serverFn`) selama demo.
- Muatan awal `/` tanpa three.js, `.glb`, Room3D, maupun chunk kartu kutipan.

### 7.3 Cek visual

Screenshot desktop (1440×900) dan HP (390×844) sebelum selesai, termasuk kotak arti, menu seleksi, dan panel pengaturan.

## 8. Di luar cakupan

- Membawa kata atau sorotan demo ke akun setelah daftar.
- foliate-js atau EPUB sungguhan di landing.
- Daftar isi dan bookmark yang berfungsi.
- Teks Privasi tidak berubah. "Contoh buku di sana berjalan di peramban tanpa mengirim data bacaanmu ke server kami" tetap benar.
