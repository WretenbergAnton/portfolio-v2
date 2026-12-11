import { Eye, Fist, Foot, Hose, Palm } from './MonkeyParts'

/**
 * Apan sedd framifrån, som i numret där den griper ringen med handen (monkeySwing.ts). Delarna
 * ligger i en hög tills monkeyRig.ts har flyttat dem till en hållning.
 */

function Ear({ side }: { side: 1 | -1 }) {
  return (
    <g transform={`scale(${side},1)`}>
      <circle className="mk-edge mk-fur" cx="39" cy="1" r="15.5" />
      <circle className="mk-ear" cx="40" cy="1.5" r="9.5" />
      <path className="mk-crease" d="M45,-3q-5,3 -1.500,9" />
    </g>
  )
}

export function MonkeyFront() {
  return (
    <g data-part="front">
      <Hose part="tail" kind="tail" />
      <Hose part="left-leg" kind="leg" />
      <Foot part="left-foot" />
      <Hose part="right-leg" kind="leg" />
      <Foot part="right-foot" />

      <Hose part="grip-arm" kind="arm" />

      <g data-part="body">
        <path className="mk-edge mk-fur" d="M-23,-8C-31,8 -35,38 -29,57C-23,72 23,72 29,57C35,38 31,8 23,-8C13,-16 -13,-16 -23,-8Z" />
        <path className="mk-shade" d="M23,-8C31,8 35,38 29,57C27,62 23,66 17,68C26,50 26,20 16,-12C19,-11 21,-10 23,-8Z" />
        <path className="mk-light" d="M-24,2C-29,18 -31,36 -28,52C-27,34 -26,18 -24,2Z" />
        <ellipse className="mk-cream" cx="0" cy="33" rx="18.5" ry="24.5" />
        <path className="mk-cream-shade" d="M-15,47C-8,56 8,56 15,47C11,59 -11,59 -15,47Z" />
        <path className="mk-line mk-line--thin" d="M-2.400,45q2.400,2.400 4.800,0" />
        <path className="mk-tuft" d="M-7,-5l2.500,5l2.500,-5l2,5l2,-5l2.500,5l2.500,-5" />
      </g>

      {/* Den fria armen ligger framför kroppen men bakom huvudet, så att axeln göms under hakan. */}
      <Hose part="free-arm" kind="arm" />

      <g data-part="head">
        <Ear side={-1} />
        <Ear side={1} />
        <path className="mk-edge mk-fur" d="M-9,-29Q-9,-45 -2,-36Q1,-50 6,-36Q14,-44 10,-28Z" />
        <path className="mk-edge mk-fur" d="M0,-33C24,-33 37,-16 37,2C37,22 22,32 0,32C-22,32 -37,22 -37,2C-37,-16 -24,-33 0,-33Z" />
        <path className="mk-light" d="M-30,-8C-27,-22 -14,-30 0,-30C-13,-25 -23,-18 -30,-8Z" />
        <path className="mk-shade" d="M33,-12C38,0 37,16 27,25C33,14 35,0 33,-12Z" />
        <path
          className="mk-cream"
          d="M-4,-14C-10,-25 -29,-23 -29,-6C-29,2 -25,6 -28,13C-31,23 -18,30 0,30C18,30 31,23 28,13C25,6 29,2 29,-6C29,-23 10,-25 4,-14C2,-11 -2,-11 -4,-14Z"
        />
        <path className="mk-cream-shade" d="M-25,19C-14,28 14,28 25,19C21,27 10,30 0,30C-10,30 -21,27 -25,19Z" />
        <ellipse className="mk-blush" cx="-21" cy="12" rx="6" ry="3.8" />
        <ellipse className="mk-blush" cx="21" cy="12" rx="6" ry="3.8" />
        <Eye x={-13} y={-5} />
        <Eye x={13} y={-5} />
        <path data-part="lids" className="mk-line" opacity="0" d="M-21,-4q8,6 16,0M5,-4q8,6 16,0" />
        <path data-part="brows" className="mk-line" d="M-21,-18.500q8,-4.500 15,-0.500M21,-18.500q-8,-4.500 -15,-0.500" />
        <path className="mk-nose" d="M-4.600,5.500C-4.600,3 4.600,3 4.600,5.500C4.600,8.500 1.500,10 0,10C-1.500,10 -4.600,8.500 -4.600,5.500Z" />
        <path className="mk-nose-light" d="M-2.600,5.300q2.600,-1.500 5.200,0" />
        <path className="mk-line mk-line--thin" d="M0,10v4" />
        <path data-part="smile" className="mk-line" d="M-11,15Q0,25 11,15" />
        <g data-part="mouth" data-x="0" data-y="14.5" opacity="0">
          <path className="mk-mouth" d="M-11,14.500Q0,17.500 11,14.500Q9,28 0,28Q-9,28 -11,14.500Z" />
          <path className="mk-tongue" d="M-5.500,23.500Q0,19.500 5.500,23.500Q3.500,27.300 0,27.300Q-3.500,27.300 -5.500,23.500Z" />
        </g>
        <circle className="mk-freckle" cx="-17" cy="19" r="0.8" />
        <circle className="mk-freckle" cx="-13.5" cy="21.5" r="0.8" />
        <circle className="mk-freckle" cx="17" cy="19" r="0.8" />
        <circle className="mk-freckle" cx="13.5" cy="21.5" r="0.8" />
      </g>

      <Palm />
      <Fist />
    </g>
  )
}
