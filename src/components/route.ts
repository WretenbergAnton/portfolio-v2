import { geoDistance, geoInterpolate } from 'd3-geo'

/**
 * Resan som visas på jordgloben och hur den rör sig över tid. Delas av båda globerna: den från
 * Mapbox och den ritade som tar över när kartan inte går att visa.
 */

export type Coordinates = [longitude: number, latitude: number]

/** Exempelresa jorden runt – byt mot riktiga resmål. Sista sträckan går tillbaka till starten. */
export const PLACES: { name: string; at: Coordinates }[] = [
  { name: 'Stockholm', at: [18.07, 59.33] },
  { name: 'Bangkok', at: [100.5, 13.75] },
  { name: 'Bali', at: [115.22, -8.65] },
  { name: 'Sydney', at: [151.21, -33.87] },
  { name: 'Tokyo', at: [139.69, 35.68] },
  { name: 'Los Angeles', at: [-118.24, 34.05] },
  { name: 'New York', at: [-74.01, 40.71] },
]

/** Var resmålen ligger, i den ordning de besöks. */
export const STOPS: Coordinates[] = PLACES.map((stop) => stop.at)

/** Varje sträcka ritas som en tät rad punkter, eftersom en karta annars drar raka streck. */
const SEGMENTS = 64

/** En sträcka tar längre tid ju längre den är, och sedan vilar pricken en stund vid målet. */
const BASE_TRAVEL_SECONDS = 2
const DEGREES_PER_EXTRA_SECOND = 20
const REST_SECONDS = 1.6

/** Så länge tar det för den prickade linjen mot nästa mål att tona fram. */
const AHEAD_FADE_SECONDS = 0.6

/** Kameran följer pricken med en mjuk eftersläpning, och rör sig mindre i höjdled än pricken. */
const CAMERA_LAG_SECONDS = 1.6
const CAMERA_SAMPLES = 12
const CAMERA_LATITUDE_SHARE = 0.7

/** En färdig sträcka ligger kvar halvt synlig och tonar bort medan nästa ritas. */
const TRAIL_ALPHA = 0.5

const toRadians = Math.PI / 180

/**
 * Längs datumgränsen hoppar longituden mellan 180 och -180. Här räknas den vidare förbi 180 i
 * stället, så att linjen fortsätter åt samma håll runt jorden.
 */
function unwrap(points: Coordinates[]): Coordinates[] {
  let offset = 0
  return points.map(([longitude, latitude], index) => {
    if (index > 0) {
      const step = longitude - points[index - 1][0]
      if (step > 180) offset -= 360
      else if (step < -180) offset += 360
    }
    return [longitude + offset, latitude]
  })
}

/**
 * En karta mäter en linjes längd i Mercatorprojektionen, som sträcker ut allt som ligger långt
 * från ekvatorn. Här räknas längden fram till varje punkt på samma sätt, som andel av det hela.
 */
function mercatorShares(line: Coordinates[]): number[] {
  const project = ([longitude, latitude]: Coordinates) => [
    longitude * toRadians,
    Math.log(Math.tan(Math.PI / 4 + (latitude * toRadians) / 2)),
  ]
  const lengths = [0]
  for (let index = 1; index < line.length; index++) {
    const [x1, y1] = project(line[index - 1])
    const [x2, y2] = project(line[index])
    lengths.push(lengths[index - 1] + Math.hypot(x2 - x1, y2 - y1))
  }
  return lengths.map((length) => length / lengths[lengths.length - 1])
}

export type Leg = {
  from: Coordinates
  to: Coordinates
  fromName: string
  toName: string
  /** Punkten en viss andel (0–1) av vägen längs storcirkeln mellan start och mål. */
  along: (share: number) => Coordinates
  /** Sträckan som en tät rad punkter, för en karta. */
  line: Coordinates[]
  /** Var på kartans linje pricken är när den har rest en viss andel av den verkliga sträckan. */
  lineShareAt: (progress: number) => number
  /** När sträckan börjar i resans varv, och hur länge pricken reser. */
  startSeconds: number
  travelSeconds: number
}

export const LEGS: Leg[] = (() => {
  let startSeconds = 0
  return PLACES.map(({ name: fromName, at: from }, index) => {
    const { name: toName, at: to } = PLACES[(index + 1) % PLACES.length]
    const along = geoInterpolate(from, to) as (share: number) => Coordinates
    const line = unwrap(Array.from({ length: SEGMENTS + 1 }, (_, point) => along(point / SEGMENTS)))
    const shares = mercatorShares(line)
    const lineShareAt = (progress: number) => {
      const position = Math.min(Math.max(progress, 0), 1) * SEGMENTS
      const before = Math.min(Math.floor(position), SEGMENTS - 1)
      return shares[before] + (shares[before + 1] - shares[before]) * (position - before)
    }
    const degrees = geoDistance(from, to) / toRadians
    const travelSeconds = BASE_TRAVEL_SECONDS + degrees / DEGREES_PER_EXTRA_SECOND
    const leg = { from, to, fromName, toName, along, line, lineShareAt, startSeconds, travelSeconds }
    startSeconds += travelSeconds + REST_SECONDS
    return leg
  })
})()

const LAP_SECONDS = LEGS[LEGS.length - 1].startSeconds + LEGS[LEGS.length - 1].travelSeconds + REST_SECONDS

export const previousLeg = (leg: number) => (leg + LEGS.length - 1) % LEGS.length

export type GlobeFrame = {
  /** Punkten mitt i vyn. */
  center: Coordinates
  /** Vilken sträcka som ritas, och hur stor andel av den pricken har rest. */
  leg: number
  progress: number
  /** Synligheten hos den resta linjen, hos den förra sträckan och hos den prickade linjen. */
  lineAlpha: number
  previousAlpha: number
  aheadAlpha: number
}

/** Bilden som visas stilla när besökaren har bett om mindre rörelse. */
export const STILL: GlobeFrame = {
  center: [60, 30],
  leg: 0,
  progress: 0.62,
  lineAlpha: 1,
  previousAlpha: 0,
  aheadAlpha: 1,
}

const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2

/** Var i resans varv en tidpunkt ligger: sträckan, och sekunderna sedan den började. */
function legAt(seconds: number) {
  const lap = ((seconds % LAP_SECONDS) + LAP_SECONDS) % LAP_SECONDS
  let leg = LEGS.length - 1
  while (LEGS[leg].startSeconds > lap) leg--
  return { leg, elapsed: lap - LEGS[leg].startSeconds }
}

function travellerAt(seconds: number): Coordinates {
  const { leg, elapsed } = legAt(seconds)
  return LEGS[leg].along(easeInOut(Math.min(elapsed / LEGS[leg].travelSeconds, 1)))
}

/**
 * Kamerans mittpunkt: medelvärdet av var pricken har varit den senaste stunden. Medelvärdet tas
 * på klotets yta i tre dimensioner, så att det fungerar även över datumgränsen.
 */
function cameraAt(seconds: number): Coordinates {
  let x = 0
  let y = 0
  let z = 0
  for (let sample = 0; sample <= CAMERA_SAMPLES; sample++) {
    const [longitude, latitude] = travellerAt(seconds - (sample / CAMERA_SAMPLES) * CAMERA_LAG_SECONDS)
    const cosLatitude = Math.cos(latitude * toRadians)
    x += cosLatitude * Math.cos(longitude * toRadians)
    y += cosLatitude * Math.sin(longitude * toRadians)
    z += Math.sin(latitude * toRadians)
  }
  const latitude = Math.atan2(z, Math.hypot(x, y)) / toRadians
  return [Math.atan2(y, x) / toRadians, latitude * CAMERA_LATITUDE_SHARE]
}

export function frameAt(milliseconds: number): GlobeFrame {
  const seconds = milliseconds / 1000
  const { leg, elapsed } = legAt(seconds)
  const { travelSeconds } = LEGS[leg]

  const travelled = Math.min(elapsed / travelSeconds, 1)
  const rested = Math.max(elapsed - travelSeconds, 0) / REST_SECONDS

  return {
    center: cameraAt(seconds),
    leg,
    progress: easeInOut(travelled),
    lineAlpha: 1 - (1 - TRAIL_ALPHA) * rested,
    previousAlpha: TRAIL_ALPHA * (1 - travelled),
    aheadAlpha: Math.min(elapsed / AHEAD_FADE_SECONDS, 1),
  }
}
