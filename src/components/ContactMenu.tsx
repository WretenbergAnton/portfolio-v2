import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { moveBetweenMenuItems, useMenu } from './useMenu'
import './Menu.css'
import './ContactMenu.css'

/** Så länge visas beskedet efter att adressen har kopierats, eller inte gick att kopiera. */
const COPY_NOTICE_MILLISECONDS = 2000

const icon = (shape: ReactNode) => (
  <svg className="menu__icon" viewBox="0 0 24 24" aria-hidden="true">
    {shape}
  </svg>
)
const newTabIcon = icon(<path d="M8 7h9v9M17 7 7 17" />)
const mailIcon = icon(
  <>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </>,
)
const copyIcon = icon(
  <>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
    <path d="M15.5 8.5v-1a3 3 0 0 0-3-3h-5a3 3 0 0 0-3 3v5a3 3 0 0 0 3 3h1" />
  </>,
)
const checkIcon = icon(<path d="m5.5 12.5 4.5 4.5 8.5-9.5" />)

/** Sätten att mejla: två webbmejl som öppnas i en ny flik, och enhetens egen mejlapp. */
function mailOptions(email: string) {
  const to = encodeURIComponent(email)
  return [
    { label: 'Gmail', href: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`, newTab: true },
    { label: 'Outlook', href: `https://outlook.live.com/mail/0/deeplink/compose?to=${to}`, newTab: true },
    { label: 'Mejlappen', href: `mailto:${email}`, newTab: false },
  ]
}

const COPY_LABELS = {
  idle: 'Kopiera adressen',
  copied: 'Kopierad',
  failed: 'Gick inte att kopiera',
}

type Props = {
  email: string
}

/**
 * Knappen "Kontakta mig", som fäller ut en meny ovanför sig där besökaren väljer hur mejlet ska
 * skrivas. Medan menyn är öppen ligger en slöja över resten av sidan; ett klick på den stänger.
 */
export function ContactMenu({ email }: Props) {
  const { open, toggle, close, rootRef } = useMenu<HTMLDivElement>()
  const [copy, setCopy] = useState<keyof typeof COPY_LABELS>('idle')
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const options = mailOptions(email)

  // När menyn öppnas hamnar fokus på första valet, så att den går att styra med tangentbordet.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open])

  useEffect(() => {
    if (copy === 'idle') return
    const timer = setTimeout(() => setCopy('idle'), COPY_NOTICE_MILLISECONDS)
    return () => clearTimeout(timer)
  }, [copy])

  const copyAddress = () =>
    navigator.clipboard.writeText(email).then(
      () => setCopy('copied'),
      () => setCopy('failed'),
    )

  return (
    <div ref={rootRef} className="contact">
      <div className="contact__veil" data-open={open} onClick={close} />
      <button
        type="button"
        className="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
      >
        Kontakta mig
        <svg className="button__chevron" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m2.5 7.5 3.5-3.5 3.5 3.5" />
        </svg>
      </button>

      <div id={menuId} className="menu contact__menu" data-open={open} inert={!open}>
        <p className="menu__title">{email}</p>

        <div ref={menuRef} role="menu" aria-label="Välj hur du vill mejla" onKeyDown={moveBetweenMenuItems}>
          {options.map(({ label, href, newTab }, index) => (
            <a
              key={label}
              role="menuitem"
              className="menu__item menu__entry"
              style={{ '--i': index } as CSSProperties}
              href={href}
              target={newTab ? '_blank' : undefined}
              rel={newTab ? 'noreferrer' : undefined}
              onClick={close}
            >
              <span>
                {label}
                {newTab && <span className="visually-hidden"> (öppnas i en ny flik)</span>}
              </span>
              {newTab ? newTabIcon : mailIcon}
            </a>
          ))}

          <button
            type="button"
            role="menuitem"
            className="menu__item menu__item--apart menu__entry"
            style={{ '--i': options.length } as CSSProperties}
            onClick={copyAddress}
          >
            <span aria-live="polite">{COPY_LABELS[copy]}</span>
            {copy === 'copied' ? checkIcon : copyIcon}
          </button>
        </div>
      </div>
    </div>
  )
}
