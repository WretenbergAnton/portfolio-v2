import { EMAIL } from '../contact'
import { ContactMenu } from './ContactMenu'
import { Globe } from './Globe'
import { Inside } from './Inside'
import { JourneyLeg } from './JourneyLeg'
import { Phone } from './Phone'
import { useScrollZoom } from './scrollZoom'
import './Hero.css'

/** Utkast – byt mot dina egna ord. */
const toliFacts = [
  { label: 'Roll', value: 'Design och utveckling' },
  { label: 'Teknik', value: 'React Native, Expo, TypeScript, Supabase' },
  { label: 'Plattform', value: 'iOS och Android' },
]

/**
 * Sidans första vy: lite om Anton, och telefonen med jordgloben. När man scrollar zoomas
 * telefonen in tills dess skärm fyller hela vyn. Då tonar det som finns inne i den fram, och
 * scrollar man vidare bläddrar man mellan delarna där (Inside.tsx).
 *
 * Telefonen är bara en ram. Det som syns på skärmen, himlen med globen, är ett eget lager som är
 * lika stort som fönstret och klipps till skärmens form.
 */
export function Hero() {
  const { heroRef, viewRef, pinRef, slotRef, globeRef, stage, goTo } = useScrollZoom()

  return (
    <section ref={heroRef} className="hero">
      <div className="hero__content">
        <div className="hero__about">
          <p className="eyebrow">Hej, jag heter Anton.</p>
          <h1>Jag designar och bygger appar och hemsidor.</h1>
          <p className="subhead">
            Skaparen av bland annat <span className="subhead__toli">Toli</span>.
          </p>
          <p className="lead">
            Jag gillar att bygga appar och hemsidor där varje detalj är genomtänkt. Toli är reseappen jag har
            designat och byggt åt resebolaget tolitravels, med rutten, dagsprogrammet och chatten samlat på ett ställe.
          </p>

          <div className="actions">
            <ContactMenu email={EMAIL} />
            <p className="actions__note">Öppen för jobb och uppdrag.</p>
          </div>

          <section className="facts" aria-labelledby="facts-title">
            <h2 id="facts-title" className="facts__title">
              Toli i korthet
            </h2>
            <dl className="facts__list">
              {toliFacts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <div ref={viewRef} className="hero__view">
        <div ref={pinRef} className="hero__pin">
          <div className="sky">
            <Globe stage={stage} />
          </div>
          <Inside globeRef={globeRef} stage={stage} goTo={goTo} />

          <div className="hero__frame">
            <figure className="stage">
              <div ref={slotRef} className="stage__slot">
                <span className="stage__glow" />
                <Phone />
              </div>
              <figcaption className="stage__caption">
                <strong>Toli</strong>
                <span aria-hidden="true">·</span>
                <JourneyLeg />
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
