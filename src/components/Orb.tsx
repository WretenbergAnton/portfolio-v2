import { useEffect, useRef, useState } from 'react'
import { PICTURE_SIZE } from './projectList'
import { startOrb } from './orbScene'
import type { OrbScene, OrbState } from './orbScene'
import './Orb.css'

/** Lägena som går att välja under orben, i den ordning Zero går igenom dem när han får en fråga. */
const STATES: { state: OrbState; name: string }[] = [
  { state: 'idle', name: 'Vilar' },
  { state: 'listening', name: 'Lyssnar' },
  { state: 'thinking', name: 'Tänker' },
  { state: 'speaking', name: 'Pratar' },
]

type Props = {
  /** Bilden av orben. Den står där tills orben ritas, och i stället för den där den inte kan ritas. */
  image: string
  alt: string
  /** Med lägen står knappar under orben som byter vad Zero gör. */
  states?: boolean
}

/**
 * Zeros orb, levande: den ritas i 3D över bilden av sig själv och vänder sig lite mot pekaren.
 * Den som har bett om mindre rörelse, eller saknar WebGL, ser bilden.
 */
export function Orb({ image, alt, states = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<OrbScene | null>(null)
  const [live, setLive] = useState(false)
  const [state, setState] = useState<OrbState>('idle')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let seen = false

    const stop = () => {
      sceneRef.current?.stop()
      sceneRef.current = null
      setLive(false)
      setState('idle')
    }
    const start = () => {
      stop()
      if (seen && !calm.matches) sceneRef.current = startOrb(canvas, () => setLive(true), stop)
    }
    // Scenen görs först när orben kommer in i fönstret, så att den som aldrig ser den slipper den.
    const arrival = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen = true
      arrival.disconnect()
      start()
    })

    arrival.observe(canvas)
    calm.addEventListener('change', start)
    return () => {
      arrival.disconnect()
      calm.removeEventListener('change', start)
      stop()
    }
  }, [])

  const choose = (next: OrbState) => {
    setState(next)
    sceneRef.current?.setState(next)
  }

  return (
    <div className="orb" data-live={live ? '' : undefined}>
      <div className="orb__frame">
        <img src={image} alt={alt} {...PICTURE_SIZE} loading="lazy" decoding="async" />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      {states && live && (
        <div className="orb__states" role="group" aria-label="Vad Zero gör">
          {STATES.map((option) => (
            <button
              key={option.state}
              type="button"
              aria-pressed={state === option.state}
              onClick={() => choose(option.state)}
            >
              {option.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
