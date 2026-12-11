import './Phone.css'

/**
 * Telefonen: ramen, den svarta kanten runt skärmen och kameraön. Skärmen själv är ett hål, och
 * det som syns i det är himlen som ligger bakom telefonen (se Hero.tsx).
 */
export function Phone() {
  return (
    <div className="phone" role="img" aria-label="En telefon som visar jordgloben mot en stjärnhimmel">
      <div className="phone__body">
        <div className="phone__frame" />
        <div className="phone__screen" />
        <div className="phone__island" />
      </div>
    </div>
  )
}
