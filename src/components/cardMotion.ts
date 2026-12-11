import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties, PointerEvent } from 'react'

/**
 * Det som sidans rutor har gemensamt i rörelse: de tonar fram när de kommer in i fönstret och
 * lutar sig mot pekaren. Utseendet står i Section.css.
 */

/** En ruta lutar sig mot pekaren där det finns en pekare som kan sväva, och rörelse inte är bortvald. */
const TILTS = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

/** Var i raden en ruta står, så att rutorna i en rad kan komma in en efter en (Section.css). */
export const order = (index: number) => ({ '--i': index }) as CSSProperties

/**
 * Säger till rutan var pekaren är över den: --px och --py går från -1 i vänster- och överkanten
 * till 1 i höger- och nederkanten, och --shine-x och --shine-y är samma plats i procent.
 * Section.css lutar rutan efter det och lägger ljuset i kanten där pekaren är.
 */
export function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch' || !window.matchMedia(TILTS).matches) return

  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  const x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
  const y = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height))
  card.style.setProperty('--px', (x * 2 - 1).toFixed(3))
  card.style.setProperty('--py', (y * 2 - 1).toFixed(3))
  card.style.setProperty('--shine-x', `${(x * 100).toFixed(1)}%`)
  card.style.setProperty('--shine-y', `${(y * 100).toFixed(1)}%`)
  card.toggleAttribute('data-tilting', true)
}

/** Pekaren har lämnat rutan: den rätar upp sig igen. */
export function level(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget
  card.removeAttribute('data-tilting')
  card.style.removeProperty('--px')
  card.style.removeProperty('--py')
}

/**
 * Märker rutnätets rutor med data-seen när de kommer in i fönstret, så att de kan tona fram.
 * Rutorna göms först när det här har kommit igång (data-ready), så att de syns även om det inte gör det.
 */
export function useReveal() {
  const gridRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.toggleAttribute('data-seen', true)
          observer.unobserve(entry.target)
        }
      },
      // En ruta räknas som sedd när en bit av den har kommit upp över fönstrets nederkant.
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    )
    grid.toggleAttribute('data-ready', true)
    for (const card of grid.children) observer.observe(card)

    return () => {
      observer.disconnect()
      grid.removeAttribute('data-ready')
    }
  }, [])

  return gridRef
}
