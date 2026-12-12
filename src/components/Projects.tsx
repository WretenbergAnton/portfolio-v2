import { level, order, tilt, useReveal } from './cardMotion'
import { FEATURED, PROJECTS, SCREEN_SIZE } from './projectList'
import type { ProjectLink } from './projectList'
import './Section.css'
import './Projects.css'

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
 * Fler projekt än Toli, under det jag är bra på. Det första visas stort, med tre skärmbilder som
 * står som telefoner i en solfjäder i rummet. De andra har en ruta var, med det som sticker ut
 * skrivet stort överst. Rutorna tonar fram och lutar sig mot pekaren som de ovanför (cardMotion.ts).
 */
export function Projects() {
  const gridRef = useReveal()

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

        <div ref={gridRef} className="section__grid">
          <article className="card project project--featured" style={order(0)} onPointerMove={tilt} onPointerLeave={level}>
            <div className="project__body">
              <p className="card__label">{FEATURED.kind}</p>
              <h3 className="card__title project__name">{FEATURED.name}</h3>
              <p className="project__team">{FEATURED.team}</p>
              <p className="project__text">{FEATURED.text}</p>
              <ul className="project__points">
                {FEATURED.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <OutLink link={FEATURED.link} className="project__visit" />
            </div>

            <div className="phones">
              <div className="phones__stage">
                {FEATURED.screens.map((screen) => (
                  <span key={screen.image} className="phones__phone">
                    <img src={screen.image} alt={screen.alt} {...SCREEN_SIZE} loading="lazy" decoding="async" />
                  </span>
                ))}
              </div>
            </div>
          </article>

          {PROJECTS.map((project, index) => (
            <article
              key={project.name}
              className="card project"
              style={order(index)}
              onPointerMove={tilt}
              onPointerLeave={level}
            >
              <p className="project__key" aria-hidden="true">
                {project.key}
              </p>
              <p className="card__label">{project.kind}</p>
              <h3 className="card__title">{project.name}</h3>
              {project.team && <p className="project__team">{project.team}</p>}
              <p className="project__text">{project.text}</p>
              <ul className="project__stack" aria-label="Tekniker">
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              {project.links.length > 0 && (
                <p className="project__links">
                  {project.links.map((link) => (
                    <OutLink key={link.href} link={link} className="project__link" />
                  ))}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
