import { useEffect, useState } from 'react'
import { LEGS, STILL, frameAt } from './route'

/** Så ofta bildtexten kontrollerar om resan har gått vidare till nästa sträcka. */
const CHECK_MILLISECONDS = 200

/**
 * Sträckan som jordgloben ritar just nu. Globen och bildtexten räknar båda fram resan ur klockan,
 * så de håller takten utan att känna till varandra.
 */
function useJourneyLeg() {
  const [leg, setLeg] = useState(STILL.leg)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setLeg(reducedMotion.matches ? STILL.leg : frameAt(performance.now()).leg)

    const timer = setInterval(update, CHECK_MILLISECONDS)
    reducedMotion.addEventListener('change', update)
    return () => {
      clearInterval(timer)
      reducedMotion.removeEventListener('change', update)
    }
  }, [])

  return leg
}

/** Bildtextens del om resan, till exempel "Stockholm → Bangkok". Tonar in på nytt vid varje byte. */
export function JourneyLeg() {
  const { fromName, toName } = LEGS[useJourneyLeg()]

  return (
    <span key={fromName} className="journey-leg">
      {fromName} <span aria-hidden="true">→</span>
      <span className="visually-hidden">till</span> {toName}
    </span>
  )
}
