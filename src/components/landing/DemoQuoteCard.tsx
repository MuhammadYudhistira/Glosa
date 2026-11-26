import { Component, type ReactNode, Suspense, lazy } from "react"
import type { SavedForms } from "@/lib/words/saved-marks"
import { DEMO_AUTHOR, DEMO_TITLE } from "./demo-text"
import { demoLookupOnce } from "./use-demo-lookup"

// The card draws on a canvas and pulls in the dictionary: it loads on "Bagikan".
const QuoteCard = lazy(() =>
  import("@/components/reader/QuoteCardDialog").then((m) => ({
    default: m.QuoteCardDialog,
  }))
)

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
}: {
  quote: string
  savedForms: SavedForms
  onClose: () => void
  onFail: () => void
  finalFocus: () => HTMLElement | null
}) {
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
