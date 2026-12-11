import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, SyntheticEvent } from 'react'
import { TECHS } from './techs'
import type { Tech } from './techs'
import './TechBanner.css'

/**
 * Så många gånger raden med tekniker upprepas i banderollen. Den rullar en rads bredd och börjar
 * sedan om, så det måste finnas rader nog att fylla också ett mycket brett fönster under tiden.
 */
const COPIES = 4

/** Så länge tar det för bladet att glida ner, respektive tona bort utan rörelse (TechBanner.css). */
const CLOSE_MILLISECONDS = 400
const CLOSE_CALM_MILLISECONDS = 200

/** Var i ordningen en teknik står på bladet, så att rutorna kan komma in en efter en. */
const order = (index: number) => ({ '--i': index }) as CSSProperties

/** Loggans färger, som TechBanner.css väljer mellan efter om sidan är ljus eller mörk. */
const brand = (tech: Tech) =>
  ({ '--brand': tech.color, '--brand-dark': tech.colorOnDark, '--brand-light': tech.colorOnLight }) as CSSProperties

function TechLogo({ tech }: { tech: Tech }) {
  if (!tech.logo) {
    return (
      <span className="tech-logo tech-logo--letter" aria-hidden="true">
        {tech.name[0]}
      </span>
    )
  }
  // En logga som är bredare än den är hög får vara det, så att den blir lika hög som de andra.
  const [, , width, height] = (tech.viewBox ?? '0 0 24 24').split(' ').map(Number)
  return (
    <svg className="tech-logo" viewBox={tech.viewBox ?? '0 0 24 24'} style={{ aspectRatio: width / height }} aria-hidden="true">
      <path d={tech.logo} />
    </svg>
  )
}

/** Märket i hörnet på en bricka, som visar att den går att vända. */
function TurnMark() {
  return (
    <svg className="techsheet__turn" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M13 8a5 5 0 0 1-8.9 3.1M3 8a5 5 0 0 1 8.9-3.1" />
      <path d="M12.2 2.2v2.9H9.3M3.8 13.8v-2.9h2.9" />
    </svg>
  )
}

/**
 * Teknikerna jag bygger med, som en banderoll längst ner där de rullar förbi med sina loggor i
 * sina egna färger. Knappen "Visa alla" ovanför den, eller ett tryck på själva banderollen, låter
 * ett blad glida upp underifrån med alla tekniker i ett rutnät. Varje teknik är en bricka som
 * vänder sig när man trycker på den, och på baksidan står vad jag kan i den. Bladet stängs med
 * krysset, med Escape eller med ett klick utanför.
 */
export function TechBanner() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const closing = useRef(0)
  const [open, setOpen] = useState(false)
  // Namnen på de brickor som ligger med baksidan upp.
  const [turned, setTurned] = useState<ReadonlySet<string>>(new Set())
  const titleId = useId()

  const turn = (name: string) =>
    setTurned((before) => {
      const after = new Set(before)
      if (!after.delete(name)) after.add(name)
      return after
    })

  const show = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    clearTimeout(closing.current)
    if (!dialog.open) {
      dialog.showModal()
      // Fokus börjar på bladets rubrik, så att en skärmläsare läser upp vad som har öppnats.
      titleRef.current?.focus()
      // Läser av ett mått, så att bladet först ritas nedanför fönstret och sedan glider upp därifrån.
      void dialog.offsetHeight
    }
    dialog.toggleAttribute('data-shown', true)
    setOpen(true)
  }, [])

  const hide = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog?.open) return
    dialog.toggleAttribute('data-shown', false)
    setOpen(false)
    // Bladet stängs på riktigt först när det har glidit ner. Då går fokus tillbaka till banderollen.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clearTimeout(closing.current)
    closing.current = window.setTimeout(
      () => {
        dialog.close()
        // Nästa gång bladet öppnas ligger alla brickor med framsidan upp igen.
        setTurned(new Set())
      },
      calm ? CLOSE_CALM_MILLISECONDS : CLOSE_MILLISECONDS,
    )
  }, [])

  useEffect(() => () => clearTimeout(closing.current), [])

  // Escape ska låta bladet glida ner i stället för att försvinna direkt.
  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    hide()
  }

  // Ett klick på slöjan utanför bladet träffar själva dialogen, inte något i den.
  const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) hide()
  }

  return (
    <div className="techband">
      <div className="techband__head">
        <h3 className="techband__title">Tekniker jag bygger med</h3>
        <button type="button" className="techband__more" aria-haspopup="dialog" aria-expanded={open} onClick={show}>
          Visa alla
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 7.5 6 4l3.5 3.5" />
          </svg>
        </button>
      </div>

      {/* Banderollen går också att trycka på. Skärmläsare och tangentbord har knappen ovanför. */}
      <div className="techband__strip" aria-hidden="true" onClick={show}>
        <div className="techband__track" style={{ '--copies': COPIES, '--count': TECHS.length } as CSSProperties}>
          {Array.from({ length: COPIES }, (_, copy) => (
            <span key={copy} className="techband__run">
              {TECHS.map((tech) => (
                <span key={tech.name} className="techband__item" style={brand(tech)}>
                  <TechLogo tech={tech} />
                  {tech.name}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <dialog ref={dialogRef} className="techsheet" aria-labelledby={titleId} onCancel={onCancel} onClick={onDialogClick}>
        <div className="techsheet__inner">
          <header className="techsheet__head">
            <div>
              <h3 ref={titleRef} id={titleId} className="techsheet__title" tabIndex={-1}>
                Tekniker jag bygger med
              </h3>
              <p className="techsheet__hint">Tryck på en teknik, så vänder den sig och visar vad jag kan i den.</p>
            </div>
            <button type="button" className="techsheet__close" aria-label="Stäng" onClick={hide}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="m2.5 2.5 7 7m0-7-7 7" />
              </svg>
            </button>
          </header>

          <ul className="techsheet__grid">
            {TECHS.map((tech, index) => {
              const back = turned.has(tech.name)
              return (
                <li key={tech.name} style={{ ...order(index), ...brand(tech) }}>
                  <button type="button" className="techsheet__tile" aria-expanded={back} onClick={() => turn(tech.name)}>
                    <span className="techsheet__face" aria-hidden={back}>
                      <TechLogo tech={tech} />
                      <strong>{tech.name}</strong>
                      <span>{tech.use}</span>
                      <TurnMark />
                    </span>
                    <span className="techsheet__face techsheet__face--back" aria-hidden={!back}>
                      <strong>{tech.name}</strong>
                      <span>{tech.can}</span>
                      <TurnMark />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </dialog>
    </div>
  )
}
