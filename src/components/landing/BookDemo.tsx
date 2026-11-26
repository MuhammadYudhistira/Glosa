import { Link } from "@tanstack/react-router"
import { useId, useRef, useState } from "react"
import { WordCredit } from "@/components/reader/WordCredit"
import {
  DEMO_GLOSSES,
  DEMO_LEFT,
  DEMO_RIGHT,
  type DemoPiece,
  type DemoWordId,
  FIRST_WORD,
} from "./landing-demo"
import { useBookTilt } from "./use-book-tilt"

/**
 * The tap-a-word demo (spec landing §3.3): an open book in CSS 3D on wide
 * screens, a flat page on phones. No server: the meanings are static.
 */
export function BookDemo() {
  const [active, setActive] = useState<DemoWordId | null>(FIRST_WORD)
  const stage = useRef<HTMLElement>(null)
  const glossId = useId()
  useBookTilt(stage)

  const toggle = (id: DemoWordId) =>
    setActive((current) => (current === id ? null : id))
  const render = (pieces: Array<DemoPiece>) =>
    pieces.map((piece, i) =>
      typeof piece === "string" ? (
        piece
      ) : (
        <button
          key={i}
          type="button"
          className="landing-word"
          aria-expanded={active === piece.id}
          aria-controls={glossId}
          onClick={() => toggle(piece.id)}
        >
          {piece.text}
        </button>
      )
    )
  const gloss = active ? DEMO_GLOSSES[active] : null

  return (
    <figure ref={stage} className="landing-book">
      <div className="landing-book-body">
        <div className="landing-book-cover" aria-hidden="true" />
        <div className="landing-book-stack" data-side="l" aria-hidden="true" />
        <div className="landing-book-stack" data-side="r" aria-hidden="true" />
        <div className="landing-page" data-side="l">
          <p className="landing-page-run">Pride and Prejudice</p>
          <p className="landing-page-text landing-drop">{render(DEMO_LEFT)}</p>
          <p className="landing-page-folio" aria-hidden="true">
            1
          </p>
        </div>
        <div className="landing-page" data-side="r">
          <p className="landing-page-run">Chapter I</p>
          <p className="landing-page-text">{render(DEMO_RIGHT)}</p>
          <p className="landing-page-folio" aria-hidden="true">
            2
          </p>
        </div>
        <div className="landing-book-ribbon" aria-hidden="true" />
        <div className="landing-book-lamp" aria-hidden="true" />
      </div>
      <div
        id={glossId}
        role="status"
        aria-live="polite"
        className="landing-gloss"
        data-open={gloss ? "" : undefined}
      >
        {gloss && (
          <>
            <p>
              <b className="font-heading">{gloss.lemma}</b>{" "}
              <span className="landing-muted">· {gloss.pos}</span>
            </p>
            <p>{gloss.senses.join("; ")}</p>
            <WordCredit sources={gloss.sources} page={gloss.lemma} />
            <Link to="/register" className="landing-gloss-save">
              + Simpan ke kosakata
            </Link>
          </>
        )}
      </div>
      <figcaption className="sr-only">
        Contoh: pembuka Pride and Prejudice karya Jane Austen (1813), domain
        publik.
      </figcaption>
    </figure>
  )
}
