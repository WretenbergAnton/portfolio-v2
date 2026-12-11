import type { ReactNode } from 'react'
import source from './contrast.ts?raw'

/** Filen som raderna hämtas ur, och raden som utdraget börjar på. Det går sedan filen ut. */
const FILE = 'src/components/contrast.ts'
const FIRST_LINE = '/** Hur ljus en färg är'

const all = source.trimEnd().split('\n')
const first = all.findIndex((line) => line.startsWith(FIRST_LINE))
const lines = first >= 0 ? all.slice(first) : []

/**
 * Det som får egen färg: kommentarer, språkets egna ord, tal, och namn på typer och på funktioner
 * som anropas.
 */
const TOKENS =
  /(\/\*\*.*?\*\/|\/\/.*$)|\b(export|function|const|return)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Z][A-Za-z]+|[a-z][A-Za-z]*(?=\())/g
const KINDS = ['comment', 'keyword', 'number', 'name']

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
 * Ett utdrag ur sidans egen kod: de två funktioner som räknar ut kontrasten i rutan om
 * tillgänglighet. Raderna läses ur källfilen när sidan byggs, så det som visas är alltid koden
 * som faktiskt körs.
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
        Utdrag ur sidans kod: funktionerna luminance och contrast, som räknar ut kontrasten mellan två färger så som
        WCAG gör.
      </figcaption>
    </figure>
  )
}
