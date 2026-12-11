import { useId } from 'react'
import type { CSSProperties } from 'react'
import { geoGraticule10, geoInterpolate, geoMercator, geoPath, geoTransform } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import landTopology from 'world-atlas/land-110m.json'
import { PLACES } from './route'

type Point = [x: number, y: number]

/** Kartans mått som platt karta, i sina egna enheter. Hela bilden skalas sedan till rutans bredd. */
const WIDTH = 480
const HEIGHT = 340
/** Luft mellan resan och kartans kant. */
const MARGIN = { top: 46, right: 54, bottom: 44, left: 54 }
/** Plattans rundade hörn och hur tjock den är. */
const CORNER = 30
const THICKNESS = 16

/** Kameran: plattan är vriden lite åt sidan, lutad bakåt och sedd på det här avståndet. */
const TURN = (-16 * Math.PI) / 180
const TILT = (48 * Math.PI) / 180
const DISTANCE = 1250

/** En sträcka lyfter från kartan i en båge som är så här hög i förhållande till sin längd, upp till ett tak. */
const LIFT_SHARE = 0.3
const LIFT_MOST = 62
/** Så många punkter en sträcka ritas med. */
const SAMPLES = 48
/** Ringen runt en ort, mätt på kartan. */
const STOP_RADIUS = 5.5
/** Luft runt bilden, så att skuggan och ortnamnen ryms. */
const PADDING = { top: 8, right: 12, bottom: 26, left: 12 }

/** Den del av resan som ryms på en platt karta utan att korsa datumgränsen: från Stockholm till Tokyo. */
const STOPS = PLACES.slice(0, 5)
/** Var ortnamnet står i förhållande till sin ring, valt så att det inte hamnar på linjen. */
const NAME_SIDES = ['bottom', 'left', 'left', 'bottom', 'left']

const [turnCos, turnSin] = [Math.cos(TURN), Math.sin(TURN)]
const [tiltCos, tiltSin] = [Math.cos(TILT), Math.sin(TILT)]

/**
 * Var en punkt på kartan hamnar i bilden. x och y är platsen på den platta kartan och z höjden
 * över den. Det som ligger närmare kameran blir större.
 */
function view(x: number, y: number, z = 0): Point {
  const fromCentreX = x - WIDTH / 2
  const fromCentreY = y - HEIGHT / 2
  const turnedX = fromCentreX * turnCos - fromCentreY * turnSin
  const turnedY = fromCentreX * turnSin + fromCentreY * turnCos
  const towardsCamera = turnedY * tiltSin + z * tiltCos
  const scale = DISTANCE / (DISTANCE - towardsCamera)
  return [turnedX * scale, (turnedY * tiltCos - z * tiltSin) * scale]
}

const draw = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')
const line = (points: Point[]) => `M${draw(points)}`
const shape = (points: Point[]) => `M${draw(points)}Z`

/** Plattans kant med rundade hörn på en viss höjd, sedd genom kameran. */
function outline(z: number): Point[] {
  const corners = [
    [WIDTH - CORNER, CORNER, -90],
    [WIDTH - CORNER, HEIGHT - CORNER, 0],
    [CORNER, HEIGHT - CORNER, 90],
    [CORNER, CORNER, 180],
  ]
  return corners.flatMap(([x, y, from]) =>
    Array.from({ length: 9 }, (_, step) => {
      const angle = ((from + step * 11.25) * Math.PI) / 180
      return view(x + CORNER * Math.cos(angle), y + CORNER * Math.sin(angle), z)
    }),
  )
}

/** Den minsta kant som rymmer alla punkterna. Plattans över- och undersida ger på så vis hela dess kontur. */
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const turnsLeft = (a: Point, b: Point, c: Point) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0
  const half = (from: Point[]) => {
    const edge: Point[] = []
    for (const point of from) {
      while (edge.length > 1 && turnsLeft(edge[edge.length - 2], edge[edge.length - 1], point)) edge.pop()
      edge.push(point)
    }
    return edge.slice(0, -1)
  }
  return [...half(sorted), ...half(sorted.reverse())]
}

// Mercator, som kartor på webben brukar ha, inpassad så att hela resan syns.
const mercator = geoMercator()
  .fitExtent(
    [
      [MARGIN.left, MARGIN.top],
      [WIDTH - MARGIN.right, HEIGHT - MARGIN.bottom],
    ],
    { type: 'MultiLineString', coordinates: STOPS.slice(1).map((stop, index) => [STOPS[index].at, stop.at]) },
  )
  .clipExtent([
    [0, 0],
    [WIDTH, HEIGHT],
  ])
// Den platta kartan läggs sedan ner på plattan: varje punkt går vidare genom kameran.
const ontoSlab = geoTransform({
  point(x, y) {
    const [viewX, viewY] = view(x, y)
    this.stream.point(viewX, viewY)
  },
})
const path = geoPath({ stream: (output) => mercator.stream(ontoSlab.stream(output)) }).digits(1)

const topology = landTopology as unknown as Topology<{ land: GeometryCollection }>
const landPath = path(feature(topology, topology.objects.land)) ?? ''
const gridPath = path(geoGraticule10()) ?? ''

const top = outline(0)
const bottom = outline(-THICKNESS)
const topPath = shape(top)
const sidePath = shape(hull([...top, ...bottom]))
const shadowPath = shape(outline(-THICKNESS * 2.6))

// En sträcka följer storcirkeln, den kortaste vägen över klotet, och lyfter från kartan på vägen.
const legs = STOPS.slice(1).map((stop, index) => {
  const between = geoInterpolate(STOPS[index].at, stop.at)
  const ground = Array.from({ length: SAMPLES + 1 }, (_, step) => (mercator(between(step / SAMPLES)) ?? [0, 0]) as Point)
  const length = ground.slice(1).reduce((sum, [x, y], step) => sum + Math.hypot(x - ground[step][0], y - ground[step][1]), 0)
  const lift = Math.min(LIFT_MOST, length * LIFT_SHARE)
  const raised = ground.map(([x, y], step) => view(x, y, lift * Math.sin((Math.PI * step) / SAMPLES)))
  return { arc: line(raised), shade: line(ground.map(([x, y]) => view(x, y))), raised }
})

const places = STOPS.map(({ name, at }, index) => {
  const [x, y] = mercator(at) ?? [0, 0]
  const ring = Array.from({ length: 24 }, (_, step) => {
    const angle = (step / 24) * 2 * Math.PI
    return view(x + STOP_RADIUS * Math.cos(angle), y + STOP_RADIUS * Math.sin(angle))
  })
  return { name, side: NAME_SIDES[index], at: view(x, y), ring: shape(ring) }
})

// Bilden beskärs runt allt som ritas, med luft för skuggan och ortnamnen.
const drawn = [...top, ...outline(-THICKNESS * 2.6), ...legs.flatMap((leg) => leg.raised)]
const left = Math.min(...drawn.map(([x]) => x)) - PADDING.left
const right = Math.max(...drawn.map(([x]) => x)) + PADDING.right
const upper = Math.min(...drawn.map(([, y]) => y)) - PADDING.top
const lower = Math.max(...drawn.map(([, y]) => y)) + PADDING.bottom
const frame = { x: left, y: upper, width: right - left, height: lower - upper }

/** Var i ordningen en sträcka eller ort kommer, så att resan kan ritas upp i tur och ordning (Skills.css). */
const order = (index: number) => ({ '--i': index }) as CSSProperties

/**
 * Resan från jordgloben på en karta som ligger som en platta i rummet, sedd snett uppifrån: land
 * från Natural Earth i jordglobens färger, och sträckorna som bågar som lyfter från kartan och
 * kastar skugga på den. Allt räknas ut här och ritas som en vanlig bild, så att det är skarpt i
 * alla storlekar. Orternas namn ligger ovanpå som text, lika stora hur bred kartan än är.
 */
export default function MiniMap() {
  const clip = useId()

  return (
    <figure className="minimap" style={{ aspectRatio: `${frame.width} / ${frame.height}` }}>
      <svg viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`} aria-hidden="true">
        <defs>
          <clipPath id={clip}>
            <path d={topPath} />
          </clipPath>
          <filter id={`${clip}-soft`} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>

        <path className="minimap__shadow" d={shadowPath} filter={`url(#${clip}-soft)`} />
        <path className="minimap__side" d={sidePath} />
        <path className="minimap__water" d={topPath} />
        <g clipPath={`url(#${clip})`}>
          <path className="minimap__land" d={landPath} />
          <path className="minimap__grid" d={gridPath} />
          {legs.map(({ shade }, index) => (
            <path key={shade} className="minimap__shade" d={shade} pathLength={1} style={order(index)} />
          ))}
        </g>
        <path className="minimap__rim" d={topPath} />

        {places.map(({ name, ring }, index) => (
          <path key={name} className="minimap__stop" d={ring} style={order(index)} />
        ))}
        {legs.map(({ arc }, index) => (
          <path key={arc} className="minimap__leg" d={arc} pathLength={1} style={order(index)} />
        ))}
      </svg>
      <figcaption className="visually-hidden">
        Karta över resan: {STOPS.map((stop) => stop.name).join(', ')}.
      </figcaption>
      {places.map(({ name, side, at: [x, y] }, index) => (
        <span
          key={name}
          className={`minimap__name minimap__name--${side}`}
          style={{
            ...order(index),
            left: `${((x - frame.x) / frame.width) * 100}%`,
            top: `${((y - frame.y) / frame.height) * 100}%`,
          }}
          aria-hidden="true"
        >
          {name}
        </span>
      ))}
    </figure>
  )
}
