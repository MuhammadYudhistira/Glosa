import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@/components/ui/button"

const STEPS: Array<{ title: string; body: string }> = [
  {
    title: "Bawa EPUB-mu.",
    body: "Buku asli, bukan versi yang disederhanakan.",
  },
  {
    title: "Ketuk kata yang asing.",
    body: "Arti muncul di halaman tanpa meninggalkan bacaan.",
  },
  {
    title: "Kata itu jadi kartu ulasan.",
    body: "Kamu ulang sampai melekat.",
  },
]

export function HowItWorks() {
  return (
    <section className="landing-section" aria-labelledby="cara-kerja">
      <h2 id="cara-kerja" className="font-heading">
        Cara kerjanya
      </h2>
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
      <h2 id="fitur" className="font-heading">
        Yang kamu dapat
      </h2>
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
            Arti dari tiga sumber — Wiktionary, WordNet Bahasa, dan arti buatan
            AI — muncul langsung di halaman.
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
          <p>
            Kata yang kamu simpan menjadi kartu ulasan lengkap dengan kalimat
            aslinya dari buku.
          </p>
        </article>
        <article>
          <div className="landing-feature-art" aria-hidden="true">
            <p className="landing-mini-goal">
              Hari ini <b>15/20 menit</b>
            </p>
            <p className="landing-mini-quote font-heading">
              “It is a truth universally acknowledged…”
            </p>
          </div>
          <h3>Kebiasaan &amp; kutipan</h3>
          <p>
            Target baca harian, rekap, sorotan, dan kartu kutipan untuk
            dibagikan.
          </p>
        </article>
      </div>
    </section>
  )
}

export function GetEpub() {
  return (
    <section
      className="landing-section"
      aria-labelledby="belum-punya"
      data-testid="landing-get-epub"
    >
      <h2 id="belum-punya" className="font-heading">
        Belum punya EPUB?
      </h2>
      <p>
        Buku klasik berbahasa Inggris tersedia legal dan gratis di{" "}
        <a href="https://standardebooks.org/" target="_blank" rel="noreferrer">
          Standard Ebooks
        </a>{" "}
        dan{" "}
        <a href="https://www.gutenberg.org/" target="_blank" rel="noreferrer">
          Project Gutenberg
        </a>
        .
      </p>
      <p className="landing-fine">
        Glosa tidak berafiliasi dengan situs-situs tersebut.
      </p>
    </section>
  )
}

const FAQ: Array<{ q: string; a: string }> = [
  {
    q: "File apa yang bisa dibaca?",
    a: "EPUB, format buku digital yang paling umum.",
  },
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
      <h2 id="tanya-jawab" className="font-heading">
        Tanya jawab
      </h2>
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
      <h2 id="penutup" className="font-heading">
        Ruang bacamu sudah menunggu.
      </h2>
      <Link to="/register" className={buttonVariants({ size: "lg" })}>
        Buat ruang baca
      </Link>
    </section>
  )
}
