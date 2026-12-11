import { Eye, Fist, Foot, Hose, Palm } from './MonkeyParts'
import { RIM } from './monkeyPose'

/**
 * Apan sedd från sidan, med nosen åt höger, som i numret med volten (monkeyFlip.ts). Armen och
 * benet på kroppens bortre sida ligger bakom kroppen och är lite mörkare. Delarna ligger i en hög
 * tills monkeyRig.ts har flyttat dem till en hållning.
 */

/** Kroppens kontur. Magen och bröstet är den ljusa delen längs framsidan, som delar kontur med kroppen. */
const BODY = 'M-10,-13C-22,-6 -27,18 -24,40C-22,56 -16,67 -6,68C8,69 20,60 22,44C25,26 22,6 16,-4C12,-13 0,-16 -10,-13Z'
const BELLY = 'M-6,68C8,69 20,60 22,44C25,26 22,6 16,-4C8,2 3,22 2,40C1,54 -2,63 -6,68Z'

/** Huvudets kontur, med nosen som skjuter fram, och det ljusa ansiktet som delar kontur med den. */
const HEAD =
  'M-2,-34C12,-34 22,-26 25,-14C27,-10 26,-6 26,-3C30,-4 41,0 43,8C45,16 40,25 30,25C22,27 14,30 6,29C-18,31 -36,18 -36,-2C-36,-20 -22,-34 -2,-34Z'
const FACE =
  'M12,-23C18,-23 22,-19 25,-14C27,-10 26,-6 26,-3C30,-4 41,0 43,8C45,16 40,25 30,25C22,27 14,30 6,29C0,26 -3,16 0,6C2,-2 -1,-10 2,-16C4,-21 8,-23 12,-23Z'

/**
 * Biten av ringens trä som svansen går in bakom när den är trädd genom ringen: den ritas en gång
 * till, framför svansen. Vinklarna räknas från ringens mitt, med 90 grader rakt ner längs snöret.
 */
function ringArc(from: number, to: number) {
  const point = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180
    return `${(RIM * Math.cos(angle)).toFixed(2)},${(RIM * Math.sin(angle)).toFixed(2)}`
  }
  return `M${point(from)}A${RIM},${RIM} 0 0 1 ${point(to)}`
}

export function MonkeySide() {
  return (
    <g data-part="side">
      <Hose part="grip-arm" kind="arm" far />
      <Fist far />
      <Hose part="left-leg" kind="leg" far />
      <Foot part="left-foot" far />

      <Hose part="tail" kind="tail" />
      <g data-part="ring-front">
        <path className="mk-ring mk-ring--edge" d={ringArc(92, 162)} />
        <path className="mk-ring" d={ringArc(92, 162)} />
      </g>

      <g data-part="body">
        <path className="mk-edge mk-fur" d={BODY} />
        <path className="mk-shade" d="M-10,-13C-22,-6 -27,18 -24,40C-22,54 -17,64 -9,67C-17,52 -19,26 -13,-9C-12,-11 -11,-12 -10,-13Z" />
        <path className="mk-cream" d={BELLY} />
        <path className="mk-cream-shade" d="M-6,68C8,69 20,60 22,44C19,55 9,63 -3,64C-4,66 -5,67 -6,68Z" />
        <path className="mk-light" d="M-6,-12C-1,-14 6,-13 11,-9C5,-10 0,-10 -6,-12Z" />
        <path className="mk-edge mk-outline" d={BODY} />
        <path className="mk-line mk-line--thin" d="M16.500,45q2.300,2.200 4.500,-0.300" />
        <path className="mk-tuft" d="M1,-5l2.200,4.600l2.300,-4.600l2,4.600l2,-4.600" />
      </g>

      <Hose part="right-leg" kind="leg" />
      <Foot part="right-foot" />

      {/* Den närmaste armen ligger framför kroppen men bakom huvudet, så att axeln göms under hakan. */}
      <Hose part="free-arm" kind="arm" />

      <g data-part="head">
        <path className="mk-edge mk-fur" d="M-12,-29Q-13,-45 -5,-36Q-3,-50 3,-36Q11,-45 7,-28Z" />
        <path className="mk-edge mk-fur" d={HEAD} />
        <path className="mk-light" d="M-30,-8C-27,-22 -14,-30 0,-30C-13,-25 -23,-18 -30,-8Z" />
        <path className="mk-shade" d="M-33,8C-29,18 -18,26 -4,28C-16,24 -27,18 -33,8Z" />
        <path className="mk-cream" d={FACE} />
        <path className="mk-cream-shade" d="M10,27C18,27.500 32,25 40,16.500C37,22 30,23.500 22,25C17,26 13,26.500 10,27Z" />
        <path className="mk-edge mk-outline" d={HEAD} />

        <circle className="mk-edge mk-fur" cx="-17" cy="1" r="14" />
        <circle className="mk-ear" cx="-16.500" cy="1.500" r="8.600" />
        <path className="mk-crease" d="M-11,-3q-5,3 -1.500,9" />

        <ellipse className="mk-blush" cx="8" cy="9.500" rx="6" ry="3.800" />
        <Eye x={13} y={-6} />
        <path data-part="lids" className="mk-line" opacity="0" d="M5,-5q8,6 16,0" />
        <path data-part="brows" className="mk-line" d="M5.500,-18.500q7,-4.500 15,-1.500" />
        <path className="mk-nose" d="M36.800,1.500C38.500,-1.300 43.800,2 44.300,6C44.500,8.500 41.500,9.300 39.500,8.300C37.300,7.200 35.800,4.200 36.800,1.500Z" />
        <path className="mk-nose-light" d="M38.300,2.300q2.300,-0.300 3.800,1.800" />
        <path data-part="smile" className="mk-line" d="M42,13.500Q33,20.500 20,16.500q-2,-0.800 -2.600,-3" />
        <g data-part="mouth" data-x="31" data-y="15" opacity="0">
          <path className="mk-mouth" d="M42,12.500Q33,16.500 20,15.500Q24,23 32,22.500Q40,22 42,12.500Z" />
          <path className="mk-tongue" d="M27,20Q31,17.800 35.500,19.800Q34,22 31,22Q28,22 27,20Z" />
        </g>
        <circle className="mk-freckle" cx="12" cy="17" r="0.800" />
        <circle className="mk-freckle" cx="15.500" cy="19.500" r="0.800" />
      </g>

      <Palm />
    </g>
  )
}
