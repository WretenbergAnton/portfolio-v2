import { Suspense, lazy, useEffect, useRef } from 'react'
import { NAME, SOURCE_HREF } from '../contact'
import { Encore } from './Encore'
import './Footer.css'

// Horisonten ritas med kartdata som hämtas för sig, så att den inte tynger resten av sidan.
const Horizon = lazy(() => import('./Horizon'))

/** Året i sidfoten: det år sidan visas. */
const YEAR = new Date().getFullYear()

/** Jorden har gått upp helt när så här stor del av rymden i sidfoten har kommit in i fönstret. */
const RISEN_AT = 0.9

/**
 * Säger till sidfoten hur långt dess rymd har kommit in i fönstret, som --rise från 0 till 1
 * (Footer.css låter jorden gå upp efter det). Extranumret under jorden räknas inte med, så jorden
 * har gått upp innan det syns. Den som har bett om mindre rörelse får jorden uppgången från början.
 */
function useRise() {
  const footerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const footer = footerRef.current
    if (!footer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const apply = () => {
      frame = 0
      const shown = window.innerHeight - footer.getBoundingClientRect().top
      const space = footer.offsetHeight - (footer.querySelector<HTMLElement>('.encore')?.offsetHeight ?? 0)
      const rise = Math.min(Math.max(shown / (space * RISEN_AT), 0), 1)
      footer.style.setProperty('--rise', rise.toFixed(4))
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      footer.style.removeProperty('--rise')
    }
  }, [])

  return footerRef
}

/**
 * Sidfoten: sidan slutar där den började, i rymden. Överst står vems sidan är, vad den är byggd i,
 * en länk till dess kod och en väg upp till toppen. Under det går jorden upp vid horisonten medan
 * man scrollar de sista stegen (Horizon.tsx), med ett tack ovanför. Allra sist kommer ett
 * extranummer (Encore.tsx).
 */
export function Footer() {
  const footerRef = useRise()

  return (
    <footer ref={footerRef} className="footer">
      <div className="footer__inner">
        <p>
          © {YEAR} {NAME}
        </p>
        <p className="footer__made">Designad och byggd av mig, i React och TypeScript.</p>
        <nav className="footer__links" aria-label="Sidfot">
          <a href={SOURCE_HREF} target="_blank" rel="noreferrer">
            Sidans kod <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> (öppnas i en ny flik)</span>
          </a>
          <a href="#top">
            Till toppen <span aria-hidden="true">↑</span>
          </a>
        </nav>
      </div>

      <div className="footer__space">
        <p className="footer__thanks">Tack för att du tittade förbi.</p>
        <Suspense fallback={null}>
          <Horizon />
        </Suspense>
      </div>

      <Encore />
    </footer>
  )
}
