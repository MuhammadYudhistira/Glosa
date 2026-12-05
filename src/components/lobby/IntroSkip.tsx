import { useEffect } from "react"
import { Button } from "@/components/ui/button"

/** "Lewati" during the intro (spec 3H §4.1); any tap or key skips as well. */
export function IntroSkip({ onSkip }: { onSkip: () => void }) {
  useEffect(() => {
    const skip = () => onSkip()
    window.addEventListener("keydown", skip)
    window.addEventListener("pointerdown", skip)
    return () => {
      window.removeEventListener("keydown", skip)
      window.removeEventListener("pointerdown", skip)
    }
  }, [onSkip])
  return (
    <Button
      variant="outline"
      size="sm"
      className="lobby-intro-skip lobby-overlay"
      onClick={onSkip}
    >
      Lewati
    </Button>
  )
}
