import { useCallback, useRef, useState } from "react"
import { LandingFooter } from "./LandingFooter"
import { LandingHero } from "./LandingHero"
import {
  ClosingCta,
  Faq,
  FeatureTrio,
  GetEpub,
  HowItWorks,
} from "./LandingSections"
import { RoomExplorer } from "./RoomExplorer"
import { ROOM_DOWNLOAD_MB } from "./room-autoload"

/** The page for visitors who are not signed in (spec landing §3). */
export function LandingPage() {
  const [exploring, setExploring] = useState(false)
  const exploreButton = useRef<HTMLButtonElement>(null)
  const hero = useRef<HTMLElement>(null)
  const leave = useCallback(() => setExploring(false), [])
  return (
    <div className="landing" data-exploring={exploring ? "" : undefined}>
      <RoomExplorer
        exploring={exploring}
        onExit={leave}
        returnFocusTo={exploreButton}
        heroRef={hero}
      />
      <LandingHero
        ref={hero}
        inert={exploring}
        onExplore={() => setExploring(true)}
        exploreRef={exploreButton}
        exploreLabel={`(±${ROOM_DOWNLOAD_MB} MB)`}
      />
      <main className="landing-main">
        <HowItWorks />
        <FeatureTrio />
        <GetEpub />
        <Faq />
      </main>
      <ClosingCta />
      <LandingFooter />
    </div>
  )
}
