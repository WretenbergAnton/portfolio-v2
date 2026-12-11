import { geoGraticule10 } from 'd3-geo'
import type { GeoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import landTopology from 'world-atlas/land-110m.json'
import { color, mix, shaded } from './globePalette'
import type { GlobePalette, Rgb } from './globePalette'

/**
 * Jordklotet ritat på en canvas: atmosfären, havet, gradnätet, land och skuggan som gör skivan
 * till ett klot. Delas av den ritade globen i telefonen (DrawnGlobe.tsx) och horisonten i
 * sidfoten (Horizon.tsx), som ritar sitt eget ovanpå.
 */

const topology = landTopology as unknown as Topology<{ land: GeometryCollection }>
const land = feature(topology, topology.objects.land)
const graticule = geoGraticule10()
const sphere = { type: 'Sphere' } as const

const WHITE: Rgb = [255, 255, 255]

type Disc = {
  /** Klotets mitt och radie på canvasen. */
  x: number
  y: number
  radius: number
  /** Hur långt utanför klotet som den ljusa kanten når. */
  glow: number
  /** Linjernas bredd räknas i den här enheten, så att de växer med klotet. */
  unit: number
}

/** Ritar klotet. Projektionen som path hör till ska redan stå där klotet ska vara. */
export function drawEarth(
  context: CanvasRenderingContext2D,
  path: GeoPath,
  { x, y, radius, glow, unit }: Disc,
  { land: landColor, water: waterColor, air }: GlobePalette,
) {
  const circle = (r: number) => {
    context.beginPath()
    context.arc(x, y, r, 0, Math.PI * 2)
  }

  // Atmosfären: en tunn ljus kant som tonar ut strax utanför klotet.
  const halo = context.createRadialGradient(x, y, radius * 0.98, x, y, radius + glow)
  halo.addColorStop(0, color(air, 0.9))
  halo.addColorStop(0.3, color(air, 0.3))
  halo.addColorStop(1, color(air, 0))
  context.fillStyle = halo
  circle(radius + glow)
  context.fill()

  // Havet, ljusare och med lite av atmosfärens färg där ljuset träffar uppe till vänster.
  const water = context.createRadialGradient(x - radius * 0.4, y - radius * 0.45, radius * 0.05, x, y, radius)
  water.addColorStop(0, color(mix(waterColor, air, 0.2)))
  water.addColorStop(1, color(shaded(waterColor)))
  context.fillStyle = water
  context.beginPath()
  path(sphere)
  context.fill()

  context.beginPath()
  path(graticule)
  context.strokeStyle = color(mix(air, WHITE, 0.4), 0.09)
  context.lineWidth = 0.6 * unit
  context.stroke()

  context.beginPath()
  path(land)
  context.fillStyle = color(landColor)
  context.fill()
  context.strokeStyle = color(mix(landColor, WHITE, 0.5), 0.4)
  context.lineWidth = 0.6 * unit
  context.stroke()

  // Skuggan som gör skivan till ett klot.
  const shade = context.createRadialGradient(x - radius * 0.45, y - radius * 0.5, radius * 0.15, x, y, radius)
  shade.addColorStop(0, 'rgb(255 255 255 / 0.12)')
  shade.addColorStop(0.45, 'rgb(255 255 255 / 0)')
  shade.addColorStop(1, 'rgb(2 8 14 / 0.6)')
  context.fillStyle = shade
  circle(radius)
  context.fill()
}
