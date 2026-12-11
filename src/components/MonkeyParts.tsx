/**
 * Delarna som apans två teckningar har gemensamt (MonkeyFront.tsx och MonkeySide.tsx): armar, ben
 * och svans, fötter, händer och ögon. Allt är ritat runt sin egen mittpunkt, och monkeyRig.ts
 * flyttar det dit det ska.
 */

/**
 * En arm, ett ben eller svansen: en linje som ritas om för varje bild. Den finns tre gånger, så
 * att den får en mörk kant, päls och en ljusare strimma längs mitten. En arm eller ett ben på
 * kroppens bortre sida är lite mörkare.
 */
export function Hose({ part, kind, far = false }: { part: string; kind: 'arm' | 'leg' | 'tail'; far?: boolean }) {
  const shade = far ? ' mk-hose--far' : ''
  return (
    <>
      <path data-part={part} className={`mk-hose mk-hose--edge mk-hose--${kind}`} />
      <path data-part={part} className={`mk-hose mk-hose--fur mk-hose--${kind}${shade}`} />
      <path data-part={part} className={`mk-hose mk-hose--light mk-hose--${kind}${shade}`} />
    </>
  )
}

export function Foot({ part, far = false }: { part: string; far?: boolean }) {
  return (
    <g data-part={part} className={far ? 'mk-far' : undefined}>
      <ellipse className="mk-edge mk-cream" cx="9" cy="0" rx="13.5" ry="7.8" />
      <path className="mk-cream-shade" d="M-2,4.5q10,5 21,-1q-9,7.5 -21,1Z" />
      <path className="mk-line mk-line--thin" d="M15.5,-5.3q2.200,2.400 0.600,5.300M11,-6.700q2.300,3 0.700,6.200M19.300,-2.800q1.500,1.500 0.700,3.200" />
    </g>
  )
}

/** Fingrarna på den öppna handen, som linjer från handflatan. */
const FINGERS = 'M-5.500,-4l-4.500,-11M-1.800,-5l-1.500,-13M2.200,-5l2,-12.500M5.500,-3.500l5.500,-9.500M-6,2l-8.500,-3'

/** Den öppna handen. */
export function Palm() {
  return (
    <g data-part="palm">
      <path className="mk-finger mk-finger--edge" d={FINGERS} />
      <circle className="mk-edge mk-cream" r="8.3" />
      <path className="mk-finger" d={FINGERS} />
      <path className="mk-cream-shade" d="M-5,3.500q5,4 10,0q-5,6.500 -10,0Z" />
    </g>
  )
}

/** Den knutna handen. */
export function Fist({ far = false }: { far?: boolean }) {
  return (
    <g data-part="fist" className={far ? 'mk-far' : undefined}>
      <ellipse className="mk-edge mk-cream" cx="-9.5" cy="2.5" rx="4.2" ry="5.8" transform="rotate(-18 -9.5 2.5)" />
      <rect className="mk-edge mk-cream" x="-10" y="-10.5" width="20" height="18.5" rx="8" />
      <path className="mk-line mk-line--thin" d="M-4.700,-9.500v8M0,-10.200v8.700M4.700,-9.500v8" />
    </g>
  )
}

/** Ett öga, där det sitter i huvudet. Pupillen flyttas efter blicken, och hela ögat trycks ihop när det blinkar. */
export function Eye({ x, y }: { x: number; y: number }) {
  return (
    <g data-part="eye" data-x={x} data-y={y} transform={`translate(${x},${y})`}>
      <ellipse className="mk-eye" rx="8" ry="9.6" />
      <g data-part="pupil">
        <circle className="mk-pupil" r="5.6" />
        <circle className="mk-glint" cx="-1.8" cy="-2.2" r="2" />
        <circle className="mk-glint" cx="2" cy="1.9" r="0.9" opacity="0.8" />
      </g>
    </g>
  )
}
