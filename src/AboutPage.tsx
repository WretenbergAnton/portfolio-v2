import { About } from './components/About'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import './App.css'

/** Sidan om mig, som ligger på /om/: samma header och sidfot som startsidan, och delen om mig emellan. */
function AboutPage() {
  return (
    <div id="top" className="shell">
      <Header page="about" />
      <main>
        <About />
      </main>
      <Footer />
    </div>
  )
}

export default AboutPage
