# Tahap 3H: ruang studi gotik — desain

Tanggal: 2026-12-04 · Cabang: `tahap-3h-ruang-studi-gotik`

Rujukan visual: [mockups/ruang-studi-gotik.html](mockups/ruang-studi-gotik.html) (mockup 3D v3 yang disetujui pemilik).

Spec yang diubah:
- [3F ruang baca pribadi](2026-11-07-tahap-3f-ruang-baca-pribadi-design.md): keputusan 9 dan 10, §3, §4A.
- [3G ketuk dulu, baru nama](2026-11-20-tahap-3g-ketuk-nama-design.md): §3.7.
- [3C toko](2026-11-06-tahap-3c-toko-lobi-design.md): disembunyikan.
- [3E kilas balik](2026-11-07-tahap-3e-kartu-ulasan-kilas-balik-design.md): gelembung dihapus.

## 1. Tujuan

Pemilik merasa ruang baca sekarang terlalu banyak yang harus diklik: 18 hotspot, termasuk 8 rak genre. Gelembung "Kilas balik … sudah siap" di awal bulan juga terasa mengganggu.

Tahap 3H mengganti ruangan dengan **ruang studi gotik dua lantai**. Ruangannya padat tapi kaya suasana, dan hanya **4 benda yang bisa dipakai**. Fitur yang tadinya tersebar di ruangan pindah ke halaman yang sudah ada.

Gaya: perpustakaan sihir buatan sendiri, dibangun dari ilustrasi kiriman pemilik (ruang alkemis, diorama isometrik, perpustakaan gotik bermezanin, observatorium berkubah kaca). Tidak ada nama, lambang, atau tokoh dari karya lain.

Tabel, fungsi server, dan data tidak berubah. Yang berubah adalah adegan 3D, isi ruangan, beberapa halaman (tab baru), dan alur di sekitar ruangan.

## 2. Keputusan pemilik (2026-12-04)

| # | Keputusan | Alasan |
|---|---|---|
| 1 | **Ruang padat dengan 4 benda yang bisa dipakai** (Rak buku, Kursi baca, Meja tulis, Peta bintang). Rak per genre dihapus. | Terlalu banyak yang diklik; aplikasi harus lebih sederhana. |
| 2 | Tetap ruang pribadi **tanpa NPC**; hanya tata ruangnya yang berubah. | Konsep 3F tetap. |
| 3 | **Ruang studi gotik dua lantai** dari ilustrasi pemilik (mockup v1). Konsep menara bundar ditolak. | Pilihan pemilik. |
| 4 | **Lantai 2 dimaksimalkan** jadi balkon bentuk L (mockup v2). | Permintaan pemilik. |
| 5 | **Tampilan luar** hanya untuk animasi masuk sekali, jendela yang menampilkan dunia luar, dan dasar diorama berupa pulau melayang (mockup v3). | Suasana bertambah tanpa langkah tambahan di pemakaian harian. |
| 6 | **Toko dekorasi disembunyikan**, bukan dihapus. | Pemilik ingin toko baru yang barangnya sangat *rewarding*, dengan interaksi yang membuat pembelian terasa layak. |
| 7 | **Sorotan menjadi tab di Kosakata** ("Kata / Sorotan"). | Satu tempat untuk hasil membaca. |
| 8 | **Gelembung kilas balik dihapus.** Kilas balik digabung ke Kebiasaan; bintang di peta = hari membaca bulan ini. | Gelembung mengganggu; bintang memberi tahu tanpa kata. |
| 9 | **Revisi prinsip 3F no. 9 dan 10 (pilihan A):** hiasan dan gerak suasana boleh, dengan aturan §3.6. | Mockup yang disetujui penuh hiasan dan gerak suasana. |

## 3. Ruangan

### 3.1 Bentuk dan kamera

- Diorama isometrik berupa potongan bangunan dengan dua dinding: belakang dan kiri. Lantai dalamnya 8 × 8 m, tinggi dinding 8,4 m, dan lantai 2 (balkon) berada di ketinggian 4 m.
- Kamera ortografis isometrik dengan **sudut tetap** seperti ruang baca sekarang (`CAMERA_OFFSET`, tidak bisa diputar). Pemakai bisa memperbesar, dan menggeser saat diperbesar.
- **Seluruh ruangan terlihat dalam satu layar**, juga di HP tegak. Ruangan dua lantai cocok untuk layar tegak. Aturan ini menggantikan 3G §3.7 (ruangan besar yang digeser di HP tegak).
- Bangunan berdiri di atas **pulau rumput melayang**: tanah berlapis, pohon, semak, bunga, jalan setapak, dan lampu taman. Awan mengambang di sekitar dan di bawahnya.

### 3.2 Lantai bawah

| Tempat | Isi |
|---|---|
| Dinding belakang | Rak tinggi dengan tangga geser (**Rak buku**). Perapian batu di sudut belakang kiri, dengan jam dan cerobong naik ke atap. |
| Dinding kiri | Dua jendela gotik tinggi dengan kaca timah dan sinar cahaya; **Meja tulis** di dekat jendela. |
| Tengah | Karpet, **Kursi baca** berlengan di depan perapian dengan meja kecil. |
| Kanan | Tangga lurus ke balkon; rak di bawah sayap kanan balkon. |
| Hiasan | Globe, kucing, botol ramuan, dan lampu gantung lilin. |

### 3.3 Lantai 2: balkon bentuk L

| Sayap | Isi |
|---|---|
| Belakang (kanan) | **Galeri buku selesai**: sampai 6 sampul terakhir menghadap depan, ditambah punggung buku di rak galeri. Ada bangku baca di bawah jendela bulat, dan lentera. |
| Kiri | **Pojok observatorium**: teleskop yang mengarah ke jendela mawar, bola armila, dan meja peta bintang dengan lilin. |
| Cerobong | **Peta bintang** tergantung di cerobong, di atas perapian. Inilah benda Kebiasaan. |

Galeri hanya menampilkan data dan tidak bisa diklik. Buku selesai dibuka lewat saringan "Selesai" di Rak Saya.

### 3.4 Benda yang bisa dipakai

Ada 4 hotspot. Daftar `HotspotId` lama (18 ID) diganti seluruhnya.

| Benda | ID | Membuka | Baris status di kartu nama (3G §3.5) |
|---|---|---|---|
| Rak buku | `rak` | `/shelf` (Rak Saya) | jumlah buku, dan jumlah yang belum diberi genre bila ada |
| Kursi baca | `meja-baca` | buku terakhir (`/read/$bookId`); bila belum ada, petunjuk membaca seperti sekarang | judul dan persen bacaan |
| Meja tulis | `katalog` | `/vocabulary` (tab Kata) | jumlah kata dan jumlah sorotan |
| Peta bintang | `peta-bintang` | `/habits` (tab Kebiasaan) | hari membaca bulan ini |

- ID `meja-baca` dan `katalog` dipakai ulang supaya data perangkat (ingatan ruangan, petunjuk) tetap cocok. ID lama yang tidak dikenal di penyimpanan perangkat diabaikan.
- Peta bintang punya dua bagian yang bisa diketuk: peta di cerobong dan pojok observatorium. Cincin petunjuk lantai (3G) ada di lantai observatorium.
- Perilaku ketuk mengikuti 3G: ketuk pertama memunculkan kartu nama, ketuk kedua atau **Buka** membuka tujuannya. Di desktop, nama muncul saat kursor di atas benda. Tombol tak terlihat untuk keyboard dan pembaca layar tetap ada.

### 3.5 Sinyal

| Sinyal | Keadaan | Sumber |
|---|---|---|
| Api perapian | bara / kecil / besar menurut hari baca dalam 7 hari (sama dengan 3F §3.6) | kebiasaan baca 3B |
| Lilin dan lampu di meja tulis | menyala terang bila ada kata tersimpan yang bertemu lagi sejak Kosakata terakhir dibuka; selain itu redup | sama dengan lampu meja 3F |
| Bintang di peta | satu bintang emas untuk tiap hari membaca bulan ini. Bintang-bintang bulan itu membentuk **rasi** yang dihubungkan garis tipis. Bintang hari ini berkilau pelan bila hari ini sudah membaca. | hari baca 3B |
| Tumpukan buku di kaki rak | muncul bila ada buku tanpa genre (menggantikan tutup kotak paket) | jumlah troli |
| Isi rak dan galeri | punggung buku sebanyak jumlah buku (dibatasi), warna dari `coverHue`; galeri berisi sampul buku selesai | data rak |

Posisi 31 bintang tetap per tanggal, sehingga rasi tiap bulan berbeda menurut hari membacanya.

### 3.6 Hiasan dan gerak suasana (revisi prinsip 3F)

Keputusan 3F no. 9 dan 10 diganti dengan aturan berikut.

**Hiasan:**
- Hiasan **boleh**.
- Hiasan tidak bisa diklik, tidak menyala saat disentuh atau diarahkan kursor, dan tidak punya cincin.
- Hanya 4 benda di §3.4 yang memberi reaksi.

**Gerak suasana:**
- Gerak suasana **boleh**: api, lilin, asap cerobong, debu cahaya, awan, burung (pagi dan senja), kunang-kunang (senja dan malam), dan bendera di atap.
- Gerak harus pelan dan halus.
- Tidak boleh ada gerak "memanggil" seperti berkedip, melompat, atau berdenyut kuat.
- Gerak suasana **mati** pada `prefers-reduced-motion`, kualitas rendah, dan mode diam. Api dan lilin tetap menyala, tapi diam.

**Animasi respons dan sinyal** tetap seperti 3F: Anda berjalan dan berkegiatan, momen perubahan, dan peralihan popup.

### 3.7 Cahaya dan suasana

`daylight` (pagi 05–16, senja 16–19, malam 19–05) tetap dipakai. Tiap suasana mengatur:

| Bagian | Diatur per suasana |
|---|---|
| Ruangan | langit di jendela; sinar cahaya lewat jendela gotik; cahaya jendela mawar; api, lilin, dan lampu gantung |
| Luar | langit bergradasi dengan matahari atau bulan sabit; warna awan; cahaya bulan di malam hari; jendela menyala hangat di senja dan malam; cahaya jendela yang jatuh ke dinding |

### 3.8 Karakter Anda

> **Diubah 2026-12-05:** tokoh dewasa dan kontrol tokoh (WASD, joystick) ada di `2026-12-05-tahap-3h-tokoh-dewasa-dan-kontrol-design.md`. Bagian ini tetap berlaku kecuali yang diubah di sana.

- Anda berjalan **hanya di lantai bawah**, dibatasi perabot. Anda tidak naik tangga.
- Kegiatan (3F §4A.1, total paling lama ±1,5 detik):

| Hotspot | Kegiatan |
|---|---|
| `rak` | berjalan ke tangga geser, menjangkau ke atas, menarik satu buku |
| `meja-baca` | duduk di kursi baca, membuka buku |
| `katalog` | duduk di meja tulis, menulis |
| `peta-bintang` | berjalan ke kaki tangga dan menengadah; bintang di peta menyala bergantian sebentar |

- Aturan lompat (ketuk ulang), reduced-motion, mode diam, dan keyboard tetap seperti 3F §4A.1.

### 3.9 Momen perubahan

3F §4A.2 tetap berlaku dengan daftar baru:
- api membesar atau mengecil;
- lilin di meja tulis menyala;
- **bintang baru menyala** di peta (menggantikan daun tumbuh);
- **sampul baru masuk ke galeri** (menggantikan lemari);
- **tumpukan buku baru muncul** di kaki rak (menggantikan tutup kotak paket);
- **bulan berganti:** pada kunjungan pertama di bulan baru, rasi bulan lalu naik dan memudar ±1 detik, lalu peta kosong. Momen ini menggantikan gelembung "Kilas balik … sudah siap". Kilas balik bulan lalu ada di tab Kilas balik (§4.2).

## 4. Di luar ruangan

### 4.1 Animasi masuk

- Animasi diputar **sekali per perangkat**: saat ruang baca 3D pertama kali terlihat tanpa popup di atasnya. Penanda disimpan di perangkat dengan kunci yang punya versi, supaya bisa diputar lagi bila desainnya berubah.
- Urutan, total paling lama ±3 detik:
  1. bangunan terlihat dari luar ±0,6 detik;
  2. atap terangkat;
  3. dinding depan memudar;
  4. kamera meluncur ke potongan ruangan.
- Ketuk atau klik di mana saja, tombol keyboard apa pun, atau tombol **Lewati** (bisa difokus) langsung melompat ke akhir.
- Selama animasi, hotspot belum aktif.
- Animasi tidak diputar dan langsung dianggap sudah dilihat pada: reduced-motion, mode diam, kualitas "diam", dan WebGL gagal.
- Tidak ada fitur "lihat dari luar" di aplikasi (lihat §9).

### 4.2 Halaman yang berubah

| Halaman | Perubahan |
|---|---|
| Kosakata `/vocabulary` | Tab **Kata / Sorotan** (`?tab=sorotan`). Tab Sorotan memakai isi `/highlights` sekarang (saringan, Buka di buku, Buat kartu kutipan). |
| `/highlights` | Dialihkan ke `/vocabulary?tab=sorotan`, supaya tautan lama tetap jalan. |
| Kebiasaan `/habits` | Tab **Kebiasaan / Kilas balik** (`?tab=kilas-balik&periode=…`). Tab Kilas balik memakai `RecapPanel`, dengan periode terbaru sebagai bawaan. |
| `/recap?periode=X` | Dialihkan ke `/habits?tab=kilas-balik&periode=X`. |
| Rak Saya `/shelf` | Tombol + (unggah) dan penyimpanan sudah ada. Baru: bila ada buku tanpa genre, satu baris "N buku belum diberi genre · Atur" membuka alur pemilahan (`TrolleyPanel` dipindah dari ruang baca). Saringan "Selesai" tetap. |
| `/shop` | Dialihkan ke `/lobby` selama toko disembunyikan. |

### 4.3 Yang dihapus dari ruang baca

| Dihapus | Penggantinya |
|---|---|
| 8 rak genre, kotak paket (`troli`), laptop (`meja-admin`), tanaman, lemari kaca, katalog toko, papan gabus, pintu | §3.4 dan §4.2. Pengaturan ada di dock. |
| Perapian sebagai hotspot (Kilas balik) | hiasan dengan sinyal api; Kilas balik ada di tab Kebiasaan |
| Gelembung kilas balik (`recapBubbleFor`, `RecapBubbleNote`, kunci perangkatnya) | momen bulan berganti (§3.9) |
| `CorkboardPanel`, `AdminDeskCard`, popup pintu | tab Sorotan; + di Rak; dock |
| Denah ruangan (`LibraryMap`) | dengan 4 benda, denah tidak perlu. Tombol tak terlihat untuk keyboard dan pembaca layar tetap ada. |
| Kota di luar jendela (`skyline`) | langit dan bukit di kaca jendela |

`RecentBooks` (panel sudut di desktop), sapaan, catatan rak kosong, dan petunjuk membaca tetap ada.

### 4.4 Toko disembunyikan

- Tabel, fungsi server, katalog, dan perolehan koin **tetap jalan**. Saldo terus bertambah, sehingga siap dipakai saat toko baru dibuka.
- Yang disembunyikan:
  - saldo koin di bilah ruang baca;
  - baris "+N koin" di kartu selesai baca;
  - route `/shop` (dialihkan);
  - `ShopPanel`.
- Semua di belakang satu bendera `SHOP_ENABLED = false` di klien. Kode UI toko tetap ada di repo.
- Barang dekorasi 3D dan slot dekorasi **tidak** dibawa ke ruangan baru (`decor.ts` dan modelnya keluar dari adegan). Toko baru nanti merancang barang baru untuk ruangan ini.

## 5. Kualitas, gambar diam, kinerja

### 5.1 Tingkat kualitas

Tingkat kualitas tetap: tinggi, rendah, diam, dengan penurunan otomatis menurut FPS.
- **Rendah:** tanpa bayangan, tanpa gerak suasana, partikel dikurangi, lampu titik paling banyak 2.

### 5.2 Gambar diam

- Gambar diam dibuat ulang dari adegan baru: potongan ruangan, suasana malam, sinyal netral.
- Hotspot di atas gambar diam ada 4.
- Bila model atau WebGL gagal, ruangan tetap di mode diam tanpa pesan error. Ini sama dengan 3F §3.5.

### 5.3 Anggaran kinerja

- Lampu titik paling banyak 4 di kualitas tinggi. Cahaya lainnya diganti glow sprite atau warna emisif.
- Mesh statis digabung per material (`mergeGeometries` dari `three/addons`). Buku memakai instancing.
- Tekstur kanvas paling besar 1024 px. Tekstur yang berganti per suasana dilukis ulang hanya saat suasana berganti.
- Target: 60 fps di HP kelas menengah dan ≥ 30 fps di HP lama sebelum turun ke kualitas rendah. Dicek di harness dan di HP pemilik.
- Unduhan aset lebih kecil dari sekarang (§6).

## 6. Aset

- Ruangan, bangunan luar, dan pulau **dibuat lewat kode**: geometri sederhana dan tekstur kanvas, seperti mockup. Cara ini dipilih karena:
  - KayKit tidak punya perabot bergaya gotik;
  - hasil mockup sudah disetujui;
  - unduhannya hampir nol.
- Karakter Anda sudah dibuat lewat kode (`people.ts`) dan tetap dipakai.
- Ruangan baru tidak memakai model KayKit. Semua berkas `.glb`, `LICENSE.md`-nya, `models.ts`, dan `model-manifest.ts` dihapus, sehingga ruangan tidak lagi menunggu unduhan model.
- Thumbnail toko tetap ada bersama `ShopPanel`, yang tersembunyi.
- Tanpa dependensi npm baru.

## 7. Kode

Modul adegan di `src/components/lobby/scene/`:

| Status | Modul |
|---|---|
| Diganti | `room`, `furniture`, `furniture-builders`, `shelves`, `showcase` (jadi galeri), `plant` (jadi peta bintang), `layout` (4 hotspot, titik, volume pilih), `walk` (lantai bawah), `activities` (4 kegiatan), `people` (Anda saja) |
| Dihapus | `decor`, `skyline` |
| Baru | `exterior` (bangunan luar, pulau, awan, animasi masuk) dan `atmosphere` (gerak suasana, ikut kualitas dan reduced-motion) |
| Tetap | `stage`, `frame-loop`, `quality`, `picker`, `pick-volumes`, `projection`, `daylight`, `highlight`, `ring-spots`, `motion`, `moment`, `kit` |
| Dihapus juga | `models`, `model-manifest`, dan berkas `.glb` (§6) |

Komponen React:
- `LobbyStage.open()` menangani 4 ID.
- `lobbyHotspots`, `place-status`, `room-signals`, `room-memory`, `place-hint`, dan `HotspotLayer` mengikuti daftar baru.
- Popup `troli`, `meja-admin`, dan `papan` dihapus dari `LobbyStage`.

Route:
- tab di `vocabulary.tsx` dan `habits.tsx`;
- pengalihan di `highlights.tsx`, `recap.tsx`, dan `shop.tsx`.

## 8. Pengujian

**Unit:**
- tiap hotspot di dalam ruangan dan terproyeksi di dalam layar pada rasio HP tegak dan desktop;
- peta bintang: posisi tetap per tanggal; jumlah bintang sama dengan hari baca bulan ini; batas awal dan akhir bulan; bintang hari ini;
- momen bulan berganti dideteksi sekali;
- animasi masuk: diputar sekali; dilewati pada reduced-motion, mode diam, dan kualitas diam; ketuk atau tombol melompat ke akhir;
- gerak suasana mati pada reduced-motion dan kualitas rendah;
- hiasan tidak punya volume pilih;
- Anda tidak menembus perabot dan tidak naik ke balkon;
- ID lama di penyimpanan perangkat diabaikan;
- `SHOP_ENABLED = false` menyembunyikan saldo, baris koin, dan route toko;
- pengalihan `/highlights`, `/recap?periode=`, dan `/shop`.

**Harness tangkapan layar:** tiga suasana; desktop dan HP tegak; ruangan dan bangunan luar; tengah animasi masuk; gambar diam.

**E2E:**
- ruang baca 3D dengan 4 hotspot (kartu nama, Buka);
- Kursi baca membuka buku terakhir;
- Meja tulis membuka Kosakata, lalu tab Sorotan membuka buku di sorotan;
- Peta bintang membuka Kebiasaan, lalu tab Kilas balik;
- Rak membuka Rak Saya, termasuk baris "belum diberi genre · Atur";
- animasi masuk dilewati dengan tombol Lewati;
- E2E toko lama dilepas atau disesuaikan dengan pengalihan.

**Manual di HP pemilik:**
- kesan ruangan dan tampilan luar;
- animasi masuk di HP;
- kinerja di HP lama;
- suasana saat jam berganti;
- offline setelah kunjungan pertama.

## 9. Di luar 3H

- Toko baru dengan barang yang *rewarding* dan interaktif (brainstorming tersendiri).
- Fitur "lihat dari luar" atau memutar ulang animasi masuk dari Pengaturan.
- Anda naik ke balkon.
- Rasi bintang 2D di halaman Kebiasaan.
- Tampilan luar sebagai identitas di halaman depan atau layar loading.
- Tahap 4 (sosial): jendela dan papan pengumuman untuk pembaca lain perlu dirancang ulang di ruangan ini.

## 10. Urutan kerja dan titik cek

1. Kerangka adegan baru: ruangan, balkon, tangga, perabot, cahaya tiga suasana, di belakang kualitas yang ada.
2. Bangunan luar, pulau, gerak suasana, dan animasi masuk.
3. **Titik cek pemilik:** tangkapan layar tiga suasana di desktop dan HP, plus video atau tangkapan animasi masuk. Arah visual dikunci di sini.
4. Hotspot (4), volume pilih, kartu nama, cincin petunjuk, dan sinyal termasuk peta bintang.
5. Anda: jalan di lantai bawah, 4 kegiatan, momen perubahan termasuk bulan berganti.
6. Halaman: tab Sorotan, tab Kilas balik, baris Atur di Rak, pengalihan, dan toko disembunyikan. Hapus komponen dan modul yang tidak dipakai.
7. Gambar diam, mode diam, dan anggaran kinerja.
8. E2E dan verifikasi akhir.
