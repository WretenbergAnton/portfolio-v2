import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { EMAIL, GITHUB, NAME, ROLE } from '../contact'
import { level, tilt, useReveal } from './cardMotion'
import { ContactMenu } from './ContactMenu'
import './Section.css'
import './Closing.css'

/** Så länge står beskedet kvar efter att adressen har kopierats, eller inte gick att kopiera. */
const COPY_NOTICE_MILLISECONDS = 2000

/** Det som står på mejlraden när pekaren är över den, och efter ett tryck. */
const COPY_ACTIONS = {
  idle: 'Kopiera adressen',
  copied: 'Kopierad',
  failed: 'Gick inte att kopiera',
}

/** Det som läses upp efter ett tryck. Inget innan dess. */
const COPY_ANNOUNCEMENTS = {
  idle: '',
  copied: 'Mejladressen är kopierad.',
  failed: 'Det gick inte att kopiera mejladressen.',
}

const icon = (shape: ReactNode) => (
  <svg className="visit__icon" viewBox="0 0 24 24" aria-hidden="true">
    {shape}
  </svg>
)
const copyIcon = icon(
  <>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
    <path d="M15.5 8.5v-1a3 3 0 0 0-3-3h-5a3 3 0 0 0-3 3v5a3 3 0 0 0 3 3h1" />
  </>,
)
const checkIcon = icon(<path d="m5.5 12.5 4.5 4.5 8.5-9.5" />)
const newTabIcon = icon(<path d="M8 7h9v9M17 7 7 17" />)

/** Namnets första bokstäver, som står i den runda brickan på visitkortet. */
const initials = NAME.split(' ')
  .map((part) => part[0])
  .join('')

/**
 * Sidans avslutning: en fråga, knappen som öppnar mejlmenyn och ett visitkort med sätten att nå
 * mig. Kortet står lite vridet i rummet, vänder sig mot pekaren när den kommer över det
 * (cardMotion.ts) och går att trycka på: mejlraden kopierar adressen, och GitHub-raden öppnar profilen.
 */
export function Closing() {
  const layoutRef = useReveal()
  const [copy, setCopy] = useState<keyof typeof COPY_ACTIONS>('idle')

  useEffect(() => {
    if (copy === 'idle') return
    const timer = setTimeout(() => setCopy('idle'), COPY_NOTICE_MILLISECONDS)
    return () => clearTimeout(timer)
  }, [copy])

  const copyAddress = () =>
    navigator.clipboard.writeText(EMAIL).then(
      () => setCopy('copied'),
      () => setCopy('failed'),
    )

  return (
    <section id="kontakt" className="section closing" aria-labelledby="closing-title">
      <div className="section__inner">
        <div ref={layoutRef} className="closing__layout">
          <div className="closing__text">
            <p className="section__eyebrow">Kontakt</p>
            <h2 id="closing-title" className="section__title">
              Ska vi bygga något <span className="section__accent">tillsammans?</span>
            </h2>
            <p className="section__lead">
              Har du en idé, en app, en hemsida eller en roll du vill prata om? Mejla mig, så tar vi det därifrån.
            </p>
            <div className="closing__actions">
              <ContactMenu email={EMAIL} />
            </div>
          </div>

          <div className="visit" onPointerMove={tilt} onPointerLeave={level}>
            <address className="card visit__card">
              <div className="visit__head">
                <span className="visit__avatar" aria-hidden="true">
                  {initials}
                </span>
                <p className="visit__name">{NAME}</p>
                <p className="visit__role">{ROLE}</p>
              </div>

              <ul className="visit__rows">
                <li>
                  <button type="button" className="visit__row" data-state={copy} onClick={copyAddress}>
                    <span className="visit__label">
                      <span className="visit__what">Mejl</span>
                      <span className="visit__do">{COPY_ACTIONS[copy]}</span>
                    </span>
                    <span className="visit__value">{EMAIL}</span>
                    {copy === 'copied' ? checkIcon : copyIcon}
                  </button>
                </li>
                <li>
                  <a className="visit__row" href={GITHUB.href} target="_blank" rel="noreferrer">
                    <span className="visit__label">
                      <span className="visit__what">GitHub</span>
                      <span className="visit__do">Öppna profilen</span>
                    </span>
                    <span className="visit__value">{GITHUB.name}</span>
                    {newTabIcon}
                    <span className="visually-hidden"> (öppnas i en ny flik)</span>
                  </a>
                </li>
              </ul>

              <p className="visit__status">Öppen för jobb och uppdrag</p>
              <span className="visually-hidden" aria-live="polite">
                {COPY_ANNOUNCEMENTS[copy]}
              </span>
            </address>
          </div>
        </div>
      </div>
    </section>
  )
}
