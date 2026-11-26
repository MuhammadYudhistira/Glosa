import { Link } from "@tanstack/react-router"
import type { Ref } from "react"
import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/ui/logo"
import { SITE_TAGLINE } from "@/lib/site"
import { ReaderDemo } from "./ReaderDemo"

/** The top bar and the hero over the room (spec landing §3.1–§3.2). */
export function LandingHero({
  ref,
  inert,
  onExplore,
  exploreRef,
  exploreLabel,
}: {
  ref?: Ref<HTMLElement>
  /** While the room is explored, the hero is out of reach (Task 3). */
  inert?: boolean
  onExplore?: () => void
  exploreRef?: Ref<HTMLButtonElement>
  /** Extra words on phones, e.g. the download size (Task 3). */
  exploreLabel?: string
}) {
  return (
    <header ref={ref} inert={inert || undefined} className="landing-hero">
      <nav className="landing-nav" aria-label="Glosa">
        <Link to="/" className="landing-brand">
          <Logo className="size-7" />
          <span className="font-heading">Glosa</span>
        </Link>
        <span className="landing-nav-links">
          <Link to="/login">Masuk</Link>
          <Link to="/register" className={buttonVariants({ size: "sm" })}>
            Daftar
          </Link>
        </span>
      </nav>
      <div className="landing-hero-grid">
        <div className="landing-hero-copy">
          <h1 className="font-heading">{SITE_TAGLINE}</h1>
          <p>
            Ruang baca pribadimu untuk belajar bahasa Inggris lewat buku. Ketuk
            kata yang asing — artinya muncul dari halaman.
          </p>
          <div className="landing-hero-actions">
            <Link to="/register" className={buttonVariants({ size: "lg" })}>
              Buat ruang baca
            </Link>
            {onExplore && (
              <button
                ref={exploreRef}
                type="button"
                className="landing-explore-button"
                onClick={onExplore}
              >
                <span aria-hidden="true">▶</span> Jelajahi ruang baca
                {exploreLabel && (
                  <span className="landing-only-phone"> {exploreLabel}</span>
                )}
              </button>
            )}
          </div>
        </div>
        <ReaderDemo />
      </div>
    </header>
  )
}
