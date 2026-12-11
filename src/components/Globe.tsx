import { Suspense, lazy, useCallback, useState } from 'react'
import { MapGlobe } from './MapGlobe'
import type { ZoomStage } from './scrollZoom'
import './Globe.css'

const DrawnGlobe = lazy(() => import('./DrawnGlobe'))

const token = import.meta.env.VITE_MAPBOX_TOKEN

type Props = {
  /** Säger var på himlen globen ska stå och hur stor den ska vara. */
  stage: ZoomStage
}

/**
 * Jordgloben på telefonens skärm: en karta från Mapbox när det finns en token och kartan går
 * att visa, annars en ritad glob med samma rutt.
 */
export function Globe({ stage }: Props) {
  const [mapUnavailable, setMapUnavailable] = useState(false)
  const handleUnavailable = useCallback(() => setMapUnavailable(true), [])

  if (!token || mapUnavailable) {
    return (
      <Suspense fallback={null}>
        <DrawnGlobe stage={stage} />
      </Suspense>
    )
  }

  return <MapGlobe token={token} stage={stage} onUnavailable={handleUnavailable} />
}
