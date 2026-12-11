import {
  ARM,
  ATTACH_X,
  CORD,
  LEG,
  NO_STARS,
  NO_WHOOSH,
  RIM,
  RING,
  SWAY,
  SWING,
  add,
  bend,
  blinkAt,
  clamp,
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
import type { Angles, Frame, Limb, Pose } from './monkeyPose'

/**
 * Numret med handen, där apan ses framifrån: den hoppar upp snett underifrån och griper ringen
 * med ena handen, så att listen sviktar under dess tyngd. Sedan pendlar den ut och blir hängande,
 * och tittar ner när hela sidan ger med sig och åker ner med den.
 */

/** Tiden från avstampet tills handen har fått tag i ringen, i sekunder. */
export const LEAP = 0.5

/** En tid då apan hänger still i handen: för den som har bett om mindre rörelse. */
export const AT_REST = LEAP + 7.2

/** Halva avståndet mellan axlarna, och mellan höfterna. */
const SHOULDER = 20
const HIP = 13
/** Så långt under greppet hänger axeln: armen är nästan rak. */
const REACH = 86
const TAIL_ROOT: [number, number] = [-3, 60]
const TAIL_LENGTH = 128
const TAIL_STEPS = 34

/** Så långt sjunker listen, och sidan med den, när apan hänger i snöret. */
const SAG = 9

/** Benen, efter lårets riktning och hur mycket knät är böjt. */
function legsAt(frame: Frame, [left, right]: [Angles, Angles]): [Limb, Limb] {
  return [
    limb(frame, onBody(frame, [-HIP, 58]), [left[0], left[0] + left[1]], LEG),
    limb(frame, onBody(frame, [HIP, 58]), [right[0], right[0] + right[1]], LEG),
  ]
}

/** Hållningen en viss tid, i sekunder från avstampet. Före tiden 0 syns bara snöret. */
export function swingAt(time: number): Pose {
  /** Tiden sedan greppet. */
  const held = time - LEAP
  const holds = held >= 0
  /**
   * Går från 0 till 1 strax efter greppet. Det som släpar efter kroppen, som benen och svansen,
   * tar fart med den, så att inget rycker till i ögonblicket då handen griper.
   */
  const caught = holds ? 1 - fade(held, 9) : 0
  /** Går från 0 till 1 medan kroppen kommer till ro i sin hängande hållning. */
  const settled = holds ? 1 - fade(held, 3) : 0
  /** Den lugna gungningen kommer in när pendlingen efter greppet har lagt sig. */
  const calm = ease(1.4, 3.2, held)
  const sway = Math.sin(SWAY * held)

  /** Kroppens lutning när den hänger i en arm, och i ögonblicket då handen griper ringen. */
  const atRest = radians(-12)
  const atGrab = radians(9)

  // Snöret: listen sviktar under apans tyngd, och snöret pendlar med apan. Sedan åker sidan ner.
  const pull = sag(held, SAG)
  const descent = descentAt(held)
  const cordAngle = holds
    ? radians(7 * caught * fade(held, 0.9) * Math.sin(SWING * held - 0.35) + 0.9 * calm * Math.sin(SWAY * held - 0.3))
    : 0
  const cord = cordAt(cordAngle)
  const grip = add(cord.ring, scale(hanging(cordAngle), RIM + 1))

  // Kroppen. I hoppet följer den en kastbana upp mot ringen, sedan hänger den i handen och pendlar.
  let frame: Frame
  if (holds) {
    const swing = radians(21 * fade(held, 0.9) * Math.sin(SWING * held) + 2.2 * calm * sway)
    const shoulder = add(grip, scale(hanging(swing), REACH + 4 * (1 - fade(held, 12)) + 3 * descent.jolt))
    const lean =
      atRest +
      (atGrab - atRest) * fade(held, 4) -
      radians(18 * caught * fade(held, 0.9) * Math.sin(SWING * held - 0.3) + 1.6 * calm * Math.sin(SWAY * held - 0.5))
    frame = { chest: subtract(shoulder, turn([SHOULDER, 0], lean)), lean, stretch: 1 + 0.07 * fade(held, 5) + 0.05 * descent.jolt }
  } else {
    const done = clamp(time / LEAP, 0, 1)
    const landing = subtract([ATTACH_X, CORD + RING + RIM + 1 + REACH], turn([SHOULDER, 0], atGrab))
    // Farten uppåt tar slut precis vid ringen, som i ett riktigt hopp.
    frame = { chest: [landing[0] - 82 * (1 - done), landing[1] + 330 * (1 - done) ** 2], lean: mix(radians(20), atGrab, done), stretch: 1.07 }
  }

  // Armen som griper: sträcks mot ringen i hoppet och håller sedan i den.
  const gripShoulder = onBody(frame, [SHOULDER, 0])
  const toGrip = subtract(grip, gripShoulder)
  const gripHand = holds || length(toGrip) < ARM * 2 + 6 ? grip : add(gripShoulder, scale(toGrip, (ARM * 2 + 6) / length(toGrip)))

  // Den fria armen: släpar efter i hoppet, flyger upp för balansen och blir hängande. Den ställs
  // in med överarmens och underarmens riktningar, så att armbågen aldrig slår över.
  const balance = holds ? fade(held, 3.2) * Math.sin(Math.min(held * 9, Math.PI)) : 0
  let freeArm = mixAngles([112, 128], [132 + 2 * sway * calm, 72 + 3 * sway * calm], settled)
  freeArm = mixAngles(freeArm, [196, 236], balance)

  // Benen: ihop och släpande i hoppet. Sedan svänger de efter kroppen och blir hängande.
  const trail = -32 * caught * fade(held, 1) * Math.sin(SWING * held - 0.9) + 3 * calm * Math.sin(SWAY * held - 1.1)

  // Svansen: i hoppet släpar den efter, snett nedåt. Sedan svänger den ut åt andra hållet och rullar ihop sig.
  const curled = holds ? 1 - fade(held, 2.2) : 0
  const tailStart = mix(104, 30, settled) - 40 * caught * fade(held, 0.9) * Math.sin(SWING * held - 1.4)
  const tailCurve = mix(18, -25, settled)
  const tailCurl = mix(70, -300, curled)
  const ripple = (along: number) => 7 * calm * along * Math.sin(Math.PI * 2 * (0.9 * along - held / 2.8))

  // Ansiktet: i hoppet tittar apan på ringen med öppen mun. Sedan ser den på besökaren, och ner
  // dit det bär iväg medan sidan åker ner.
  const head = onBody(frame, [-3, -27])
  const toRing = subtract(cord.ring, head)
  const eager = holds ? fade(held, 5) : 1
  const look = mixPoints([0.3, 0.5], scale(toRing, 2.4 / Math.max(length(toRing), 1)), eager)

  return {
    visible: time >= 0,
    view: 'front',
    pull,
    drop: descent.drop,
    shake: descent.shake,
    over: descent.over,
    ...cord,
    cordAngle,
    ...frame,
    head,
    headTilt: frame.lean * 0.4 + radians(6 * eager),
    // Armen som håller i ringen är lite längre än den fria, så att den räcker upp.
    gripArm: bend(gripShoulder, gripHand, ARM + 4, 1),
    freeArm: limb(frame, onBody(frame, [-SHOULDER - 2, 4]), freeArm, ARM),
    legs: legsAt(frame, [
      [118 + trail, mix(-16, -44, settled)],
      [mix(98, 62, settled) + trail * 0.85, mix(20, 44, settled)],
    ]),
    tail: looseTail(frame, TAIL_ROOT, TAIL_LENGTH, TAIL_STEPS, (along) => tailStart + tailCurve * along + tailCurl * along ** 3 + ripple(along)),
    threaded: false,
    look: mixPoints(look, [0.2, 2.3], descent.riding),
    // Apan kniper ihop ögonen i dunsen.
    blink: Math.max(blinkAt(descent.sinceThud, -0.02, 0.26), idleBlink(held - 3.9)),
    mouth: Math.max(eager, holds ? 0.55 * fade(held - 0.1, 2.2) : 0, 0.6 * descent.riding),
    brow: Math.max(eager, 0.9 * descent.riding),
    dust: descent.dust,
    whoosh: NO_WHOOSH,
    stars: NO_STARS,
  }
}
