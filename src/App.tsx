/** Platshållare – byt ut mot dina riktiga projekt. */
const projects = [
  {
    title: 'Projekt ett',
    description: 'Kort beskrivning av vad du byggde och varför.',
    href: '#',
  },
  {
    title: 'Projekt två',
    description: 'Kort beskrivning av vad du byggde och varför.',
    href: '#',
  },
  {
    title: 'Projekt tre',
    description: 'Kort beskrivning av vad du byggde och varför.',
    href: '#',
  },
]

const year = new Date().getFullYear()

function App() {
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top">
          Anton Wretenberg
        </a>
        <nav aria-label="Huvudmeny">
          <a href="#projekt">Projekt</a>
          <a href="#om">Om mig</a>
          <a href="#kontakt">Kontakt</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <h1>Hej, jag heter Anton.</h1>
          <p>En kort rad om vem du är och vad du bygger.</p>
        </section>

        <section id="projekt">
          <h2>Projekt</h2>
          <ul className="projects">
            {projects.map((project) => (
              <li key={project.title}>
                <a href={project.href}>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="om">
          <h2>Om mig</h2>
          <p>Här kommer en längre text om dig, din bakgrund och vad du gillar att jobba med.</p>
        </section>

        <section id="kontakt">
          <h2>Kontakt</h2>
          <p>
            Du hittar mig på{' '}
            <a href="https://github.com/WretenbergAnton" target="_blank" rel="noreferrer">
              GitHub
            </a>
            .
          </p>
        </section>
      </main>

      <footer className="site-footer">© {year} Anton Wretenberg</footer>
    </>
  )
}

export default App
