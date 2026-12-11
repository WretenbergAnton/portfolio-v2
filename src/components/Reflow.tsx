/**
 * En liten sida i en ram som blir smalare och bredare av sig själv, från dator till surfplatta
 * till telefon och tillbaka. Sidan läggs om på riktigt när ramen ändrar bredd: reglerna är
 * container queries i Skills.css, samma sorts regler som lägger om den här sidans rutor.
 * Den som har bett om mindre rörelse ser ramen stilla i sin bredaste form.
 */
export function Reflow() {
  return (
    <div className="reflow" aria-hidden="true">
      <div className="reflow__frame">
        <div className="reflow__page">
          <span className="reflow__nav" />
          <span className="reflow__hero" />
          <span className="reflow__tile" />
          <span className="reflow__tile" />
          <span className="reflow__tile" />
        </div>
      </div>
    </div>
  )
}
