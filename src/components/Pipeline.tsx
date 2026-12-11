import { useEffect, useState } from 'react'

/** Stegen som en ändring går igenom, i den ordning de körs. Utkast – byt mot dina egna. */
const STEPS = ['Lint', 'Typkontroll', 'Enhetstester', 'Flödestester', 'Bygge']
/** Så lång tid tar ett steg, och så många steg långt vilar listan när alla är godkända. */
const STEP_MILLISECONDS = 1200
const REST_STEPS = 3

/**
 * En pipeline som kör av sig själv: stegen blir godkända ett i taget, länken till nästa steg
 * blir grön, och när alla är klara vilar listan en stund och börjar om. Steget som körs lyfter
 * från panelen och fylls på medan det arbetar (Skills.css). Den som har bett om mindre rörelse
 * ser alla steg godkända och stilla.
 */
export function Pipeline() {
  // Räknar steg: först de som körs, sedan vilan. Från början är alla godkända.
  const [tick, setTick] = useState(STEPS.length)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(
      () => setTick((now) => (now + 1) % (STEPS.length + REST_STEPS)),
      STEP_MILLISECONDS,
    )
    return () => window.clearInterval(timer)
  }, [])

  const passed = Math.min(tick, STEPS.length)
  const done = passed === STEPS.length

  return (
    <div className="pipeline" aria-hidden="true">
      <div className="pipeline__panel" data-done={done}>
        <p className="pipeline__status">
          <span>{done ? 'Allt godkänt' : `Steg ${passed + 1} av ${STEPS.length}`}</span>
          <span className="pipeline__bar">
            <i style={{ scale: `${passed / STEPS.length} 1` }} />
          </span>
        </p>
        <ol className="pipeline__steps">
          {STEPS.map((step, index) => (
            <li key={step} data-state={index < passed ? 'passed' : index === passed ? 'running' : 'waiting'}>
              <span className="pipeline__mark" />
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
