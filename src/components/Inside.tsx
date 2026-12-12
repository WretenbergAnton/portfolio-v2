import { useEffect, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { AppPhone } from './AppScreens'
import { JourneyLeg } from './JourneyLeg'
import type { ZoomStage } from './scrollZoom'
import './Inside.css'

/**
 * Tre delar av Toli, och hur jag har jobbat med var och en. Utkast – byt mot dina egna ord.
 * Ordningen är den som appens vyer ligger i på telefonens skärm (AppScreens.tsx).
 */
const parts = [
  {
    name: 'Rutten',
    title: 'Rörelse som glider, inte hackar.',
    text: 'Resan ritas som mjuka bågar mellan stoppen. Det som rör sig på kartan flyttas på UI-tråden, i skärmens egen bildtakt, och jag mätte och byggde om tills kartan slutade rita om sig i onödan.',
    tags: ['React Native', 'Reanimated', 'Prestanda'],
  },
  {
    name: 'Dagsprogrammet',
    title: 'En egen gest, byggd från grunden.',
    text: 'Man bläddrar mellan dagarna med en gest jag har byggt själv: dagen följer fingret och fotot glider långsammare, som genom ett fönster. Den som har valt Minska rörelse får en lugnare variant.',
    tags: ['Reanimated', 'Gester', 'Tillgänglighet'],
  },
  {
    name: 'Chatten',
    title: 'Ett designsystem som håller ihop.',
    text: 'Färger, typsnitt och mått har namn efter vad de används till, i ljust och mörkt läge. Kontrasten testas automatiskt mot WCAG AA, och flödena körs från början till slut i simulatorn.',
    tags: ['Designsystem', 'Jest', 'Maestro'],
  },
]

/** Stegen inne i telefonen: jordgloben först, sedan delarna. */
const steps = ['Globen', ...parts.map((part) => part.name)]

/**
 * Kartan i appens ruttvy skapas tidigast så här länge efter att sidan har laddats, när
 * jordgloben har hunnit ritas, och då först när ingen har scrollat på en stund.
 */
const MAP_AFTER_MILLISECONDS = 2500
const MAP_QUIET_MILLISECONDS = 400

/** Var i raden av steg en text hör hemma, för Inside.css. */
const at = (step: number) => ({ '--at': step }) as CSSProperties

type Props = {
  /** Platsen där jordgloben står när man är inne i telefonen. Inzoomningen mäter upp den. */
  globeRef: RefObject<HTMLDivElement | null>
  /** Berättar hur långt scrollningen har kommit. */
  stage: ZoomStage
  /** Scrollar till ett av stegen. */
  goTo: (step: number) => void
}

/**
 * Det man ser när man har zoomat in i telefonen: hur jag har byggt Toli. Först jordgloben med
 * resan; scrollar man vidare kommer en telefon med appen, och för varje steg byter den sida och
 * texten bredvid berättar hur jag har jobbat med den delen. Flikarna hoppar till ett steg.
 *
 * Allt tonar fram när telefonens ram har lämnat vyn, och följer sedan scrollningen (scrollZoom.ts).
 */
export function Inside({ globeRef, stage, goTo }: Props) {
  // Steget som visas, och om man har kommit in i telefonen. Bara de hela bytena ritar om.
  const step = useSyncExternalStore(stage.onDrawn, () => Math.round(stage.shown()?.step ?? 0))
  const inside = useSyncExternalStore(stage.onDrawn, () => (stage.shown()?.inside ?? 0) > 0)

  // Att skapa kartan i appens ruttvy tar en stund, och gör man det mitt i en scrollning hackar
  // den. Därför skapas kartan en stund efter att sidan har laddats, när ingen har scrollat på ett
  // tag, och annars senast när man är inne i telefonen.
  const [mapWanted, setMapWanted] = useState(false)
  useEffect(() => {
    let quiet = 0
    const whenQuiet = () => {
      clearTimeout(quiet)
      quiet = window.setTimeout(() => setMapWanted(true), MAP_QUIET_MILLISECONDS)
    }
    const loaded = window.setTimeout(() => {
      whenQuiet()
      window.addEventListener('scroll', whenQuiet, { passive: true })
    }, MAP_AFTER_MILLISECONDS)
    return () => {
      clearTimeout(loaded)
      clearTimeout(quiet)
      window.removeEventListener('scroll', whenQuiet)
    }
  }, [])
  if (inside && !mapWanted) setMapWanted(true)

  // Den som tabbar till flikarna innan man har scrollat in ser dem inte. Då scrollas sidan dit.
  // Det görs i nästa bild: webbläsaren scrollar själv fram det som får fokus, och på smala skärmar
  // avbryter det annars scrollningen hit.
  const reveal = () => {
    if ((stage.shown()?.inside ?? 0) < 1) requestAnimationFrame(() => goTo(0))
  }

  return (
    <section className="inside" aria-labelledby="inside-title">
      <div className="inside__text">
        <div className="inside__panels">
          <div className="inside__panel" style={at(0)}>
            <p className="inside__eyebrow">Toli</p>
            <h2 id="inside-title" className="inside__title">
              Design och kod, hela vägen.
            </h2>
            <p className="inside__lead">
              Toli har jag designat och byggt själv, i React Native med Expo och TypeScript och med Supabase bakom.
              Scrolla vidare för att se tre delar av appen, och hur jag har jobbat med dem.
            </p>
          </div>
          {parts.map((part, index) => (
            <div key={part.name} className="inside__panel" style={at(index + 1)}>
              <p className="inside__eyebrow">{part.name}</p>
              <h3 className="inside__title inside__title--part">{part.title}</h3>
              <p className="inside__lead">{part.text}</p>
              <ul className="inside__tags" aria-label="Tekniker">
                {part.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="inside__tabs" role="group" aria-label="Delar av Toli" onFocus={reveal}>
          {steps.map((name, index) => (
            <button key={name} type="button" aria-pressed={step === index} onClick={() => goTo(index)}>
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="inside__view">
        <div ref={globeRef} className="inside__globe" />
        <p className="inside__leg">
          <JourneyLeg />
        </p>
        <div className="inside__phone">
          <AppPhone withMap={mapWanted} />
        </div>
      </div>
    </section>
  )
}
