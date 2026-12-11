import { MonkeyFront } from './MonkeyFront'
import { MonkeySide } from './MonkeySide'
import { DUST_COUNT, RIM, RING, STAR_COUNT } from './monkeyPose'

/**
 * Teckningen i extranumret (Encore.tsx): snöret med sin ring, apan och det som syns av dunsen och
 * volten. Apan finns i två teckningar, en framifrån och en från sidan, och bara den som numret
 * använder visas. Allt är ritat runt sin egen mittpunkt och ligger i en hög tills monkeyRig.ts har
 * flyttat delarna till en hållning.
 */
export function Monkey() {
  return (
    <g data-part="stage">
      {Array.from({ length: DUST_COUNT }, (_, index) => (
        <circle key={index} data-part="dust" className="mk-dust" r="1" opacity="0" />
      ))}

      <path data-part="cord" className="mk-cord mk-cord--edge" />
      <path data-part="cord" className="mk-cord" />
      <path data-part="cord" className="mk-cord mk-cord--twist" />
      <g data-part="eyelet">
        <circle className="mk-eyelet" r="4.2" />
        <circle className="mk-eyelet-hole" r="1.7" />
      </g>
      <g data-part="ring">
        <circle className="mk-ring mk-ring--edge" r={RIM} />
        <circle className="mk-ring" r={RIM} />
        <path className="mk-ring-light" d="M-12.600,-8.200A15,15 0 0 1 -2.100,-14.850" />
        <circle className="mk-knot" cy={2.5 - RING} r="3.6" />
      </g>

      <g data-part="whoosh" opacity="0">
        <path className="mk-whoosh" d="M44.400,-37.300A58,58 0 0 1 29,50.200" />
        <path className="mk-whoosh" d="M-60.600,35A70,70 0 0 1 -35,-60.600" />
        <path className="mk-whoosh mk-whoosh--thin" d="M-22.600,-77.300A80.500,80.500 0 0 1 34,-73" />
      </g>

      <g data-part="monkey" visibility="hidden">
        <MonkeyFront />
        <MonkeySide />
      </g>

      {Array.from({ length: STAR_COUNT }, (_, index) => (
        <path key={index} data-part="star" className="mk-star" opacity="0" d="M0,-7Q1.300,-1.300 7,0Q1.300,1.300 0,7Q-1.300,1.300 -7,0Q-1.300,-1.300 0,-7Z" />
      ))}
    </g>
  )
}
