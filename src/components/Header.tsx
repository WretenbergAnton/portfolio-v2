import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import avatar from '../assets/portrait/anton-small.webp'
import { GITHUB, NAME, ROLE_SHORT } from '../contact'
import { ABOUT, HOME } from '../pages'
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
 * GitHubs märke, ur Simple Icons (CC0), i en ruta på 24 × 24. Det står här i stället för att hämtas
 * ur paketet, så att sidan om mig inte får med sig alla loggor som startsidan visar.
 */
const GITHUB_MARK =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'

/** Sidan som headern står på: startsidan eller sidan om mig. */
type Page = 'home' | 'about'

/**
 * Startsidans delar, i den ordning de kommer. Varje del har sitt id som ankare, och headern länkar
 * dit. Kontakten är sist och har sin egen knapp längst ut i headern.
 */
const SECTIONS = [
  { id: 'kompetens', label: 'Kompetens' },
  { id: 'projekt', label: 'Projekt' },
]
const CONTACT = { id: 'kontakt', label: 'Kontakt' }

/** Länken till sidan om mig. Den står efter startsidans delar. */
const ABOUT_LINK = { id: 'om', label: 'Om mig' }

/** En tänkt linje tvärs över fönstret, 40 % ner. Den del som ligger över linjen är den man är i. */
const CURRENT_LINE = '-40% 0px -60% 0px'

/** Id:t på den del av startsidan som besökaren är i just nu, eller null ovanför den första. */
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
    for (const { id } of [...SECTIONS, CONTACT]) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }

    return () => observer.disconnect()
  }, [])

  return current
}

/**
 * Lägger den ljusa plattan bakom en av länkarna: den man pekar på, annars den man är i. Plattan
 * glider mellan länkarna (Header.css), men den första gången dyker den upp på plats i stället för
 * att glida in från kanten. Länkarna byter bredd och försvinner i smalare fönster, så platsen
 * räknas om när raden ändrar storlek.
 */
function useGlide(marked: string | null) {
  const navRef = useRef<HTMLElement>(null)
  const glideRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const nav = navRef.current
    const glide = glideRef.current
    if (!nav || !glide) return

    const place = () => {
      const link = marked ? nav.querySelector<HTMLElement>(`[data-link="${marked}"]`) : null
      if (!link || link.offsetWidth === 0) {
        glide.removeAttribute('data-shown')
        return
      }
      const appearing = !glide.hasAttribute('data-shown')
      if (appearing) glide.style.transition = 'none'
      glide.style.width = `${link.offsetWidth}px`
      glide.style.translate = `${link.offsetLeft}px 0`
      if (appearing) {
        // Läser av plattan, så att den står på plats innan övergången slås på igen.
        void glide.offsetWidth
        glide.style.transition = ''
      }
      glide.toggleAttribute('data-shown', true)
    }

    place()
    const observer = new ResizeObserver(place)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [marked])

  return { navRef, glideRef }
}

type Props = {
  /** Sidan som headern står på. Startsidans delar är ankare där, och länkar dit från sidan om mig. */
  page: Page
}

/**
 * Headern: en platta av glas som svävar mitt i överkanten. Till vänster bilden på mig med namnet
 * och vad jag gör, som leder till startsidan. Sedan länkarna till startsidans delar och till sidan
 * om mig, med en ljus platta bakom den man är i eller pekar på. Till höger GitHub, knappen som
 * byter mellan ljust och mörkt, och knappen till kontakten.
 * Headern glider upp ur bild när man scrollar nedåt och ner igen när man scrollar uppåt.
 */
export function Header({ page }: Props) {
  const hidden = useScrollingDown()
  const section = useCurrentSection()
  const [pointed, setPointed] = useState<string | null>(null)

  // På sidan om mig är det den länken som gäller. Kontakten har sin knapp, så plattan vilar inte där.
  const here = page === 'about' ? ABOUT_LINK.id : section === CONTACT.id ? null : section
  const { navRef, glideRef } = useGlide(pointed ?? here)

  const toSection = (id: string) => (page === 'home' ? `#${id}` : `${HOME}#${id}`)
  const links = [
    ...SECTIONS.map(({ id, label }) => ({
      id,
      label,
      href: toSection(id),
      current: section === id ? ('location' as const) : undefined,
    })),
    { ...ABOUT_LINK, href: ABOUT, current: page === 'about' ? ('page' as const) : undefined },
  ]

  return (
    <header className={hidden ? 'header header--hidden' : 'header'}>
      <a className="header__home" href={HOME}>
        <img className="header__avatar" src={avatar} alt="" width={184} height={184} />
        <span className="header__name">
          {NAME}
          <span className="header__role">{ROLE_SHORT}</span>
        </span>
      </a>

      <nav ref={navRef} className="header__nav" aria-label="Huvudmeny" onPointerLeave={() => setPointed(null)}>
        <span ref={glideRef} className="header__glide" aria-hidden="true" />
        {links.map(({ id, label, href, current }) => (
          <a
            key={id}
            className="header__link"
            href={href}
            data-link={id}
            aria-current={current}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setPointed(id)
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(':focus-visible')) setPointed(id)
            }}
            onBlur={() => setPointed(null)}
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="header__tools">
        <a className="header__tool header__github" href={GITHUB.href} target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={GITHUB_MARK} />
          </svg>
          <span className="visually-hidden">GitHub (öppnas i en ny flik)</span>
        </a>
        <ThemeSwitch />
      </div>

      <a
        className="header__cta"
        href={toSection(CONTACT.id)}
        aria-current={section === CONTACT.id ? 'location' : undefined}
      >
        {CONTACT.label}
      </a>
    </header>
  )
}
