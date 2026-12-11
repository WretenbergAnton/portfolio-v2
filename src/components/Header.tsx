import { useEffect, useState } from 'react'
import { GITHUB, NAME, ROLE_SHORT } from '../contact'
import { ThemeSwitch } from './ThemeSwitch'
import './Header.css'

/** Så här långt måste man scrolla åt ett håll innan headern reagerar, så att den inte fladdrar. */
const JITTER_PIXELS = 6
/** Nära sidans topp visas headern alltid. */
const ALWAYS_VISIBLE_ABOVE = 48

/** Sant medan besökaren scrollar nedåt, falskt så fort den scrollar uppåt igen. */
function useScrollingDown() {
  const [scrollingDown, setScrollingDown] = useState(false)

  useEffect(() => {
    // Telefoner låter sidan studsa förbi sina kanter, så läget hålls inom det som går att scrolla.
    const position = () => {
      const bottom = document.documentElement.scrollHeight - window.innerHeight
      return Math.min(Math.max(window.scrollY, 0), Math.max(bottom, 0))
    }
    let previous = position()

    const onScroll = () => {
      const current = position()
      if (Math.abs(current - previous) < JITTER_PIXELS) return
      setScrollingDown(current > previous && current > ALWAYS_VISIBLE_ABOVE)
      previous = current
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return scrollingDown
}

/**
 * Sidans delar, i den ordning de kommer. Varje del har sitt id som ankare, och headern länkar dit.
 */
const SECTIONS = [
  { id: 'kompetens', label: 'Kompetens' },
  { id: 'projekt', label: 'Projekt' },
  { id: 'kontakt', label: 'Kontakt' },
]

/** En tänkt linje tvärs över fönstret, 40 % ner. Den del som ligger över linjen är den man är i. */
const CURRENT_LINE = '-40% 0px -60% 0px'

/** Id:t på den del av sidan som besökaren är i just nu, eller null ovanför den första. */
function useCurrentSection() {
  const [current, setCurrent] = useState<string | null>(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) setCurrent(target.id)
          else setCurrent((now) => (now === target.id ? null : now))
        }
      },
      { rootMargin: CURRENT_LINE },
    )
    for (const { id } of SECTIONS) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }

    return () => observer.disconnect()
  }, [])

  return current
}

/**
 * Headern: en avlång platta som svävar mitt i överkanten, med namnet och vad jag gör, länkar till
 * sidans delar, länk till GitHub och knappen som byter mellan ljust och mörkt. Länken till den del
 * man är i är markerad.
 * Headern glider upp ur bild när man scrollar nedåt och ner igen när man scrollar uppåt.
 */
export function Header() {
  const hidden = useScrollingDown()
  const current = useCurrentSection()

  return (
    <header className={hidden ? 'header header--hidden' : 'header'}>
      <a className="header__name" href="/">
        {NAME}
        <span className="header__role">{ROLE_SHORT}</span>
      </a>
      <span className="header__divider" aria-hidden="true" />
      <nav className="header__nav" aria-label="Sidans delar">
        {SECTIONS.map(({ id, label }) => (
          <a key={id} className="header__link" href={`#${id}`} aria-current={current === id ? 'location' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <span className="header__divider header__divider--github" aria-hidden="true" />
      <a className="header__link header__github" href={GITHUB.href} target="_blank" rel="noreferrer">
        GitHub <span aria-hidden="true">↗</span>
        <span className="visually-hidden"> (öppnas i en ny flik)</span>
      </a>
      <span className="header__divider" aria-hidden="true" />
      <ThemeSwitch />
    </header>
  )
}
