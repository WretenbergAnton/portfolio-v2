import { useLayoutEffect } from 'react'
import { Closing } from './components/Closing'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import './App.css'

/**
 * Den som kommer hit med ett ankare i adressen, till exempel från sidan om mig till /#projekt, ska
 * hamna vid den delen. Webbläsaren letar efter ankaret innan sidan har ritats och hittar det inte,
 * så det görs om här när delarna finns. Vid omladdning och bakåt i historiken får webbläsaren
 * i stället ställa sidan där den stod.
 */
function useAnchorOnArrival() {
  useLayoutEffect(() => {
    const [arrival] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (arrival && arrival.type !== 'navigate') return
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])
}

function App() {
  useAnchorOnArrival()

  return (
    <div id="top" className="shell">
      <Header page="home" />
      <main>
        <Hero />
        <Skills />
        <Projects />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}

export default App
