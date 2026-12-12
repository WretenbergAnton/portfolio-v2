import { useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { level, tilt, useReveal } from './cardMotion'
import { Orb } from './Orb'
import { PHONE_SIZE, PICTURE_SIZE, PROJECTS, SCREEN_SIZE, VIEW_SIZE, WINDOW_SIZE, hasDetail } from './projectList'
import type { DetailedProject, Project, ProjectLink } from './projectList'
import { useStack } from './projectStack'
import { Sheet } from './Sheet'
import { useSheet } from './useSheet'
import type { SheetState } from './useSheet'
import './Section.css'
import './Projects.css'

/** Var i högen en ruta ligger, räknat underifrån (Projects.css). */
const place = (index: number) => ({ '--n': index }) as CSSProperties

/** En länk ut från sidan. Den öppnas i en ny flik, och pilen visar det. */
function OutLink({ link, className }: { link: ProjectLink; className: string }) {
  return (
    <a className={className} href={link.href} target="_blank" rel="noreferrer">
      {link.label}
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" />
      </svg>
      <span className="visually-hidden"> (öppnas i en ny flik)</span>
    </a>
  )
}

/**
 * Det som står till höger i en ruta: skärmbilderna som telefoner i en solfjäder, bilderna av en
 * webbsida i två fönster och en telefon, bladets bild på en svart scen, eller annars det som
 * sticker ut med projektet skrivet stort.
 */
function Visual({ project }: { project: Project }) {
  if (project.screens) {
    return (
      <div className="phones">
        <div className="phones__stage">
          {project.screens.map((screen) => (
            <span key={screen.image} className="phones__phone">
              <img src={screen.image} alt={screen.alt} {...SCREEN_SIZE} loading="lazy" decoding="async" />
            </span>
          ))}
        </div>
      </div>
    )
  }

  if (project.shots) {
    const { back, front, phone } = project.shots
    return (
      <div className="shots">
        <div className="shots__stage">
          {[back, front].map((shot) => (
            <span key={shot.image} className="shots__window">
              <img src={shot.image} alt={shot.alt} {...WINDOW_SIZE} loading="lazy" decoding="async" />
            </span>
          ))}
          <span className="shots__phone">
            <img src={phone.image} alt={phone.alt} {...PHONE_SIZE} loading="lazy" decoding="async" />
          </span>
        </div>
      </div>
    )
  }

  if (project.detail) {
    const { picture } = project.detail
    return (
      <div className="project__stage">
        {picture.orb ? (
          <Orb image={picture.image} alt={picture.alt} />
        ) : (
          <img src={picture.image} alt={picture.alt} {...PICTURE_SIZE} loading="lazy" decoding="async" />
        )}
        {project.key && <p className="project__say">{project.key}</p>}
      </div>
    )
  }

  return (
    <div className="project__figure" aria-hidden="true">
      <p className="project__key">{project.key}</p>
      {project.keyNote && <p className="project__note">{project.keyNote}</p>}
    </div>
  )
}

/**
 * Bladet om ett projekt. Överst bilden till vänster och till höger vad projektet är, siffror ur
 * det och vägen genom programmet. Under det bilder av vad projektet visar, och sist hur det är byggt.
 */
function ProjectSheet({ project, sheet }: { project: DetailedProject; sheet: SheetState }) {
  const { detail } = project

  return (
    <Sheet sheet={sheet} className="detail" label={project.kind} title={project.name}>
      <div className="detail__columns">
        <figure className="detail__figure">
          <div className="detail__stage">
            {detail.picture.orb ? (
              <Orb image={detail.picture.image} alt={detail.picture.alt} states />
            ) : (
              <img src={detail.picture.image} alt={detail.picture.alt} {...PICTURE_SIZE} loading="lazy" decoding="async" />
            )}
          </div>
          <figcaption>{detail.picture.caption}</figcaption>
        </figure>

        <div className="detail__text">
          <p className="detail__intro">{detail.intro}</p>

          <dl className="detail__facts">
            {detail.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>

          <h4 className="detail__heading">{detail.stepsTitle}</h4>
          <ol className="detail__steps">
            {detail.steps.map((step) => (
              <li key={step.name}>
                <strong>{step.name}</strong>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {detail.views && (
        <section className="detail__section">
          <h4 className="detail__heading">{detail.views.title}</h4>
          <p className="detail__lead">{detail.views.lead}</p>
          <div className="detail__views">
            {detail.views.shots.map((view) => (
              <figure key={view.image} className="detail__view">
                <img src={view.image} alt={view.alt} {...VIEW_SIZE} loading="lazy" decoding="async" />
                <figcaption>
                  <strong>{view.name}</strong>
                  <span>{view.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="detail__section">
        <h4 className="detail__heading">Så är det byggt</h4>
        <ul className="detail__build">
          {detail.build.map((part) => (
            <li key={part.name}>
              <strong>{part.name}</strong>
              <span>{part.text}</span>
            </li>
          ))}
        </ul>

        {project.stack && (
          <ul className="project__stack" aria-label="Tekniker">
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        )}
        {detail.note && <p className="detail__note">{detail.note}</p>}
      </section>
    </Sheet>
  )
}

/**
 * Fler projekt än Toli, under det jag är bra på. Varje projekt är en stor ruta, med texten till
 * vänster och något att titta på till höger. Rutorna läggs på hög när man scrollar: en ny glider
 * upp över den förra, som krymper lite och sticker fram i överkant bakom (projectStack.ts).
 * Ett projekt som har mer att visa går att trycka på, och då glider ett blad om det upp.
 */
export function Projects() {
  const stackRef = useReveal()
  useStack(stackRef)
  const sheet = useSheet()
  // Projektet som bladet visar. Det står kvar där medan bladet glider ner.
  const [shown, setShown] = useState(() => PROJECTS.find(hasDetail))

  // Hela rutan går att trycka på. Länkar i den går dit de ska, och den som markerar text får göra det.
  const openFrom = (event: MouseEvent<HTMLElement>, project: DetailedProject) => {
    if ((event.target as Element).closest('a') || window.getSelection()?.toString()) return
    setShown(project)
    sheet.show()
  }

  return (
    <section id="projekt" className="section projects" aria-labelledby="projects-title">
      <div className="section__inner">
        <header className="section__header">
          <p className="section__eyebrow">Fler projekt</p>
          <h2 id="projects-title" className="section__title">
            Mer som jag har <span className="section__accent">byggt.</span>
          </h2>
          <p className="section__lead">
            Toli är inte det enda. Här är några andra saker jag har byggt, själv eller tillsammans med en annan person, i
            telefonen, på webben och i terminalen.
          </p>
        </header>

        <div ref={stackRef} className="stack">
          {PROJECTS.map((project, index) => {
            const detailed = hasDetail(project) ? project : undefined
            return (
              <article
                key={project.name}
                className="card project"
                data-opens={detailed ? '' : undefined}
                style={place(index)}
                onPointerMove={tilt}
                onPointerLeave={level}
                onClick={detailed && ((event) => openFrom(event, detailed))}
              >
                <div className="project__body">
                  <p className="card__label">{project.kind}</p>
                  <h3 className="card__title project__name">{project.name}</h3>
                  {project.team && <p className="project__team">{project.team}</p>}
                  <p className="project__text">{project.text}</p>
                  {project.points && (
                    <ul className="project__points">
                      {project.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  {project.stack && (
                    <ul className="project__stack" aria-label="Tekniker">
                      {project.stack.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  )}
                  {(detailed || project.links.length > 0) && (
                    <p className="project__actions">
                      {/* Knappen har ingen egen hanterare: trycket på den går vidare till rutan, som öppnar bladet. */}
                      {detailed && (
                        <button
                          type="button"
                          className="project__visit project__more"
                          aria-haspopup="dialog"
                          aria-expanded={sheet.open && shown === detailed}
                        >
                          Visa detaljer
                          <span className="visually-hidden"> om {project.name}</span>
                          <svg viewBox="0 0 12 12" aria-hidden="true">
                            <path d="M4.5 2.5 8 6l-3.5 3.5" />
                          </svg>
                        </button>
                      )}
                      {project.links.map((link, position) => (
                        <OutLink
                          key={link.href}
                          link={link}
                          className={!detailed && position === 0 ? 'project__visit' : 'project__link'}
                        />
                      ))}
                    </p>
                  )}
                </div>

                <Visual project={project} />
              </article>
            )
          })}
        </div>

        {shown && <ProjectSheet project={shown} sheet={sheet} />}
      </div>
    </section>
  )
}
