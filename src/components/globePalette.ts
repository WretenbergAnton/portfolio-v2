import { subscribeTheme } from '../theme'

/**
 * Jordglobens utseende. Det hör till sidans läge, ljust eller mörkt, och står i index.css som variablerna
 * --globe-*. Här läses det in till kod, och när läget byts tonas färgerna mjukt över till de nya.
 */

export type Rgb = [red: number, green: number, blue: number]

/** Ljuset på Mapbox-globen: dag i sidans ljusa läge och natt i det mörka. */
export type GlobeLight = 'day' | 'night'

type GlobeColors = {
  /** Linjen som ritas längs resan. */
  route: Rgb
  /** Fyllningen i resmålens ringar, och kanten runt ortnamnen. */
  stop: Rgb
  /** Ortnamnen. */
  label: Rgb
  /** Land, hav och den ljusa kanten på den ritade globen. Mapbox-globen har sina egna. */
  land: Rgb
  water: Rgb
  air: Rgb
}

export type GlobePalette = GlobeColors & { light: GlobeLight }

const COLOR_VARIABLES: Record<keyof GlobeColors, string> = {
  route: '--globe-route',
  stop: '--globe-stop',
  label: '--globe-label',
  land: '--globe-land',
  water: '--globe-water',
  air: '--globe-air',
}
const COLORS = Object.keys(COLOR_VARIABLES) as (keyof GlobeColors)[]

const FADE_MILLISECONDS = 500

let parser: CanvasRenderingContext2D | null = null

/**
 * Tolkar en heltäckande färg från CSS. Webbläsaren får räkna ut den, eftersom bygget skriver om
 * färger till sin kortaste form (#ffffff blir #fff) och en canvas alltid svarar med #rrggbb.
 */
export function parseColor(value: string): Rgb {
  parser ??= document.createElement('canvas').getContext('2d')
  if (!parser) return [0, 0, 0]
  // En färg som inte går att tolka ändrar ingenting, så den förra nollställs först.
  parser.fillStyle = '#000000'
  parser.fillStyle = value.trim()
  const hex = parser.fillStyle.slice(1)
  return [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Rgb
}

export function readGlobePalette(): GlobePalette {
  const styles = getComputedStyle(document.documentElement)
  const palette = { light: styles.getPropertyValue('--globe-light').trim() } as GlobePalette
  for (const key of COLORS) palette[key] = parseColor(styles.getPropertyValue(COLOR_VARIABLES[key]))
  return palette
}

/** Blandar två färger: 0 ger den första, 1 den andra. */
export const mix = (from: Rgb, to: Rgb, share: number) =>
  from.map((channel, index) => Math.round(channel + (to[index] - channel) * share)) as Rgb

/** Färgen i skugga. Används för havets mörka sida på den ritade globen. */
export const shaded = (rgb: Rgb) => mix(rgb, [0, 0, 0], 0.36)

/** Färgen som text, i den form som både canvas och Mapbox förstår. */
export const color = ([red, green, blue]: Rgb, alpha = 1) => `rgba(${red}, ${green}, ${blue}, ${alpha})`

const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2

/**
 * Anropar onChange med varje steg av övertoningen när sidans läge byts. Färgerna tonas; ljuset går
 * inte att blanda och byts direkt, och Mapbox tonar själv mellan sina ljus. Det som gäller från
 * början ger readGlobePalette. Returnerar en funktion som slutar bevaka.
 */
export function watchGlobePalette(onChange: (palette: GlobePalette) => void) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let shown = readGlobePalette()
  let request = 0

  const unsubscribe = subscribeTheme(() => {
    cancelAnimationFrame(request)
    const from = shown
    const to = readGlobePalette()

    if (reducedMotion.matches) {
      shown = to
      onChange(shown)
      return
    }

    const started = performance.now()
    const step = (now: number) => {
      const elapsed = Math.min(Math.max((now - started) / FADE_MILLISECONDS, 0), 1)
      const share = easeInOut(elapsed)
      shown = { ...to }
      for (const key of COLORS) shown[key] = mix(from[key], to[key], share)
      onChange(shown)
      if (elapsed < 1) request = requestAnimationFrame(step)
    }
    request = requestAnimationFrame(step)
  })

  return () => {
    cancelAnimationFrame(request)
    unsubscribe()
  }
}
