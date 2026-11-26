import type { QuoteCardDialog } from "@/components/reader/QuoteCardDialog"
import { Component, type ReactNode, Suspense, lazy, useState } from "react"
import type { SavedForms } from "@/lib/words/saved-marks"
import { DEMO_AUTHOR, DEMO_TITLE } from "./demo-text"
import { demoLookupOnce } from "./use-demo-lookup"

type CardModule = { QuoteCardDialog: typeof QuoteCardDialog }

// The card draws on a canvas and pulls in the dictionary: it loads on "Bagikan".
const loadCard = (): Promise<CardModule> =>
  import("@/components/reader/QuoteCardDialog")

const BOOK = {
  id: "demo",
  title: DEMO_TITLE,
  author: DEMO_AUTHOR,
  finished: false,
  finishDeclined: false,
}

const loadCover = () =>
  fetch("/landing/pride-and-prejudice-cover.jpg")
    .then((response) => (response.ok ? response.blob() : null))
    .catch(() => null)

/** Tells the demo when the card's chunk cannot load. */
class Guard extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** The reader's quote card in the demo; give it a `key` per quote. */
export function DemoQuoteCard({
  quote,
  savedForms,
  onClose,
  onFail,
  finalFocus,
  load = loadCard,
}: {
  quote: string
  savedForms: SavedForms
  onClose: () => void
  onFail: () => void
  finalFocus: () => HTMLElement | null
  /** For tests: the import of the card. */
  load?: () => Promise<CardModule>
}) {
  // Made per mount: a lazy component keeps a failed import for good, and the
  // next "Bagikan" mounts a new one.
  const [QuoteCard] = useState(() =>
    lazy(() => load().then((m) => ({ default: m.QuoteCardDialog })))
  )
  return (
    <Guard onFail={onFail}>
      <Suspense fallback={null}>
        <QuoteCard
          quote={quote}
          book={BOOK}
          savedForms={savedForms}
          loadCover={loadCover}
          lookup={demoLookupOnce}
          onClose={onClose}
          finalFocus={finalFocus}
        />
      </Suspense>
    </Guard>
  )
}
