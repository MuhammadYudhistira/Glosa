import { Link } from "@tanstack/react-router"
import { LEGAL_CONTACT_EMAIL } from "@/lib/site"

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <nav aria-label="Tautan kaki">
        <Link to="/privacy">Privasi</Link>
        <Link to="/terms">Ketentuan</Link>
        <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>Kontak</a>
      </nav>
      <p>
        Model 3D: KayKit oleh Kay Lousberg (CC0). Arti kamus: Wiktionary (CC
        BY-SA 4.0), WordNet Bahasa (MIT).
      </p>
      <p>© {new Date().getFullYear()} Glosa</p>
    </footer>
  )
}
