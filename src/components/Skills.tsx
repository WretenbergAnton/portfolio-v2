import { lazy, Suspense, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { getTheme, subscribeTheme, THEMES } from '../theme'
import { level, order, tilt, useReveal } from './cardMotion'
import { CardFlow } from './CardFlow'
import { CodeSample } from './CodeSample'
import { ContrastDemo } from './ContrastDemo'
import { DesignLayers } from './DesignLayers'
import { Pipeline } from './Pipeline'
import { Reflow } from './Reflow'
import { TechBanner } from './TechBanner'
import './Section.css'
import './Skills.css'

// Kartan behöver världens kustlinjer, som hämtas för sig så att de inte tynger sidans första bild.
const MiniMap = lazy(() => import('./MiniMap'))

/** Rutornas rubriker. Utkast – byt mot dina egna ord. Texten under varje ruta står längre ner. */
const cards = {
  design: { label: 'Design', title: 'Allt börjar i ett designsystem.' },
  access: { label: 'Tillgänglighet', title: 'Kontrast som går att mäta.' },
  maps: { label: 'Kartor', title: 'Kartor som passar in i designen.' },
  motion: { label: 'Animation', title: 'Rörelse som känns fysisk.' },
  tests: { label: 'Test', title: 'Pipelines som ser till att allt går rätt.' },
  responsive: { label: 'Responsivt', title: 'En layout för alla skärmar.' },
  code: { label: 'TypeScript', title: 'Kod som är lätt att underhålla.' },
}

type SkillCardProps = {
  card: { label: string; title: string }
  /** Rutans bredd: den bredare av två i en rad, eller en av tre. Annars den smalare av två. */
  size?: 'wide' | 'third'
  /** Rutans plats i sin rad, från vänster. */
  place: number
  /** Förklaringen under det som visas. */
  note: ReactNode
  /** Det som rutan visar. */
  children: ReactNode
}

/** En ruta: vad det gäller överst, det som visas i mitten och en förklaring under. */
function SkillCard({ card, size, place, note, children }: SkillCardProps) {
  return (
    <article
      className={size ? `card skill skill--${size}` : 'card skill'}
      style={order(place)}
      onPointerMove={tilt}
      onPointerLeave={level}
    >
      <p className="card__label">{card.label}</p>
      <h3 className="card__title">{card.title}</h3>
      <div className="skill__demo">{children}</div>
      <p className="skill__note">{note}</p>
    </article>
  )
}

/**
 * Det jag är bra på, under första vyn. Varje ruta visar sin sak i stället för att beskriva den:
 * ett gränssnitt isärdraget i sina lager, textens kontrast uträknad på plats, resan på en karta
 * som ligger i rummet, en rad kort som bläddrar, en pipeline som kör, en sida som läggs om efter
 * bredden och ett utdrag ur sidans egen kod. Rutorna lutar sig mot pekaren. Längst ner rullar
 * teknikerna förbi i en banderoll (TechBanner.tsx).
 */
export function Skills() {
  const gridRef = useReveal()
  const theme = useSyncExternalStore(subscribeTheme, getTheme)
  const themeName = THEMES.find((entry) => entry.id === theme)?.name

  return (
    <section id="kompetens" className="section skills" aria-labelledby="skills-title">
      <div className="section__inner">
        <header className="section__header">
          <p className="section__eyebrow">Det här kan jag</p>
          <h2 id="skills-title" className="section__title">
            Från första skiss till <span className="section__accent">färdig app.</span>
          </h2>
          <p className="section__lead">
            Jag designar, bygger och testar själv. Rutorna här är byggda med samma saker som de handlar om.
          </p>
        </header>

        <div ref={gridRef} className="section__grid">
          <SkillCard
            card={cards.design}
            size="wide"
            place={0}
            note={
              <>
                Lagren har sidans egna färger i läget {themeName}. Byt ljusläge i menyn högst upp, så byts de.
              </>
            }
          >
            <DesignLayers />
          </SkillCard>

          <SkillCard
            card={cards.access}
            place={1}
            note={
              <>
                Uträknat i din webbläsare, mot rutans yta i läget {themeName}. WCAG kräver minst 4,5:1 för nivå AA.
              </>
            }
          >
            <ContrastDemo />
          </SkillCard>

          <SkillCard
            card={cards.maps}
            place={0}
            note="Ritad i koden, i sidans egna färger, så den byter utseende med ljusläget. Jordgloben högst upp är byggd i Mapbox, med resan som egna lager."
          >
            <Suspense fallback={<div className="minimap" />}>
              <MiniMap />
            </Suspense>
          </SkillCard>

          <SkillCard
            card={cards.motion}
            size="wide"
            place={1}
            note="Korten flyttas med en fjäderkurva i stället för en fast tid: de skjuter lite över målet och landar mjukt."
          >
            <CardFlow />
          </SkillCard>

          <SkillCard
            card={cards.tests}
            size="third"
            place={0}
            note="Varje ändring går igenom en pipeline: lint, typkontroll, enhetstester i Jest, flöden i Maestro och ett bygge. Går något fel stannar den där."
          >
            <Pipeline />
          </SkillCard>

          <SkillCard
            card={cards.responsive}
            size="third"
            place={1}
            note="Sidan i ramen läggs om på riktigt när ramen ändrar bredd, med container queries i CSS."
          >
            <Reflow />
          </SkillCard>

          <SkillCard
            card={cards.code}
            size="third"
            place={2}
            note="Jag håller hög kodstandard: typad kod, tydliga namn och små delar som gör en sak var. Raderna är hämtade ur sidans egen kod: de räknar ut kontrasten i rutan om tillgänglighet."
          >
            <CodeSample />
          </SkillCard>
        </div>
      </div>

      <TechBanner />
    </section>
  )
}
