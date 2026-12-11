import { Closing } from './components/Closing'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import './App.css'

function App() {
  return (
    <div id="top" className="shell">
      <Header />
      <main>
        <Hero />
        <Skills />
        <Projects />
        <Closing />
      </main>
    </div>
  )
}

export default App
