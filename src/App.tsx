import { Header } from './components/Header'
import { Hero } from './components/Hero'
import './App.css'

function App() {
  return (
    <div id="top" className="shell">
      <Header />
      <main>
        <Hero />
      </main>
    </div>
  )
}

export default App
