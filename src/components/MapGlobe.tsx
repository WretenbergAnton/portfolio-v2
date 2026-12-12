import { useEffect, useRef, useState } from 'react'
import type { ExpressionSpecification } from 'mapbox-gl'
import { color, readGlobePalette, watchGlobePalette } from './globePalette'
import type { GlobePalette } from './globePalette'
import { BASEMAP, MAP_STYLE } from './mapLook'
import { LEGS, PLACES, STILL, STOPS, frameAt, previousLeg } from './route'
import type { GlobeFrame } from './route'
import type { ZoomFrame, ZoomStage } from './scrollZoom'

/*
 * Globen har kartans gemensamma utseende (mapLook.ts) och Mapbox egen atmosfär: en tunn ljus kant
 * runt globen mot en mörkblå stjärnhimmel.
 */

/** Synligheten hos den prickade linjen mot nästa mål när den har tonat fram helt. */
const AHEAD_OPACITY = 0.55

/** Ortnamnens typsnitt: det som Mapbox Standard själv sätter sina namn i. */
const NAME_FONT = ['DIN Pro Medium', 'Arial Unicode MS Regular']

/**
 * Zoomnivån där globen ser ut att ha en viss diameter i pixlar. Bygger på hur Mapbox kamera
 * fungerar under zoom 5: brännvidden är 1,5 gånger kartans höjd, världen är 512 px i omkrets vid
 * zoom 0, och kameran står närmare globen med en faktor cos(45°). Hur stor globen ser ut beror
 * därför på kartans höjd men inte på vilken latitud vyn är centrerad på.
 */
function zoomForDiameter(diameter: number, mapHeight: number) {
  const seen = diameter / 2
  const focalLength = mapHeight * 1.5
  const radius = (seen * Math.SQRT1_2 * (seen + Math.hypot(seen, focalLength))) / focalLength
  return Math.log2((2 * Math.PI * radius) / 512)
}

/**
 * Marginalerna som flyttar globens mitt till en viss punkt på kartan. Mapbox ställer det som
 * kartan är centrerad på mitt i ytan som blir kvar innanför marginalerna.
 */
function paddingToCentre(x: number, y: number, mapWidth: number, mapHeight: number) {
  const fromCentreX = 2 * x - mapWidth
  const fromCentreY = 2 * y - mapHeight
  return {
    left: Math.max(fromCentreX, 0),
    right: Math.max(-fromCentreX, 0),
    top: Math.max(fromCentreY, 0),
    bottom: Math.max(-fromCentreY, 0),
  }
}

/** Adressen som kartans stil, rutor och typsnitt hämtas från. */
const MAPBOX = 'https://api.mapbox.com'

/**
 * Öppnar förbindelsen till Mapbox redan medan biblioteket hämtas, så att kartans stil kan hämtas
 * direkt när biblioteket har kommit. Kartan hämtar utan inloggningsuppgifter, och förbindelsen
 * måste öppnas på samma sätt för att kunna användas.
 */
function connectAhead() {
  if (document.head.querySelector(`link[rel="preconnect"][href="${MAPBOX}"]`)) return
  const link = document.createElement('link')
  link.rel = 'preconnect'
  link.href = MAPBOX
  link.crossOrigin = 'anonymous'
  document.head.append(link)
}

/** Linjer och ringar blir grövre när globen zoomas in, så att de håller sin tyngd mot den. */
const growing = (small: number, large: number): ExpressionSpecification => [
  'interpolate',
  ['linear'],
  ['zoom'],
  0,
  small,
  3.5,
  large,
]

type Props = {
  token: string
  /** Säger var på kartan globen ska stå och hur stor den ska vara. */
  stage: ZoomStage
  /** Anropas när kartan inte går att visa, så att den ritade globen kan ta över. */
  onUnavailable: () => void
}

/**
 * Jordgloben som en riktig karta från Mapbox. Biblioteket är stort och hämtas därför först när
 * komponenten visas, och kartan tonar in när den är färdigritad.
 */
export function MapGlobe({ token, stage, onUnavailable }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let disposed = false
    let dispose = () => {}

    const start = async () => {
      connectAhead()
      const [{ default: mapboxgl }] = await Promise.all([
        import('mapbox-gl'),
        import('mapbox-gl/dist/mapbox-gl.css'),
      ])
      if (disposed) return
      if (!mapboxgl.supported()) throw new Error('WebGL 2 saknas')

      // Kameran som ställer globen där inzoomningen vill ha den.
      const cameraFor = ({ globe }: ZoomFrame) => ({
        zoom: zoomForDiameter(globe.diameter, container.clientHeight),
        padding: paddingToCentre(globe.x, globe.y, container.clientWidth, container.clientHeight),
      })
      const first = stage.current()

      let palette = readGlobePalette()
      let shownLight = palette.light

      const map = new mapboxgl.Map({
        container,
        accessToken: token,
        style: MAP_STYLE,
        config: { basemap: { ...BASEMAP, lightPreset: palette.light } },
        projection: 'globe',
        center: STILL.center,
        zoom: 0,
        ...(first && cameraFor(first)),
        minZoom: -2,
        interactive: false,
        attributionControl: false,
        fadeDuration: 0,
      })
      map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right')

      const dot = document.createElement('div')
      dot.className = 'globe__dot'
      const marker = new mapboxgl.Marker({ element: document.createElement('div') })
      marker.getElement().append(dot)

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      let styleLoaded = false
      let visible = true
      let request = 0

      // Det som redan visas, så att kartan bara får veta om det som ändras.
      let shownLeg = -1
      let shownAhead = -1
      const shownOpacity = LEGS.map(() => 0)

      const setLegOpacity = (leg: number, opacity: number) => {
        if (shownOpacity[leg] === opacity) return
        shownOpacity[leg] = opacity
        map.setPaintProperty(`route-leg-${leg}`, 'line-opacity', opacity)
      }

      const show = ({ center, leg, progress, lineAlpha, previousAlpha, aheadAlpha }: GlobeFrame) => {
        map.jumpTo({ center })

        if (leg !== shownLeg) {
          shownLeg = leg
          map.setFilter('route-ahead', ['==', ['get', 'leg'], leg])
          LEGS.forEach((_, other) => {
            if (other !== leg && other !== previousLeg(leg)) setLegOpacity(other, 0)
          })
        }

        // Allt efter prickens läge på linjen klipps bort, så att bara den resta delen syns.
        map.setPaintProperty(`route-leg-${leg}`, 'line-trim-offset', [LEGS[leg].lineShareAt(progress), 1])
        setLegOpacity(leg, lineAlpha)
        setLegOpacity(previousLeg(leg), previousAlpha)

        if (aheadAlpha !== shownAhead) {
          shownAhead = aheadAlpha
          map.setPaintProperty('route-ahead', 'line-opacity', AHEAD_OPACITY * aheadAlpha)
        }

        marker.setLngLat(LEGS[leg].along(progress))
      }

      const animate = (time: number) => {
        show(frameAt(time))
        request = requestAnimationFrame(animate)
      }

      // Utanför fönstret visas en enda bild, så att kartan inte ritas om i onödan.
      const restart = () => {
        cancelAnimationFrame(request)
        if (!styleLoaded) return
        if (reducedMotion.matches) show(STILL)
        else if (visible) request = requestAnimationFrame(animate)
        else show(frameAt(performance.now()))
      }

      // Flyttar globen dit inzoomningen vill, och säger till när den har ritats där, så att
      // telefonen runt den flyttas i samma bild.
      let waiting: ZoomFrame | null = null
      let shownNames = 0
      const place = (frame: ZoomFrame) => {
        if (!styleLoaded) {
          stage.drawn(frame)
          return
        }
        waiting = frame
        if (frame.globe.names !== shownNames) {
          shownNames = frame.globe.names
          map.setPaintProperty('route-names', 'text-opacity', shownNames)
        }
        map.jumpTo(cameraFor(frame))
        map.triggerRepaint()
      }
      map.on('render', () => {
        if (!waiting) return
        const drawn = waiting
        waiting = null
        stage.drawn(drawn)
      })
      const stopFollowingZoom = stage.onMove(place)

      // Ger kartan lägets utseende: när den har laddats, och sedan för varje steg när ett läge
      // tonar över i nästa. Ljuset byts en gång, och Mapbox tonar själv från det gamla till det nya.
      const paint = (next: GlobePalette) => {
        palette = next
        if (!styleLoaded) return
        if (palette.light !== shownLight) {
          shownLight = palette.light
          map.setConfigProperty('basemap', 'lightPreset', palette.light)
        }
        const route = color(palette.route)
        map.setPaintProperty('route-ahead', 'line-color', route)
        LEGS.forEach((_, leg) => map.setPaintProperty(`route-leg-${leg}`, 'line-color', route))
        map.setPaintProperty('route-stops', 'circle-color', color(palette.stop))
        map.setPaintProperty('route-stops', 'circle-stroke-color', route)
        map.setPaintProperty('route-names', 'text-color', color(palette.label))
        map.setPaintProperty('route-names', 'text-halo-color', color(palette.stop, 0.85))
      }

      // Lagren skapas utan färger. Dem sätter paint, så att lägets färger finns på ett ställe.
      map.on('style.load', () => {
        map.addSource('route', {
          type: 'geojson',
          lineMetrics: true,
          data: {
            type: 'FeatureCollection',
            features: LEGS.map(({ line }, leg) => ({
              type: 'Feature',
              properties: { leg },
              geometry: { type: 'LineString', coordinates: line },
            })),
          },
        })
        map.addSource('route-stops', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: PLACES.map(({ name, at }) => ({
              type: 'Feature',
              properties: { name },
              geometry: { type: 'Point', coordinates: at },
            })),
          },
        })

        map.addLayer({
          id: 'route-ahead',
          type: 'line',
          source: 'route',
          slot: 'top',
          filter: ['==', ['get', 'leg'], -1],
          layout: { 'line-cap': 'round' },
          paint: {
            'line-opacity': 0,
            'line-width': growing(1.2, 2.4),
            'line-dasharray': [0.5, 3],
            'line-emissive-strength': 1,
          },
        })
        // Ett lager per sträcka, eftersom varje sträcka klipps och tonas för sig.
        LEGS.forEach((_, leg) => {
          map.addLayer({
            id: `route-leg-${leg}`,
            type: 'line',
            source: 'route',
            slot: 'top',
            filter: ['==', ['get', 'leg'], leg],
            layout: { 'line-cap': 'round' },
            paint: {
              'line-opacity': 0,
              'line-width': growing(2, 4.5),
              'line-trim-offset': [0, 1],
              'line-emissive-strength': 1,
            },
          })
        })
        map.addLayer({
          id: 'route-stops',
          type: 'circle',
          source: 'route-stops',
          slot: 'top',
          paint: {
            'circle-radius': growing(2.6, 5.5),
            'circle-stroke-width': growing(1.2, 2.4),
            'circle-emissive-strength': 1,
          },
        })
        // Ortnamnen under resmålen. De är osynliga tills globen har zoomats in en bit (se place).
        map.addLayer({
          id: 'route-names',
          type: 'symbol',
          source: 'route-stops',
          slot: 'top',
          layout: {
            'text-field': ['get', 'name'],
            'text-font': NAME_FONT,
            'text-size': growing(11, 14.5),
            'text-anchor': 'top',
            'text-offset': [0, 0.6],
            'text-allow-overlap': true,
            'text-ignore-placement': true,
          },
          paint: {
            'text-opacity': 0,
            'text-halo-width': 1.4,
            'text-emissive-strength': 1,
          },
        })
        marker.setLngLat(STOPS[0]).addTo(map)

        styleLoaded = true
        paint(palette)
        const current = stage.current()
        if (current) place(current)
        restart()
      })
      // Kartan tonar in när den första hela bilden är ritad. Mapbox egen load-händelse går inte
      // att använda, eftersom den aldrig kommer medan globen animeras.
      const revealWhenDrawn = () => {
        if (!styleLoaded || !map.areTilesLoaded()) return
        map.off('render', revealWhenDrawn)
        setReady(true)
      }
      map.on('render', revealWhenDrawn)
      // Ett fel innan stilen har laddats betyder att kartan inte kommer att visas alls.
      map.on('error', () => {
        if (!styleLoaded && !disposed) onUnavailable()
      })

      const visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        restart()
      })
      visibilityObserver.observe(container)
      reducedMotion.addEventListener('change', restart)
      const stopWatchingPalette = watchGlobePalette(paint)

      dispose = () => {
        stopWatchingPalette()
        stopFollowingZoom()
        cancelAnimationFrame(request)
        visibilityObserver.disconnect()
        reducedMotion.removeEventListener('change', restart)
        map.remove()
      }
    }

    start().catch(() => {
      if (!disposed) onUnavailable()
    })

    return () => {
      disposed = true
      dispose()
    }
  }, [token, stage, onUnavailable])

  return (
    <div className={ready ? 'globe globe--map globe--ready' : 'globe globe--map'}>
      <div ref={containerRef} className="globe__map" />
    </div>
  )
}
