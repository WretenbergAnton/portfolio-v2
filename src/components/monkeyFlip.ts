import {
  ARM,
  ATTACH_X,
  CORD,
  LEG,
  NO_STARS,
  RIM,
  RING,
  SWAY,
  SWING,
  add,
  blinkAt,
  cordAt,
  descentAt,
  ease,
  fade,
  hanging,
  idleBlink,
  length,
  limb,
  looseTail,
  mix,
  mixAngles,
  mixPoints,
  onBody,
  radians,
  sag,
  scale,
  subtract,
  turn,
} from './monkeyPose'
import type { Angles, Frame, Point, Pose, Speck } from './monkeyPose'

/**
 * Numret med volten, där apan ses från sidan med nosen åt höger. Den hoppar upp snett
 * underifrån, kryper ihop och slår en volt framåt. På väg upp trär den svansen genom ringen:
 * spetsen går in bakom ringens trä, vänder i hålet och kommer ut på framsidan, där den rullar
 * ihop sig. Sedan faller apan tills svansen sträcks, så att listen sviktar till under den.
 * Efteråt hänger apan upp och ner i svansen, lite yr, tills hela sidan ger med sig och åker ner
 * med den.
 */

/** Tiden från avstampet tills svansen sträcks och listen sviktar till, i sekunder. */
export const FLIP_LEAP = 0.92
/** Tiden då hoppet är som högst, och tiden då svansspetsen når ringen. */
const TOP = 0.7
const THREAD = 0.62
/** Så långt under sitt hängande läge börjar apan hoppet, och tyngdkraften som ger den banan. */
const DEPTH = 330
const GRAVITY = (2 * DEPTH) / (TOP ** 2 - (FLIP_LEAP - TOP) ** 2)

/**
 * Apan faller när svansen sträcks. Farten den har då tas upp av listen, som sviktar, och av
 * svansen, som töjs: så här stor del av farten tar listen, och så långt sjunker den till sist.
 */
const SPEED = GRAVITY * (FLIP_LEAP - TOP)
const RAIL_SHARE = 0.4
const SAG = 9

/** Var kroppens delar sitter, räknat från bröstets mitt. Den närmaste armen och det närmaste benet först. */
const SHOULDERS: [Point, Point] = [[3, 3], [8, 2]]
const HIPS: [Point, Point] = [[-2, 55], [5, 54]]
const HEAD: Point = [7, -27]
const WEIGHT: Point = [0, 28]
const TAIL_ROOT: Point = [-16, 48]

const TAIL = 128
const TAIL_STEPS = 48
/** Så mycket av svansen går mellan kroppen och ringen när apan hänger, och resten ligger genom ringen. */
const TAUT = 66
const THROUGH = TAIL - TAUT

/** Kroppens lutning när apan hänger i svansen: upp och ner, med huvudet lite framåt. */
const HANGING = Math.PI * 3 - radians(28)

/**
 * Svansens väg genom ringen, i ringens egna mått: mitten är ringens mitt och y pekar längs snöret.
 * Svansen går in bakom träet snett till vänster om ringens nederkant, vänder i hålet, kommer ut
 * över träet lika långt till höger, hänger ner en bit och rullar ihop sig utåt.
 */
const CROSSING = radians(32)
const TURN = RIM * Math.sin(CROSSING)
const BAR = RIM * Math.cos(CROSSING)
const ENTRY: Point = [-TURN, BAR]
const STRAIGHT = 4
/** Rullens radie där den börjar, hur fort den minskar per radian och hur liten den blir. */
const CURL = 7.5
const TIGHTEN = 0.75
const CURL_END = 2.5
const CURL_LENGTH = (CURL ** 2 - CURL_END ** 2) / (2 * TIGHTEN)

/** Punkten en viss sträcka in på svansens väg genom ringen. */
function throughRing(along: number): Point {
  const around = Math.PI * TURN
  if (along <= around) {
    const angle = Math.PI + along / TURN
    return [TURN * Math.cos(angle), BAR + TURN * Math.sin(angle)]
  }
  const down = along - around
  if (down <= STRAIGHT) return [TURN, BAR + down]
  const rolled = down - STRAIGHT
  const radius = Math.sqrt(CURL ** 2 - 2 * TIGHTEN * Math.min(rolled, CURL_LENGTH))
  const angle = (CURL - radius) / TIGHTEN + Math.max(rolled - CURL_LENGTH, 0) / CURL_END
  return [TURN + CURL - radius * Math.cos(angle), BAR + STRAIGHT + radius * Math.sin(angle)]
}

/**
 * Svansen när spetsen har nått ringen: en båge från roten till stället där den går in bakom
 * träet, och sedan så mycket som har hunnit träs igenom. Bågen är precis så lång som resten av
 * svansen, så när kroppen är nära ringen hänger den i en stor ögla, och när svansen sträcks blir
 * den rak.
 */
function threadedTail(root: Point, onRing: (point: Point) => Point, through: number) {
  const entry = onRing(ENTRY)
  const chord = subtract(entry, root)
  const reach = Math.max(length(chord), 0.001)
  const standing = Math.max(TAIL - through, reach)
  // Öglan bågnar alltid åt samma håll: bort från kroppen, som hänger på andra sidan.
  const out: Point = [chord[1] / reach, -chord[0] / reach]
  const middle = mixPoints(root, entry, 0.5)
  const bowed = (sag: number, share: number) => {
    const control = add(middle, scale(out, sag))
    return mixPoints(mixPoints(root, control, share), mixPoints(control, entry, share), share)
  }
  const lengthOf = (sag: number) => {
    let total = 0
    let last = root
    for (let step = 1; step <= 12; step++) {
      const point = bowed(sag, step / 12)
      total += length(subtract(point, last))
      last = point
    }
    return total
  }
  // Söker bågen som är precis så lång som den ska vara.
  let low = 0
  let high = standing
  for (let round = 0; round < 16; round++) {
    const sag = (low + high) / 2
    if (lengthOf(sag) < standing) low = sag
    else high = sag
  }

  return Array.from({ length: TAIL_STEPS + 1 }, (_, step): Point => {
    const along = (step / TAIL_STEPS) * (standing + through)
    return along <= standing ? bowed(low, along / standing) : onRing(throughRing(along - standing))
  })
}

/**
 * Armarnas och benens riktningar i voltens olika lägen, den närmaste först. För armarna överarmens
 * och underarmens riktning, och för benen lårets riktning och hur mycket knät är böjt.
 */
type Limbs = { arms: [Angles, Angles]; legs: [Angles, Angles] }

const FLIP: Record<'launch' | 'tuck' | 'hang', Limbs> = {
  /** I avstampet: armarna sträckta uppåt och framåt, och benen släpande. */
  launch: { arms: [[286, 300], [302, 316]], legs: [[112, 14], [98, 10]] },
  /** Hopkrupen i luften: knäna uppdragna mot bröstet och armarna om dem. */
  tuck: { arms: [[400, 510], [410, 518]], legs: [[-56, 156], [-46, 150]] },
  /** Hängande upp och ner: armarna sträcks fram och dinglar mot marken, och benen är uppdragna. */
  hang: { arms: [[368, 300], [384, 314]], legs: [[-70, 45], [-52, 40]] },
}

/** Hållningen en viss tid, i sekunder från avstampet. Före tiden 0 syns bara snöret. */
export function flipAt(time: number): Pose {
  /** Tiden sedan svansen sträcktes. */
  const held = time - FLIP_LEAP
  const holds = held >= 0
  /** Går från 0 till 1 strax efter att svansen har tagit emot, så att inget rycker till just då. */
  const caught = holds ? 1 - fade(held, 9) : 0
  const settled = holds ? 1 - fade(held, 3) : 0
  const calm = ease(1.6, 3.4, held)

  // Snöret: listen sviktar när apan faller i svansen, och snöret pendlar med apan. Sedan åker sidan ner.
  const pull = sag(held, SAG, SPEED * RAIL_SHARE)
  const give = sag(held, 0, SPEED * (1 - RAIL_SHARE), 0.36, 0.45)
  const descent = descentAt(held)
  const cordAngle = holds
    ? radians(6 * caught * fade(held, 0.9) * Math.sin(SWING * held - 0.3) + 0.9 * calm * Math.sin(SWAY * held - 0.3))
    : 0
  const cord = cordAt(cordAngle)
  /** En punkt i ringens egna mått, där den är på scenen. */
  const onRing = (point: Point) => add(cord.ring, turn(point, -cordAngle))

  /** Hur långt volten har kommit (0–1) och hur hopkrupen apan är (0–1). */
  const turned = ease(0.05, 0.64, time)
  const tucked = ease(0.06, 0.2, time) * (1 - ease(0.42, 0.62, time))

  let frame: Frame
  let weight: Point
  if (holds) {
    // Kroppen hänger i svansen och pendlar, och lutningen släpar efter pendlingen.
    const swing = radians(22 * fade(held, 0.9) * Math.sin(SWING * held) + 2.5 * calm * Math.sin(SWAY * held))
    const lag = radians(26 * caught * fade(held, 0.9) * Math.sin(SWING * held - 0.4) + 3 * calm * Math.sin(SWAY * held - 0.5))
    const lean = HANGING - lag
    // Kroppen dras ut när svansen tar emot, och rycker till av dunsen.
    const stretch = 1 + 0.06 * Math.sin(Math.min(held * 12, Math.PI)) + 0.06 * descent.jolt
    const root = add(onRing(ENTRY), scale(hanging(swing), TAUT + give + 3 * descent.jolt))
    frame = { chest: subtract(root, turn([TAIL_ROOT[0], TAIL_ROOT[1] * stretch], lean)), lean, stretch }
    weight = onBody(frame, WEIGHT)
  } else {
    // Tyngdpunkten följer en kastbana som vänder strax intill ringen. Kroppen snurrar runt den.
    const entry: Point = [ATTACH_X - TURN, CORD + RING + BAR]
    const landing = add(add(entry, [0, TAUT]), subtract(turn(WEIGHT, HANGING), turn(TAIL_ROOT, HANGING)))
    weight = [landing[0] - 96 * (1 - time / FLIP_LEAP), landing[1] + (GRAVITY / 2) * ((time - TOP) ** 2 - (FLIP_LEAP - TOP) ** 2)]
    const lean = mix(radians(20), HANGING, turned)
    const stretch = 1.05 - 0.1 * tucked - 0.05 * ease(TOP, FLIP_LEAP, time)
    frame = { chest: subtract(weight, turn([WEIGHT[0], WEIGHT[1] * stretch], lean)), lean, stretch }
  }

  // Armar och ben: från avstampet till hopkrupen, och sedan ut i det hängande läget. När apan
  // hänger släpar de efter pendlingen.
  const unfolded = holds ? 1 : ease(0.42, 0.74, time)
  const drag = 18 * caught * fade(held, 1) * Math.sin(SWING * held - 1) + 4 * calm * Math.sin(SWAY * held - 1.1)
  const part = (pick: (limbs: Limbs) => Angles) => mixAngles(mixAngles(pick(FLIP.launch), pick(FLIP.hang), unfolded), pick(FLIP.tuck), tucked)
  const arms = [0, 1].map((side) => {
    const angles = part((limbs) => limbs.arms[side])
    return limb(frame, onBody(frame, SHOULDERS[side]), [angles[0] - drag, angles[1] - drag * 1.3], ARM)
  })
  const legs = [0, 1].map((side) => {
    const [thigh, knee] = part((limbs) => limbs.legs[side])
    return limb(frame, onBody(frame, HIPS[side]), [thigh - drag * 0.8, thigh - drag * 0.8 + knee], LEG)
  })

  // Svansen: släpar efter i volten, svänger upp mot ringen, träs igenom och sträcks till sist.
  const spin = 4 * turned * (1 - turned)
  const reaching = ease(0.46, THREAD, time)
  const through = holds ? THROUGH : THROUGH * ease(THREAD, FLIP_LEAP - 0.05, time)
  let tail = looseTail(frame, TAIL_ROOT, TAIL, TAIL_STEPS, (along) => 150 - 60 * spin * along - 120 * tucked * along ** 2 + 80 * along ** 3)
  if (reaching > 0) {
    const threaded = threadedTail(onBody(frame, TAIL_ROOT), onRing, through)
    tail = tail.map((point, index) => mixPoints(point, threaded[index], reaching))
  }

  // Ansiktet: jublar i volten med blicken på ringen. Sedan är apan lite yr, tittar ner dit det bär
  // iväg när sidan åker ner och kniper ihop ögat i dunsen.
  const head = onBody(frame, HEAD)
  const headTilt = frame.lean + radians(20 * tucked - 14 * settled)
  const toRing = subtract(cord.ring, head)
  const eager = holds ? fade(held, 5) : 1
  const dizzy = ease(0.2, 0.4, held) * (1 - ease(1.5, 2, held))
  const roll = Math.PI * 3 * held
  const ahead = mixPoints(turn([1.3, 0.5], headTilt), scale(toRing, 2.2 / Math.max(length(toRing), 1)), eager)
  const look = mixPoints(ahead, [0.2, 2.2], descent.riding * (1 - dizzy))
  const starsAt = add(head, turn([0, -16], headTilt))

  return {
    visible: time >= 0,
    view: 'side',
    pull,
    drop: descent.drop,
    shake: descent.shake,
    over: descent.over,
    ...cord,
    cordAngle,
    ...frame,
    head,
    headTilt,
    gripArm: arms[1],
    freeArm: arms[0],
    legs: [legs[1], legs[0]],
    tail,
    threaded: time >= THREAD - 0.02,
    look: mixPoints(look, [1.9 * Math.cos(roll), 1.9 * Math.sin(roll)], dizzy),
    blink: Math.max(blinkAt(descent.sinceThud, -0.02, 0.3), blinkAt(held, 2.6), idleBlink(held - 4.4)),
    mouth: Math.max(holds ? fade(held, 2.5) : 1, 0.45 * dizzy, 0.5 * descent.riding),
    brow: Math.max(holds ? fade(held, 4) : 1, 0.6 * dizzy, 0.8 * descent.riding),
    dust: descent.dust,
    // Fartstrecken syns mest mitt i volten, när snurren är som snabbast.
    whoosh: { at: weight, angle: frame.lean, opacity: holds ? 0 : 0.6 * spin },
    stars: NO_STARS.map((_, star): Speck => {
      const around = roll * 0.62 + (star * Math.PI * 2) / NO_STARS.length
      const near = 0.5 + 0.5 * Math.sin(around)
      return { at: add(starsAt, [50 * Math.cos(around), 13 * Math.sin(around)]), size: 0.75 + 0.4 * near, opacity: dizzy * (0.5 + 0.5 * near) }
    }),
  }
}
