import { createFileRoute } from "@tanstack/react-router"
import { LegalPage } from "@/components/legal/LegalPage"
import { LEGAL_CONTACT_EMAIL } from "@/lib/site"

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Kebijakan Privasi — Glosa" }] }),
  component: PrivacyPage,
})

function PrivacyPage() {
  return (
    <LegalPage title="Kebijakan Privasi" updated="26 November 2026">
      <p>
        Glosa menghormati privasimu. Halaman ini menjelaskan data apa yang kami
        kumpulkan, untuk apa, dan apa hakmu sesuai Undang-Undang Pelindungan
        Data Pribadi (UU PDP).
      </p>
      <h2>Data yang kami kumpulkan</h2>
      <ul>
        <li>
          Data akun: email, nama, nama pengguna, dan foto profil (jika masuk
          dengan Google).
        </li>
        <li>
          File EPUB yang kamu unggah beserta judul, penulis, dan sampul buku.
        </li>
        <li>
          Data membaca: posisi baca, pengaturan tampilan, dan aktivitas belajar,
          termasuk kata yang kamu simpan di Kosakata beserta artinya, kalimat
          asalnya, dan judul bukunya, serta highlight, catatan, dan bookmark di
          bukumu beserta kutipan teksnya.
        </li>
        <li>
          Waktu membaca: berapa lama kamu membaca setiap hari dan di buku apa,
          untuk streak dan target bacaanmu. Data ini tidak dibagikan dan ikut
          terhapus saat akunmu dihapus.
        </li>
        <li>
          Toko dekorasi: barang dekorasi yang kamu beli dan pasang di ruang
          bacamu, serta koin dari bacaanmu. Data ini tidak dibagikan dan ikut
          terhapus saat akunmu dihapus.
        </li>
        <li>
          Kosakata dari bacaan: kata yang kamu ketuk di tiap buku, kata dari bab
          yang sudah kamu baca (untuk menghitung persen kata yang kamu pahami
          tanpa kamus), dan berapa kali kata tersimpan muncul lagi. Data ini
          tidak dibagikan dan ikut terhapus saat akunmu dihapus; data per buku
          ikut terhapus bersama bukunya, kecuali hitungan kata yang muncul lagi.
        </li>
        <li>
          Ulasan pribadi: bintang, tingkat kesulitan, dan catatan yang kamu
          tulis untuk buku yang sudah selesai. Ulasan ini hanya terlihat olehmu,
          tidak dibagikan, dan ikut terhapus bersama bukunya atau saat akunmu
          dihapus. Kilas balik dan kartu buku selesai dihitung dari data di atas
          dan tidak menyimpan data baru.
        </li>
        <li>
          Data teknis: waktu masuk terakhir dan laporan error untuk memperbaiki
          aplikasi. Laporan error hanya memuat ID akunmu, tanpa email atau nama.
        </li>
      </ul>
      <h2>Untuk apa data dipakai</h2>
      <ul>
        <li>
          Menyediakan ruang baca pribadimu dan menyinkronkannya antar perangkat.
        </li>
        <li>
          Mengirim email yang diperlukan, seperti konfirmasi akun dan atur ulang
          kata sandi.
        </li>
        <li>Menjaga keamanan layanan dan memperbaiki masalah.</li>
      </ul>
      <p>Kami tidak menjual data pribadimu dan tidak memakainya untuk iklan.</p>
      <h2>Siapa yang bisa melihat bukumu</h2>
      <p>
        File EPUB yang kamu unggah bersifat pribadi dan hanya bisa dibaca
        olehmu. Jumlah "pembaca hari ini" di halaman masuk hanya berupa angka
        tanpa nama.
      </p>
      <h2>Kamus</h2>
      <p>
        Kata yang kamu ketuk saat membaca dikirim ke server kami untuk dicari
        artinya. Kata yang belum punya arti dicatat tanpa identitas apa pun
        (hanya katanya, berapa kali dicari, dan kapan terakhir) untuk melengkapi
        kamus; bagaimana daftar itu dipakai dijelaskan di bagian berikut. Arti
        kata berasal dari{" "}
        <a href="https://en.wiktionary.org/">English Wiktionary</a> lewat
        ekstrak <a href="https://kaikki.org/">kaikki.org</a>, dengan lisensi{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
        , dan dari <a href="https://wn-msa.sourceforge.net/">WordNet Bahasa</a>,
        dengan lisensi MIT.
      </p>
      <h2>Arti buatan AI</h2>
      <p>
        Sebagian arti di kamus Glosa dibuat sekali oleh AI (Claude, buatan
        Anthropic) secara offline, lalu disimpan di kamus kami. Kata yang kamu
        ketuk dicari di kamus Glosa sendiri dan tidak dikirim ke layanan AI saat
        itu. Kata yang belum punya arti dicatat tanpa identitas apa pun, dan
        daftar kata itu (hanya katanya) sesekali dikirim ke Anthropic untuk
        melengkapi kamus.
      </p>
      <h2>Halaman depan</h2>
      <p>
        Halaman depan Glosa tidak memakai cookie atau analitik. Contoh buku di
        sana berjalan di peramban tanpa mengirim data bacaanmu ke server kami.
        Jika terjadi error, laporan teknis tanpa data pribadi dapat dikirim ke
        Sentry.
      </p>

      <h2>Tempat penyimpanan</h2>
      <p>
        Akun, data membaca, dan file bukumu disimpan di Supabase, di pusat data
        Singapura. Aplikasi berjalan di server sewaan (VPS) kami. Email akun
        dikirim lewat Resend, dan laporan error disimpan di Sentry. Penyedia
        layanan tersebut hanya memproses data atas instruksi kami.
      </p>
      <h2>Hakmu</h2>
      <ul>
        <li>Melihat dan memperbarui data profilmu di halaman Pengaturan.</li>
        <li>
          Menghapus akun beserta seluruh datamu kapan saja dari halaman
          Pengaturan.
        </li>
        <li>
          Meminta salinan data atau mengajukan pertanyaan lewat email di bawah.
        </li>
      </ul>
      <p>
        Sesuai Undang-Undang Pelindungan Data Pribadi (UU 27/2022), kamu berhak
        mengakses, memperbaiki, dan menghapus data pribadimu, serta menarik
        persetujuanmu. Kamu juga bisa menghubungi kami di alamat di bawah. Kami
        menanggapi permintaan dalam waktu yang wajar.
      </p>
      <p>
        Pengguna di bawah 18 tahun memakai Glosa dengan izin orang tua atau
        wali.
      </p>
      <h2>Kontak</h2>
      <p>
        Hubungi kami di{" "}
        <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  )
}
