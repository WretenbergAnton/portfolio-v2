import { useEffect, useRef } from 'react'
import { geoOrthographic, geoPath } from 'd3-geo'
import type { GeoPath, GeoProjection } from 'd3-geo'
import { drawEarth } from './earth'
import { readGlobePalette, watchGlobePalette } from './globePalette'
import type { GlobePalette } from './globePalette'
import { STOPS } from './route'

/** Rymden ovanför klotets högsta punkt, som andel av bildens höjd. Där syns den ljusa kanten. */
const SKY_SHARE = 0.16

/** Hur långt ner klotets kant har sjunkit vid bildens sidor: som mest så här stor andel av höjden och bredden. */
const DROP_OF_HEIGHT = 0.7
const DROP_OF_WIDTH = 0.17

/** Den ljusa kanten når som mest så här många pixlar ut från klotet. */
const GLOW_PIXELS = 22

/** Kameran står över södra halvklotet, så att det är norra halvklotet som syns vid horisonten. */
const VIEW_LATITUDE = -24

/** Från början står Stockholm, där resan i första vyn börjar, mitt i bilden. */
const START_LONGITUDE = STOPS[0][0]

/** Marken mitt i bilden rör sig så här många pixlar i sekunden, hur stort klotet än är ritat. */
const DRIFT_PIXELS_PER_SECOND = 12

/** Så här ofta ritas en ny bild. Rörelsen är långsam, så det räcker med hälften av skärmens takt. */
const FRAME_MILLISECONDS = 1000 / 30

function draw(
  context: CanvasRenderingContext2D,
  projection: GeoProjection,
  path: GeoPath,
  width: number,
  height: number,
  longitude: number,
  palette: GlobePalette,
) {
  // Klotet är så stort att kanten går från bildens ena sida till den andra som en båge.
  const drop = Math.min(height * DROP_OF_HEIGHT, width * DROP_OF_WIDTH)
  const radius = ((width / 2) ** 2 + drop ** 2) / (2 * drop)
  const x = width / 2
  const y = height * SKY_SHARE + radius

  projection.translate([x, y]).scale(radius).rotate([-longitude, -VIEW_LATITUDE])
  context.clearRect(0, 0, width, height)
  drawEarth(context, path, { x, y, radius, glow: Math.min(radius * 0.07, GLOW_PIXELS), unit: 2 }, palette)

  return radius
}

/**
 * Jordens horisont, sedd från rymden: överkanten av ett stort jordklot som sakta snurrar, i
 * ljuslägets färger. Ritas på en canvas med samma kod som den ritade globen (earth.ts). Klotet
 * snurrar bara medan det syns, och står still för den som har bett om mindre rörelse.
 */
export default function Horizon() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const projection = geoOrthographic().clipAngle(90).precision(0.6)
    const path = geoPath(projection, context)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let palette = readGlobePalette()
    let width = 0
    let height = 0
    let visible = false
    let longitude = START_LONGITUDE
    let request = 0
    let drawnAt = 0

    const paint = () => (width > 0 && height > 0 ? draw(context, projection, path, width, height, longitude, palette) : 0)

    // Jorden snurrar österut, så marken glider åt höger i bilden.
    const animate = (time: number) => {
      request = requestAnimationFrame(animate)
      const elapsed = time - drawnAt
      if (elapsed < FRAME_MILLISECONDS) return
      const radius = paint()
      // Efter ett uppehåll räknas bara en bild, så att klotet inte hoppar fram.
      const seconds = Math.min(elapsed, FRAME_MILLISECONDS * 2) / 1000
      const pixelsPerDegree = (radius * Math.PI) / 180
      if (pixelsPerDegree > 0) longitude -= (DRIFT_PIXELS_PER_SECOND / pixelsPerDegree) * seconds
      drawnAt = time
    }

    const restart = () => {
      cancelAnimationFrame(request)
      if (visible && !reducedMotion.matches) request = requestAnimationFrame(animate)
      else paint()
    }

    // När temat byts ritas klotet om i de nya färgerna, också när det står still.
    const stopWatchingPalette = watchGlobePalette((next) => {
      palette = next
      if (!visible || reducedMotion.matches) paint()
    })

    const resizeObserver = new ResizeObserver(([entry]) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = entry.contentRect.width
      height = entry.contentRect.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      projection.clipExtent([
        [-GLOW_PIXELS, -GLOW_PIXELS],
        [width + GLOW_PIXELS, height + GLOW_PIXELS],
      ])
      restart()
    })
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      restart()
    })

    resizeObserver.observe(canvas)
    visibilityObserver.observe(canvas)
    reducedMotion.addEventListener('change', restart)

    return () => {
      cancelAnimationFrame(request)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      reducedMotion.removeEventListener('change', restart)
      stopWatchingPalette()
    }
  }, [])

  return <canvas ref={canvasRef} className="horizon" aria-hidden="true" />
}
