import { createFileRoute } from "@tanstack/react-router"
import { LegalPage } from "@/components/legal/LegalPage"
import { LEGAL_CONTACT_EMAIL } from "@/lib/site"

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Syarat Layanan — Glosa" }] }),
  component: TermsPage,
})

function TermsPage() {
  return (
    <LegalPage title="Syarat Layanan" updated="26 November 2026">
      <p>Dengan memakai Glosa, kamu setuju dengan syarat berikut.</p>
      <h2>1. Buku yang kamu bawa</h2>
      <ul>
        <li>
          Unggah hanya file EPUB yang kamu miliki secara sah atau yang
          berlisensi bebas.
        </li>
        <li>
          Buku yang kamu unggah hanya bisa dibaca olehmu. Glosa bukan tempat
          berbagi file.
        </li>
        <li>
          Kami dapat menghapus file yang dilaporkan melanggar hak cipta (lihat
          bagian 9).
        </li>
      </ul>
      <h2>2. Ulasan dan perilaku</h2>
      <ul>
        <li>
          Bagikan ulasan, bukan file. Jangan mengunggah konten yang melanggar
          hukum.
        </li>
        <li>Hormati pengguna lain. Ujaran kebencian dan spam akan dihapus.</li>
      </ul>
      <h2>3. Akun</h2>
      <ul>
        <li>
          Jaga kerahasiaan kata sandimu. Kamu bertanggung jawab atas aktivitas
          di akunmu.
        </li>
        <li>Kamu boleh menghapus akunmu kapan saja dari halaman Pengaturan.</li>
      </ul>
      <h2>4. Paket dan penyimpanan</h2>
      <p>
        Paket Gratis mendapat 100 MB penyimpanan. Ketentuan paket berbayar akan
        diumumkan sebelum tersedia.
      </p>
      <h2>5. Perubahan layanan</h2>
      <p>
        Kami dapat mengubah syarat ini. Perubahan penting akan diberitahukan
        lewat aplikasi atau email.
      </p>
      <h2>6. Apa adanya</h2>
      <p>
        Glosa disediakan apa adanya. Arti kamus, termasuk arti buatan AI, bisa
        keliru dan bukan jaminan ketepatan. Jangan memakainya untuk keperluan
        yang menuntut terjemahan resmi.
      </p>
      <h2>7. Batasan tanggung jawab</h2>
      <p>
        Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak
        langsung yang timbul dari pemakaian Glosa, termasuk hilangnya data
        akibat gangguan di luar kendali kami.
      </p>
      <h2>8. Usia</h2>
      <p>
        Pengguna di bawah 18 tahun memakai Glosa dengan izin orang tua atau
        wali.
      </p>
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
      <h2>Kontak</h2>
      <p>
        Pertanyaan atau laporan pelanggaran:{" "}
        <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  )
}
