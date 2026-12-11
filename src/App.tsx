import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Skills } from './components/Skills'
import './App.css'

function App() {
  return (
    <div id="top" className="shell">
      <Header />
      <main>
        <Hero />
        <Skills />
      </main>
    </div>
  )
}

export default App
