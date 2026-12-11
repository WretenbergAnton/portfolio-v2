import type { CSSProperties } from 'react'

/** Korten i raden, från höger till vänster när sidan öppnas. */
const CARDS = [0, 1, 2, 3, 4]

/**
 * En rad kort i rummet som bläddrar av sig själv: kortet i mitten står rakt mot en, de andra
 * vinklade bakåt åt sidorna, och med jämna mellanrum fjädrar hela raden ett steg åt vänster.
 * Rörelsen står i Skills.css. Den som har bett om mindre rörelse ser raden stilla.
 */
export function CardFlow() {
  return (
    <div className="flow" aria-hidden="true">
      <div className="flow__stage">
        {CARDS.map((card) => (
          <span key={card} className="flow__card" style={{ '--i': card } as CSSProperties}>
            <span className="flow__art" />
            <span className="flow__line" />
            <span className="flow__line" />
          </span>
        ))}
      </div>
    </div>
  )
}
