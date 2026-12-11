import { useEffect, useRef } from 'react'
import { geoDistance, geoOrthographic, geoPath } from 'd3-geo'
import type { GeoPath, GeoProjection } from 'd3-geo'
import { drawEarth } from './earth'
import { color, readGlobePalette, watchGlobePalette } from './globePalette'
import type { GlobePalette } from './globePalette'
import { LEGS, PLACES, STILL, STOPS, frameAt, previousLeg } from './route'
import type { Coordinates, GlobeFrame } from './route'
import type { ZoomFrame, ZoomStage } from './scrollZoom'

/** En punkt syns bara om den ligger på den halva av klotet som är vänd mot betraktaren. */
const facesViewer = (center: Coordinates, point: Coordinates) => geoDistance(center, point) < Math.PI / 2

/** Hur långt utanför globen som den ljusa kanten når, som andel av radien. */
const GLOW_REACH = 0.07

/** Linjer och prickar är anpassade till en glob med den här diametern och växer med den, upp till det dubbla. */
const DRAWN_FOR_DIAMETER = 264

/** Ortnamnen tonar bort den sista biten mot globens kant, räknat som andel av vägen dit från mitten. */
const NAMES_FADE_AT_EDGE = 0.25

function draw(
  context: CanvasRenderingContext2D,
  projection: GeoProjection,
  path: GeoPath,
  { globe }: ZoomFrame,
  { center: view, leg, progress, lineAlpha, previousAlpha, aheadAlpha }: GlobeFrame,
  palette: GlobePalette,
  nameFamily: string,
) {
  const { route, stop: stopColor, label } = palette
  const radius = globe.diameter / 2
  const unit = Math.min(globe.diameter / DRAWN_FOR_DIAMETER, 2)
  const circle = (x: number, y: number, r: number) => {
    context.beginPath()
    context.arc(x, y, r, 0, Math.PI * 2)
  }

  projection.translate([globe.x, globe.y]).scale(radius).rotate([-view[0], -view[1]])
  context.clearRect(0, 0, context.canvas.width, context.canvas.height)

  drawEarth(context, path, { x: globe.x, y: globe.y, radius, glow: radius * GLOW_REACH, unit }, palette)

  // Resan: förra sträckan som tonar bort, den prickade linjen mot nästa mål och den resta delen.
  const { from, to, along } = LEGS[leg]
  const previous = LEGS[previousLeg(leg)]
  const position = along(progress)
  context.lineCap = 'round'

  context.beginPath()
  path({ type: 'LineString', coordinates: [previous.from, previous.to] })
  context.globalAlpha = previousAlpha
  context.strokeStyle = color(route)
  context.lineWidth = 1.8 * unit
  context.stroke()

  context.beginPath()
  path({ type: 'LineString', coordinates: [from, to] })
  context.globalAlpha = aheadAlpha
  context.strokeStyle = color(route, 0.5)
  context.lineWidth = 1.1 * unit
  context.setLineDash([0.5 * unit, 3.5 * unit])
  context.stroke()
  context.setLineDash([])

  context.beginPath()
  path({ type: 'LineString', coordinates: [from, position] })
  context.globalAlpha = lineAlpha
  context.strokeStyle = color(route)
  context.lineWidth = 1.8 * unit
  context.stroke()
  context.globalAlpha = 1

  for (const stop of STOPS) {
    const point = projection(stop)
    if (!point || !facesViewer(view, stop)) continue
    circle(point[0], point[1], 2.4 * unit)
    context.fillStyle = color(stopColor)
    context.fill()
    context.strokeStyle = color(route)
    context.lineWidth = 1.2 * unit
    context.stroke()
  }

  // Ortnamnen under resmålen. De syns först när globen har zoomats in en bit.
  if (globe.names > 0) {
    context.font = `500 ${Math.min(10.5 + globe.diameter / 300, 12.5)}px ${nameFamily}`
    context.textAlign = 'center'
    context.textBaseline = 'top'
    context.lineJoin = 'round'
    context.lineWidth = 3
    context.strokeStyle = color(stopColor, 0.85)
    context.fillStyle = color(label)
    for (const { name, at } of PLACES) {
      const point = projection(at)
      const fromEdge = 1 - geoDistance(view, at) / (Math.PI / 2)
      if (!point || fromEdge <= 0) continue
      context.globalAlpha = globe.names * Math.min(fromEdge / NAMES_FADE_AT_EDGE, 1)
      context.strokeText(name, point[0], point[1] + 2.4 * unit + 5)
      context.fillText(name, point[0], point[1] + 2.4 * unit + 5)
    }
    context.globalAlpha = 1
  }

  const dot = projection(position)
  if (dot && facesViewer(view, position)) {
    circle(dot[0], dot[1], 6.5 * unit)
    context.fillStyle = color(route, 0.3)
    context.fill()
    circle(dot[0], dot[1], 3.2 * unit)
    context.fillStyle = '#ffffff'
    context.fill()
    context.strokeStyle = color(route)
    context.lineWidth = 0.9 * unit
    context.stroke()
  }
}

/**
 * Jordgloben ritad på en canvas, utan karttjänst. Den tar över när Mapbox inte går att visa:
 * utan token, utan WebGL eller när kartan inte går att hämta.
 */
export default function DrawnGlobe({ stage }: { stage: ZoomStage }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const projection = geoOrthographic().clipAngle(90).precision(0.3)
    const path = geoPath(projection, context)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const nameFamily = getComputedStyle(canvas).fontFamily
    let palette = readGlobePalette()
    let place = stage.current()
    let sized = false
    let visible = true
    let animating = false
    let request = 0

    // Ritar globen där inzoomningen vill ha den, och säger till att den är ritad där, så att
    // telefonen runt den flyttas i samma bild.
    const paint = (frame: GlobeFrame) => {
      if (!place || !sized) return
      draw(context, projection, path, place, frame, palette, nameFamily)
      stage.drawn(place)
    }

    const animate = (time: number) => {
      paint(frameAt(time))
      request = requestAnimationFrame(animate)
    }

    // Utanför fönstret ritas en enda bild, så att globen aldrig är tom men inte heller drar ström.
    const restart = () => {
      cancelAnimationFrame(request)
      animating = !reducedMotion.matches && visible
      if (reducedMotion.matches) paint(STILL)
      else if (visible) request = requestAnimationFrame(animate)
      else paint(frameAt(performance.now()))
    }

    // Medan globen animeras ritas den nya platsen i nästa bild; annars genast.
    const stopFollowingZoom = stage.onMove((frame) => {
      place = frame
      if (!animating) restart()
    })

    // När temat byts ritas globen om i de nya färgerna, också när den står still.
    const stopWatchingPalette = watchGlobePalette((next) => {
      palette = next
      restart()
    })

    const resizeObserver = new ResizeObserver(([entry]) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(entry.contentRect.width * ratio)
      canvas.height = Math.round(entry.contentRect.height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      sized = canvas.width > 0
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
      stopFollowingZoom()
    }
  }, [stage])

  return <canvas ref={canvasRef} className="globe globe--drawn" aria-hidden="true" />
}
