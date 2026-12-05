# Tahap 3H tambahan: tokoh Anda dewasa dan kontrol tokoh

Tanggal: 2026-12-05. Tambahan untuk spec `2026-12-04-tahap-3h-ruang-studi-gotik-design.md` (selanjutnya "spec 3H"). Lahir dari titik cek visual Task 8: pemilik menyetujui ruangan dan bangunan luar, lalu meminta tokoh yang lebih natural dan bisa dikendalikan.

Spec ini mengubah spec 3H §3.8. Bagian lain spec 3H tetap berlaku.

## 1. Keputusan pemilik

- Tokoh Anda dibuat **berproporsi dewasa, tetap lewat kode** (`people.ts`). Tanpa model `.glb`, tanpa dependensi baru.
- Kontrol: **W/A/S/D di desktop**, **joystick di HP**. Ketuk benda tetap bekerja seperti sekarang.
- Joystick **selalu tampil di pojok kiri bawah** ruang baca 3D di HP.
- Saat Anda berhenti di dekat salah satu dari 4 benda, **kartu nama benda itu muncul**. Popup tidak terbuka sendiri.
- Dikerjakan di 3H: Task 11 direvisi (tokoh dewasa), lalu task baru untuk kontrol, sebelum Task 12.
- Tidak termasuk: ketuk lantai untuk berjalan, tombol panah untuk tokoh, kamera yang selalu mengikuti.
- Posisi Anda setelah berhenti disimpan per sesi seperti sekarang (`useAndaSpot`, spec 1D §5.1).

## 2. Tokoh dewasa

### 2.1 Bentuk

| Bagian | Isi |
|---|---|
| Tinggi | ±1,70 m (sekarang 1,55 m); kepala ±1/7 tinggi |
| Badan | leher; dada lebih lebar dari pinggang; panggul |
| Lengan | lengan atas, siku, lengan bawah, tangan (blok kecil membulat) |
| Kaki | paha, lutut, betis, sepatu |
| Rambut | bervolume, pendek sampai sedang, menutup ubun-ubun dan belakang kepala |
| Pakaian | kardigan panjang sampai paha, warna hangat, di atas kaus berkerah; celana gelap |
| Wajah | mata dan alis saja; di layar tokoh hanya ±70 px tinggi |

- Penampilan netral; tidak menyiratkan jenis kelamin tertentu.
- Gaya tetap serasi dengan ruangan: bentuk sederhana bersudut lembut, bukan fotorealistis.
- Jumlah mesh tokoh ≤ 40 (bayangan aktif hanya di kualitas tinggi, seperti sekarang).

### 2.2 Gerak

- **Jalan:** lengan berayun berlawanan dengan kaki, siku sedikit menekuk, pinggul bergoyang sedikit, kepala tetap stabil.
- **Diam:** dada naik-turun pelan (napas, periode ±4 detik, ±1 cm), dan sesekali menoleh ke kiri atau kanan (tiap 6–10 detik).
- Napas dan menoleh adalah gerak suasana: hanya di kualitas tinggi, mode normal, tanpa popup. (Reduced-motion sudah membuat kualitas `diam`, `quality.ts`.) Mereka tidak membuat frame loop lebih cepat dari 30 fps (spec 3H §3.6).
- **4 kegiatan** tetap seperti spec 3H §3.8 (ambil buku, duduk baca, menulis, menengadah). Pose dibuat ulang untuk tubuh baru. `Pose` mendapat field `elbows: [kiri, kanan]`. Tinggi duduk disesuaikan dengan kursi baca dan kursi meja tulis.

## 3. Kontrol tokoh

### 3.1 Arah

Kamera tetap di `CAMERA_OFFSET = [40, 40, 40]`, jadi arah layar bisa dipetakan tetap ke lantai:

| Input | Arah di lantai (x, z) |
|---|---|
| atas layar (W, joystick ke atas) | (−1, −1)/√2 |
| bawah layar (S) | (1, 1)/√2 |
| kanan layar (D) | (1, −1)/√2 |
| kiri layar (A) | (−1, 1)/√2 |

Kombinasi dua tombol (mis. W+D) dinormalkan, jadi kecepatan diagonal sama.

### 3.2 Desktop: W/A/S/D

- Huruf kecil dan besar sama. Diabaikan bila Ctrl, Alt, atau Meta ditekan.
- Aktif hanya bila: ruang baca 3D terlihat (bukan gambar diam), tidak ada popup, dan fokus tidak di `input`, `textarea`, `select`, atau elemen `contenteditable`.
- Saat animasi masuk diputar, tombol pertama tetap melompati animasi (spec 3H §4.1). Tombol yang masih ditekan sesudahnya baru menggerakkan Anda.
- Tombol panah tetap menggeser kamera.
- Saat jendela kehilangan fokus (`blur`), semua tombol dianggap dilepas.
- Petunjuk sekali per perangkat: "Tekan W A S D untuk berjalan". Muncul di tempat petunjuk nama (spec 3G §3.4), hanya setelah petunjuk nama pernah tampil, dan hanya di perangkat dengan pointer halus (desktop).

### 3.3 HP: joystick

- Tampil bila pointer kasar (`(pointer: coarse)`), ruang baca 3D terlihat, tidak ada popup, dan animasi masuk tidak sedang diputar.
- Letak: pojok kiri bawah adegan, di atas lembar "Lanjutkan membaca" (`--lobby-sheet-h`), jarak 0,75 rem dari tepi.
- Bentuk: lingkaran dasar berdiameter 88 px, semi-transparan, dengan kenop 40 px. Warna mengikuti panel lobi.
- Geseran kenop dibatasi di lingkaran dasar. Arah = arah geseran. Besar = jarak ÷ jari-jari dasar, dengan zona mati 15% (di bawahnya Anda diam). Di atas zona mati besar dipetakan ulang ke 0..1.
- Melepas jari, atau jari keluar dari layar, mengembalikan kenop ke tengah dan menghentikan Anda.
- Sentuhan di joystick tidak menggeser kamera dan tidak dihitung sebagai ketukan adegan.
- Kartu nama di HP mendapat jarak kiri selebar joystick + celah, supaya tidak tertutup.
- Joystick `aria-hidden`: pengguna pembaca layar dan keyboard memakai tombol tak terlihat untuk benda (spec 3H §3.4).

### 3.4 Gerak yang dikendalikan

- Kecepatan maksimal `WALK_SPEED` (1,4 m/s), dikali besar joystick (keyboard selalu 1).
- Anda berbalik halus ke arah gerak (paling cepat ±1 putaran per detik).
- Hanya di lantai bawah. Langkah memakai `walkable()` dengan batas dan kotak perabot yang sama dengan jalan otomatis:
  1. coba langkah penuh;
  2. bila terhalang, coba komponen x saja;
  3. bila masih terhalang, coba komponen z saja;
  4. bila semuanya terhalang, Anda berhenti di tempat.
- Anda tidak pernah berada di dalam kotak perabot atau di luar batas.
- Reduced-motion membuat kualitas `diam` (`quality.ts`, 3F), jadi di sana tidak ada kontrol (§3.8).

### 3.5 Bersama jalan otomatis dan kegiatan

- Ketuk benda bekerja seperti sekarang (spec 3G dan 3H): Anda berjalan sendiri ke benda itu lalu berkegiatan.
- Input manual saat Anda berjalan otomatis atau berkegiatan membatalkannya. Bila Anda sedang duduk, Anda berdiri dulu (±0,3 detik), baru berjalan. Benda yang dipegang disembunyikan.
- Input manual tidak membatalkan popup yang sudah terbuka (input memang tidak aktif saat ada popup).

### 3.6 Berhenti di dekat benda

- Saat input berhenti (semua tombol dilepas, atau besar joystick turun ke zona mati), cari titik `stand` benda (`HOTSPOT_SPOTS`) terdekat. Bila jaraknya ≤ 0,9 m, kartu nama benda itu muncul, sama seperti ketuk pertama (spec 3G §3.5), dengan tombol **Buka**.
- Desktop: selama kartu dari kedekatan tampil, Enter membuka tujuannya (kecuali fokus di kolom isian atau di tombol lain).
- Begitu Anda bergerak lagi, kartu yang muncul karena kedekatan hilang. Kartu yang muncul karena ketukan mengikuti aturan lamanya.
- Popup tidak pernah terbuka tanpa Buka, Enter, atau ketuk kedua.

### 3.7 Kamera

- Selama gerak yang dikendalikan, bila posisi layar Anda keluar dari 70% bagian tengah adegan, kamera bergeser (pan) supaya Anda kembali ke tepi area itu. Gesernya halus.
- Batas kamera yang ada (`clampView`) tetap berlaku.
- Zoom tidak berubah.

### 3.8 Frame dan kualitas

- Gerak yang dikendalikan dihitung `walking: true`, jadi frame berjalan penuh, tidak dibatasi 30 fps.
- Bekerja di semua tingkat kualitas, termasuk rendah.
- Kualitas `diam` (termasuk reduced-motion dan tanpa WebGL) dan mode `test`: tanpa joystick dan tanpa WASD; ketuk benda tetap seperti sekarang.

## 4. Susunan kode

| Berkas | Isi |
|---|---|
| `scene/steer.ts` (baru) | murni: `screenToFloor(dir)`, `steerStep(at, dir, dt, speed, bounds, blocked, radius)`, `nearestPlace(at, maxDistance)` |
| `scene/people.ts` | tokoh dewasa; `Figure` mendapat siku |
| `scene/activities.ts` | `Pose.elbows`; pose 4 kegiatan untuk tubuh baru; pose napas |
| `scene/motion.ts` | `drive(dir: Point2 \| null, amount: number)`: batalkan jalan/kegiatan, berdiri dulu bila duduk, berbalik halus, panggil `steerStep` |
| `scene/stage.ts` | `drive(...)` diteruskan; callback `onStop(id: HotspotId \| null)`; geser kamera mengikuti |
| `lobby/use-drive-keys.ts` (baru) | hook WASD: set tombol tertekan → arah layar; aturan aktif §3.2 |
| `lobby/Joystick.tsx` (baru) | joystick; fungsi murni `joystickVector(dx, dy, radius)` |
| `lobby/LobbyScene.tsx` | sambungkan hook, joystick, kartu dari kedekatan, Enter, petunjuk WASD |

## 5. Tes

**Unit:**
- `screenToFloor`: keempat arah sesuai tabel §3.1; W+D dinormalkan (panjang 1).
- `steerStep`: langkah bebas maju `speed × dt`; ke dinding meluncur di sepanjangnya; tidak pernah masuk kotak perabot (uji acak 200 langkah); berhenti di sudut.
- `nearestPlace`: ≤ 0,9 m mengembalikan id; lebih jauh `null`.
- `joystickVector`: zona mati 15%; dibatasi panjang 1; arah atas layar.
- `use-drive-keys`: mengabaikan tombol di kolom isian, saat popup terbuka, dan dengan Ctrl/Alt/Meta; `blur` melepas semua.
- `motion.drive`: membatalkan kegiatan; dari duduk berdiri dulu.
- `people`: tinggi ±1,70 m; kepala ±1/7; ≤ 40 mesh.
- `activities`: setiap pose punya `elbows`; `idleLook` diam sebagian besar waktu.
- `motion`: napas hanya saat `setAmbient(true)` dan berdiri diam.

**E2E (Task 13):** E2E proyek ini berjalan tanpa WebGL yang bergerak (kualitas `diam`), jadi kontrol yang bergerak tidak bisa dicapai di sana. E2E hanya memastikan: di kualitas diam tidak ada joystick, dan W/A/S/D tidak melakukan apa-apa.

**Komponen (`LobbyStage.test.tsx`, adegan tiruan):** D memanggil `drive`; lepas di dekat rak → kartu "Rak buku"; Enter membuka Rak Saya; gerak lagi menutup kartu; popup terbuka → tanpa `drive` dan tanpa joystick; input manual saat Anda menuju benda → halaman benda tidak terbuka.

**Harness:** tangkapan layar tokoh dewasa diam, berjalan, dan di keempat kegiatan; siang dan malam.

## 6. Dampak ke rencana 3H

- **Task 11** direvisi: tokoh dewasa (§2) + 4 kegiatan.
- **Task 11b** (baru): kontrol tokoh (§3, §4).
- **Task 13**: tambah E2E di §5.
- Task 9, 10, dan 12 tidak berubah.
