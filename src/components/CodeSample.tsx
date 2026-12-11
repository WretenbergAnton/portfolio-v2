import type { ReactNode } from 'react'
import source from '../theme.ts?raw'

/** Filen som raderna hämtas ur, och första och sista raden som visas. */
const FILE = 'src/theme.ts'
const FIRST_LINE = 'export const THEMES'
const LAST_LINE = 'export type ThemeId'

const all = source.split('\n')
const first = all.findIndex((line) => line.startsWith(FIRST_LINE))
const last = all.findIndex((line) => line.startsWith(LAST_LINE))
const lines = first >= 0 && last >= first ? all.slice(first, last + 1) : []

/** Det som får egen färg: kommentarer, text inom citattecken, språkets egna ord och namn med stor bokstav. */
const TOKENS = /(\/\/.*$)|('[^']*')|\b(export|const|type|as|typeof)\b|\b([A-Z][A-Za-z]+)\b/g
const KINDS = ['comment', 'string', 'keyword', 'name']

/** En rad kod uppdelad i bitar, där de bitar som har en egen färg är märkta med sin sort. */
function colored(line: string) {
  const parts: ReactNode[] = []
  let at = 0
  for (const match of line.matchAll(TOKENS)) {
    if (match.index > at) parts.push(line.slice(at, match.index))
    const kind = KINDS[match.slice(1).findIndex((group) => group !== undefined)]
    parts.push(
      <span key={match.index} className={`code__${kind}`}>
        {match[0]}
      </span>,
    )
    at = match.index + match[0].length
  }
  if (at < line.length) parts.push(line.slice(at))
  return parts
}

/**
 * Ett utdrag ur sidans egen kod: listan med ljuslägen, och typen som räknas fram ur den. Raderna
 * läses ur källfilen när sidan byggs, så det som visas är alltid koden som faktiskt körs.
 */
export function CodeSample() {
  return (
    <figure className="code">
      <pre className="code__panel" aria-hidden="true">
        <span className="code__file">{FILE}</span>
        <code>
          {lines.map((line, number) => (
            <span key={`${number}:${line}`} className="code__line">
              {colored(line)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      <figcaption className="visually-hidden">
        Utdrag ur sidans kod: listan med ljuslägen och typen ThemeId, som räknas fram ur listan.
      </figcaption>
    </figure>
  )
}
