/**
 * Det som apans nummer i extranumret (Encore.tsx) har gemensamt: vad en hållning är, måtten på
 * scenen, snöret och ringen, och uträkningarna som numren bygger på. Själva numren ligger i
 * monkeySwing.ts och monkeyFlip.ts. Teckningen ligger i Monkey.tsx, och monkeyRig.ts flyttar
 * dess delar till hållningen som räknas ut.
 *
 * Båda numren slutar på samma sätt. När apan har fått tag i ringen sviktar listen lite under dess
 * tyngd, och hela sidan med den. Strax därefter åker sidan ner, med apan och allt, tills listen
 * under jorden slår i fönstrets nederkant med en liten duns. Hur långt sidan ska flyttas räknas ut
 * här, och Encore.tsx flyttar den.
 *
 * Måtten är scenens egna: den är 320 bred, och listen som snöret hänger i ligger vid y = 0.
 * Vinklar anges i radianer, med y nedåt, så en positiv vinkel vrider medurs. Armars och bens
 * riktningar anges i grader räknat från kroppen: 0 pekar åt kroppens ena sida (framåt, när apan
 * ses från sidan), 90 mot fötterna och 270 mot huvudet.
 */

export type Point = [number, number]

/** En arm eller ett ben: där det sitter fast, leden på mitten och handen eller foten. */
export type Limb = { root: Point; joint: Point; end: Point }

/** En liten prick eller stjärna: var den är, hur stor den är och hur mycket den syns (0–1). */
export type Speck = { at: Point; size: number; opacity: number }

export type Pose = {
  /** Apan syns först när den har hoppat. Innan dess hänger bara snöret där. */
  visible: boolean
  /** Vilken teckning av apan som visas: den framifrån eller den från sidan. */
  view: 'front' | 'side'
  /** Hur långt listen, och hela sidan med den, har sjunkit under apans tyngd. */
  pull: number
  /**
   * Hur långt sidan har åkt ner mot läget där listen ligger vid fönstrets nederkant: 0 är där den
   * började och 1 framme. Lite mindre igen när den studsar.
   */
  drop: number
  /** Hur långt sidan är förskjuten i höjdled just nu av dunsen. */
  shake: number
  /** Sant när sidan har åkt ner och allt har lagt sig efter dunsen. */
  over: boolean
  /** Snörets fäste i listen, snörets nedre ände och ringens mitt. */
  attach: Point
  cordEnd: Point
  ring: Point
  cordAngle: number
  /** Bröstets mitt, kroppens lutning och hur mycket kroppen är utsträckt på längden. */
  chest: Point
  lean: number
  stretch: number
  head: Point
  headTilt: number
  /**
   * Armen med knuten hand och armen med öppen hand. Framifrån griper den knutna ringen och den
   * öppna vinkar. Från sidan är den knutna armen den bortre.
   */
  gripArm: Limb
  freeArm: Limb
  /** Benen. Från sidan kommer det bortre först. */
  legs: [Limb, Limb]
  /** Svansens mittlinje, från roten till spetsen. */
  tail: Point[]
  /** Om svansen är trädd genom ringen. Då ritas ringens trä framför svansen där den går bakom. */
  threaded: boolean
  /** Vart ögonen tittar, hur stängda de är (0–1), hur öppen munnen är (0–1) och hur höjda ögonbrynen är (0–1). */
  look: Point
  blink: number
  mouth: number
  brow: number
  /** Dammet som slår upp från listen i dunsen. */
  dust: Speck[]
  /** Fartstrecken runt kroppen i volten: var kroppens mitt är och hur den är vriden. */
  whoosh: { at: Point; angle: number; opacity: number }
  /** Stjärnorna som snurrar runt huvudet efter volten. */
  stars: Speck[]
}

export const SCENE = { width: 320, height: 376 }

/** Snörets längd från listen till ringens överkant, och ringens radie. */
export const CORD = 42
export const RING = 18
/** Radien till mitten av ringens trä: där handen och svansen ligger an. */
export const RIM = RING - 3

/** Snörets fäste sitter mitt på listen. */
export const ATTACH_X = SCENE.width / 2

/** Så många dammkorn slår upp från listen, och så många stjärnor snurrar runt huvudet. */
export const DUST_COUNT = 18
export const STAR_COUNT = 3

/** Längden på var och en av en arms och ett bens två delar. */
export const ARM = 42
export const LEG = 27

/** Pendelns takt när apan har fått tag, och den lugna gungningen som tar över när den har klingat av. */
export const SWING = (Math.PI * 2) / 1.3
export const SWAY = (Math.PI * 2) / 3.6

export function radians(degrees: number) {
  return (degrees * Math.PI) / 180
}

export const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]]
export const subtract = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]]
export const scale = (a: Point, by: number): Point => [a[0] * by, a[1] * by]
export const length = (a: Point) => Math.hypot(a[0], a[1])
export const turn = ([x, y]: Point, angle: number): Point => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
]
/** Riktningen för en vinkel: 0 pekar åt höger och en kvarts varv rakt ner. */
export const heading = (angle: number): Point => [Math.cos(angle), Math.sin(angle)]
/** Riktningen för något som hänger: 0 pekar rakt ner och en positiv vinkel åt höger. */
export const hanging = (angle: number): Point => [Math.sin(angle), Math.cos(angle)]
export const mix = (from: number, to: number, share: number) => from + (to - from) * share
export const mixPoints = (from: Point, to: Point, share: number): Point => [mix(from[0], to[0], share), mix(from[1], to[1], share)]
export const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)

/** Går mjukt från 0 till 1 medan värdet går från start till slut. */
export function ease(start: number, end: number, value: number) {
  const share = clamp((value - start) / (end - start), 0, 1)
  return share * share * (3 - 2 * share)
}

/** Klingar av från 1 mot 0. Före tiden 0 är den 1. */
export const fade = (time: number, rate: number) => Math.exp(-rate * Math.max(time, 0))

/** En blinkning som börjar vid en viss tid: 0 är öppet öga och 1 stängt. */
export function blinkAt(time: number, start: number, duration = 0.16) {
  return time > start && time < start + duration ? Math.sin(((time - start) / duration) * Math.PI) : 0
}

/** Blinkningarna när apan har kommit till ro: en då och då, och var tredje gång två i rad. */
export function idleBlink(time: number) {
  if (time < 0) return 0
  const round = Math.floor(time / 3.7)
  const since = time % 3.7
  return Math.max(blinkAt(since, 0), round % 3 === 1 ? blinkAt(since, 0.3, 0.14) : 0)
}

/**
 * Listen sviktar under apans tyngd, som en dämpad fjäder: den sjunker förbi sitt viloläge, gungar
 * ett par gånger och stannar där. Faller apan redan när den får tag börjar svikten med den farten.
 */
export function sag(held: number, rest: number, speed = 0, period = 0.5, damping = 0.3) {
  if (held <= 0) return 0
  const natural = (Math.PI * 2) / period
  const decay = damping * natural
  const ringing = natural * Math.sqrt(1 - damping ** 2)
  const left = Math.exp(-decay * held)
  const settling = 1 - left * (Math.cos(ringing * held) + (decay / ringing) * Math.sin(ringing * held))
  return rest * settling + (speed / ringing) * left * Math.sin(ringing * held)
}

/** Så länge efter att apan har fått tag ger sidan med sig och börjar åka ner, i sekunder. */
const RELEASE = 1
/** Så lång tid tar det för sidan att åka ner tills listen slår i fönstrets nederkant. */
const DESCENT = 0.8
/** Studsarna när listen har slagit i: höjd som andel av sträckan, och tid. */
const BOUNCES: [number, number][] = [[0.03, 0.2], [0.01, 0.12]]
/** Hur hårt dunsen och studsarna efter den slår, och hur långt den hårdaste flyttar sidan. */
const BLOWS = [1, 0.4, 0.15]
const FORCE = 2.2
/** Så länge efter dunsen har allt lagt sig: studsarna, skakningen och dammet. */
const QUIET = 0.9

/**
 * Sidan efter att apan har fått tag i ringen. Den hänger kvar en stund, ger med sig och åker ner
 * allt fortare, tills listen slår i fönstrets nederkant med en liten duns och studsar ett par
 * gånger. Varje slag får sidan att skaka till och apan att rycka. Apan tittar ner medan det bär
 * iväg.
 */
export function descentAt(held: number) {
  const falling = held - RELEASE
  let drop = 0
  let shake = 0
  let jolt = 0

  if (falling > 0 && falling < DESCENT) drop = (falling / DESCENT) ** 2
  else if (falling >= DESCENT) {
    drop = 1
    let since = falling - DESCENT
    for (const [height, duration] of BOUNCES) {
      if (since < duration) {
        const share = since / duration
        drop = 1 - height * 4 * share * (1 - share)
        break
      }
      since -= duration
    }
  }

  // Ett slag för dunsen och ett för varje studs som landar.
  let blowAt = DESCENT
  for (let blow = 0; blow <= BOUNCES.length; blow++) {
    const since = falling - blowAt
    if (since < 0) break
    shake += FORCE * BLOWS[blow] * fade(since, 11) * Math.cos(Math.PI * 24 * since)
    jolt += 0.4 * BLOWS[blow] * fade(since, 7) * Math.sin(Math.PI * 10 * since)
    blowAt += BOUNCES[blow]?.[1] ?? 0
  }

  const sinceThud = held < 0 ? -1 : falling - DESCENT
  return {
    drop,
    shake,
    jolt,
    sinceThud,
    over: sinceThud >= QUIET,
    riding: ease(-0.05, 0.2, falling) * (1 - ease(DESCENT + 0.25, DESCENT + 0.7, falling)),
    dust: dustAt(sinceThud),
  }
}

/** Snöret med sin ring, när snöret pendlar. Listen ligger still i scenen: det är hela sidan som sviktar. */
export function cordAt(angle: number) {
  const attach: Point = [ATTACH_X, 0]
  return {
    attach,
    cordEnd: add(attach, scale(hanging(angle), CORD + 3)),
    ring: add(attach, scale(hanging(angle), CORD + RING)),
  }
}

/** Kroppens läge: det som armar, ben, svans och huvud räknas från. */
export type Frame = { chest: Point; lean: number; stretch: number }

/** En punkt på kroppen, räknad från bröstets mitt. */
export const onBody = (frame: Frame, point: Point) => add(frame.chest, turn([point[0], point[1] * frame.stretch], frame.lean))

/** Riktningarna för en arms eller ett bens två delar, i grader räknat från kroppen. */
export type Angles = [number, number]

export const mixAngles = (from: Angles, to: Angles, share: number): Angles => [mix(from[0], to[0], share), mix(from[1], to[1], share)]

/** En arm eller ett ben ställt efter sina två delars riktningar. */
export function limb(frame: Frame, root: Point, [first, second]: Angles, bone: number): Limb {
  const joint = add(root, scale(heading(radians(first) + frame.lean), bone))
  return { root, joint, end: add(joint, scale(heading(radians(second) + frame.lean), bone)) }
}

/** Leden mitt på en arm som håller i något, räknad från axeln och handen. */
export function bend(root: Point, end: Point, bone: number, side: 1 | -1): Limb {
  const between = subtract(end, root)
  const distance = clamp(length(between), 0.001, bone * 2 - 0.001)
  const along = scale(between, 1 / Math.max(length(between), 0.001))
  const out = Math.sqrt(Math.max(bone * bone - (distance / 2) ** 2, 0))
  const middle = add(root, scale(along, distance / 2))
  return { root, joint: add(middle, scale([-along[1], along[0]], out * side)), end }
}

/**
 * En svans som hänger fritt: en linje i lika långa steg från roten, där riktningen för varje steg
 * ges i grader räknat från kroppen, efter hur långt ut på svansen steget ligger (0–1).
 */
export function looseTail(frame: Frame, root: Point, total: number, steps: number, direction: (along: number) => number) {
  const tail: Point[] = [onBody(frame, root)]
  for (let step = 1; step <= steps; step++) {
    const towards = heading(radians(direction(step / steps)) + frame.lean)
    tail.push(add(tail[step - 1], scale(towards, total / steps)))
  }
  return tail
}

/** Dammkornens tyngd: så fort bromsas de på väg upp och faller tillbaka. */
const DUST_WEIGHT = 280

/** Var dammkornen sitter längs listen, och hur de slår upp: samma varje gång. */
const DUST = Array.from({ length: DUST_COUNT }, (_, index) => {
  const random = (salt: number) => {
    const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453
    return value - Math.floor(value)
  }
  return {
    x: ATTACH_X + (random(1) - 0.5) * 1100,
    drift: (random(2) - 0.5) * 30,
    delay: random(3) * 0.08,
    speed: 50 + random(4) * 60,
    size: 1.1 + random(5) * 1.5,
  }
})

/** Det som syns av dunsen: damm som slår upp från listen, en liten bit, och faller tillbaka. */
function dustAt(sinceThud: number) {
  return DUST.map(({ x, drift, delay, speed, size }): Speck => {
    const since = sinceThud - delay
    const life = (2 * speed) / DUST_WEIGHT
    if (sinceThud < 0 || since < 0 || since > life) return { at: [0, 0], size, opacity: 0 }
    return {
      at: [x + drift * since, -1 - speed * since + (DUST_WEIGHT / 2) * since ** 2],
      size,
      opacity: 0.75 * Math.min(since * 20, 1) * (1 - since / life),
    }
  })
}

export const NO_WHOOSH = { at: [0, 0] as Point, angle: 0, opacity: 0 }
export const NO_STARS = Array.from({ length: STAR_COUNT }, (): Speck => ({ at: [0, 0], size: 1, opacity: 0 }))
