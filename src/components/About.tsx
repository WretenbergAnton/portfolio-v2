import portrait from '../assets/portrait/anton.webp'
import { EMAIL } from '../contact'
import { HOME } from '../pages'
import { level, tilt } from './cardMotion'
import { ContactMenu } from './ContactMenu'
import './Section.css'
import './About.css'

/** Porträttets mått i pixlar, så att det har sin plats på sidan innan bilden har hämtats. */
const PORTRAIT_SIZE = { width: 526, height: 658 }

/** Det kortaste om mig, under texten. */
const FACTS = [
  { label: 'Just nu', value: 'Tredje året på universitetet' },
  { label: 'Bygger', value: 'Appar för iOS och Android, och hemsidor' },
  { label: 'Verktyg', value: 'React Native, SwiftUI och TypeScript' },
]

/**
 * Sidan om mig: ett porträtt, och en kort text om vem jag är och hur jag arbetar. Porträttet står
 * lite vridet mot texten, med en platta i sidans accentfärger bakom sig och en bricka framför. Det
 * vänder sig mot pekaren (cardMotion.ts), och då rör sig de tre lagren mot varandra.
 */
export function About() {
  return (
    <section className="section about" aria-labelledby="about-title">
      <div className="section__inner">
        <div className="about__layout">
          <div className="portrait" onPointerMove={tilt} onPointerLeave={level}>
            <div className="portrait__card">
              <span className="portrait__plate" aria-hidden="true" />
              <img
                className="portrait__photo"
                src={portrait}
                alt="Anton ler mot kameran utomhus, med solglasögonen uppskjutna i håret och gröna palmblad bakom sig"
                {...PORTRAIT_SIZE}
                fetchPriority="high"
                draggable={false}
              />
              <span className="portrait__sheen" aria-hidden="true" />
              <p className="portrait__tag">Öppen för jobb och uppdrag</p>
            </div>
          </div>

          <div className="about__text">
            <p className="section__eyebrow">Om mig</p>
            <h1 id="about-title" className="section__title">
              Det här är <span className="section__accent">jag.</span>
            </h1>
            <p className="section__lead">
              Jag heter Anton och går tredje året på universitetet. Vid sidan av studierna designar och bygger jag
              appar och hemsidor, från första skissen till färdig produkt.
            </p>
            <p className="about__more">
              Jag börjar i designen och bryr mig om detaljerna: hur en knapp svarar, hur en vy rör sig och att texten
              går att läsa.
            </p>

            <div className="about__actions">
              <ContactMenu email={EMAIL} />
              <a className="about__link" href={`${HOME}#projekt`}>
                Se vad jag har byggt
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
                </svg>
              </a>
            </div>

            <div className="about__facts">
              <dl>
                {FACTS.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
