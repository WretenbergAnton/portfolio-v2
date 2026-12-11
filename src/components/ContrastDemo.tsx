import { useLayoutEffect, useRef, useState } from 'react'
import { subscribeTheme } from '../theme'
import { parseColor } from './globePalette'
import type { Rgb } from './globePalette'

/** Textfärgerna som mäts, med namnen de har i index.css. */
const colors = [
  { name: 'Text', variable: '--text' },
  { name: 'Dämpad text', variable: '--text-soft' },
  { name: 'Svag text', variable: '--text-faint' },
  { name: 'Accent', variable: '--accent-text' },
]

/** Ytan som texten i rutan står på, och som färgerna mäts mot. */
const SURFACE = '--surface'

/** Gränserna i WCAG 2 för vanlig text. */
const AA = 4.5
const AAA = 7

/** Sidans färger tonar över till ett nytt ljusläge under en halv sekund (index.css). Så här länge mäts de om. */
const FADE_MILLISECONDS = 650

/** Hur ljus en färg är för ögat, från 0 för svart till 1 för vitt, så som WCAG 2 räknar. */
function luminance(rgb: Rgb) {
  const [red, green, blue] = rgb.map((channel) => {
    const share = channel / 255
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** Kontrasten mellan två färger enligt WCAG 2, från 1 till 21. */
function contrast(first: Rgb, second: Rgb) {
  const [darker, lighter] = [luminance(first), luminance(second)].sort((a, b) => a - b)
  return (lighter + 0.05) / (darker + 0.05)
}

/** Kontrasten för var och en av färgerna, så som de ser ut på elementet just nu. */
function measure(element: Element) {
  const styles = getComputedStyle(element)
  const surface = parseColor(styles.getPropertyValue(SURFACE))
  return colors.map(({ variable }) => contrast(parseColor(styles.getPropertyValue(variable)), surface))
}

/** Avrundas alltid nedåt, så att siffran aldrig visar mer kontrast än det är. */
const shown = (ratio: number) =>
  `${(Math.floor(ratio * 10) / 10).toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}:1`

const level = (ratio: number) => (ratio >= AAA ? 'AAA' : ratio >= AA ? 'AA' : 'Under AA')

/**
 * Kontrasten mellan sidans textfärger och rutans yta, uträknad i webbläsaren enligt WCAG 2.
 * Siffrorna räknas om när ljusläget byts, och följer med medan färgerna tonar över.
 */
export function ContrastDemo() {
  const tableRef = useRef<HTMLTableElement>(null)
  const [ratios, setRatios] = useState<number[] | null>(null)

  useLayoutEffect(() => {
    const table = tableRef.current
    if (!table) return

    let request = 0
    const update = () => {
      const next = measure(table)
      // Bara det som syns ritar om: en decimal och nivån.
      setRatios((previous) =>
        previous && next.every((ratio, index) => shown(ratio) === shown(previous[index])) ? previous : next,
      )
    }
    update()

    const unsubscribe = subscribeTheme(() => {
      cancelAnimationFrame(request)
      const started = performance.now()
      const follow = (now: number) => {
        update()
        if (now - started < FADE_MILLISECONDS) request = requestAnimationFrame(follow)
      }
      request = requestAnimationFrame(follow)
    })

    return () => {
      cancelAnimationFrame(request)
      unsubscribe()
    }
  }, [])

  return (
    <table ref={tableRef} className="contrast">
      <caption className="visually-hidden">Textfärgernas kontrast mot rutans yta</caption>
      <thead className="visually-hidden">
        <tr>
          <th scope="col">Färg</th>
          <th scope="col">Kontrast</th>
          <th scope="col">Nivå enligt WCAG</th>
        </tr>
      </thead>
      <tbody>
        {colors.map(({ name, variable }, index) => {
          const ratio = ratios?.[index]
          return (
            <tr key={variable}>
              <th scope="row">
                <span className="contrast__sample" style={{ color: `var(${variable})` }} aria-hidden="true">
                  Aa
                </span>
                {name}
              </th>
              <td className="contrast__ratio">{ratio ? shown(ratio) : '–'}</td>
              <td className="contrast__level">
                {ratio ? <span data-passes={ratio >= AA}>{level(ratio)}</span> : null}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
