import { LandingFooter } from "./LandingFooter"
import { LandingHero } from "./LandingHero"
import {
  ClosingCta,
  Faq,
  FeatureTrio,
  GetEpub,
  HowItWorks,
} from "./LandingSections"

/** The page for visitors who are not signed in (spec landing §3). */
export function LandingPage() {
  return (
    <div className="landing">
      <LandingHero />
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
