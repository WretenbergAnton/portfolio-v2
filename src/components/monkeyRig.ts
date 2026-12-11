import { SCENE, ease } from './monkeyPose'
import type { Limb, Point, Pose } from './monkeyPose'

/**
 * Flyttar delarna i teckningen (Monkey.tsx) till en hållning (monkeyPose.ts). Delarna hittas en
 * gång, på sina data-part, och sedan sätts bara deras lägen och linjer för varje bild.
 */

const round = (value: number) => (Math.round(value * 100) / 100).toString()
const at = (point: Point) => `${round(point[0])},${round(point[1])}`
const degrees = (angle: number) => round((angle * 180) / Math.PI)
const direction = (from: Point, to: Point) => Math.atan2(to[1] - from[1], to[0] - from[0])
const QUARTER = Math.PI / 2

/** Speglar hela scenen, så att apan kommer från andra hållet. */
const MIRRORED = `translate(${SCENE.width},0) scale(-1,1)`

const line = (paths: SVGElement[], d: string) => paths.forEach((path) => path.setAttribute('d', d))
const place = (element: SVGElement, point: Point, angle = 0, then = '') =>
  element.setAttribute('transform', `translate(${at(point)}) rotate(${degrees(angle)})${then}`)

/** En mjuk båge från armens eller benets ena ände till den andra, genom leden på mitten. */
function hose({ root, joint, end }: Limb) {
  const control: Point = [joint[0] * 2 - (root[0] + end[0]) / 2, joint[1] * 2 - (root[1] + end[1]) / 2]
  return `M${at(root)}Q${at(control)} ${at(end)}`
}

/** En mjuk linje längs svansens punkter: varje punkt blir en böj på väg mot mitten av nästa steg. */
function strand(points: Point[]) {
  let d = `M${at(points[0])}`
  for (let index = 1; index < points.length - 1; index++) {
    const next = points[index + 1]
    const last = index === points.length - 2
    d += `Q${at(points[index])} ${at(last ? next : [(points[index][0] + next[0]) / 2, (points[index][1] + next[1]) / 2])}`
  }
  return d
}

/** Gör en av apans två teckningar redo att ritas om. Den från sidan har fötterna vända framåt. */
function figure(group: SVGElement, side: boolean) {
  const parts = (name: string) => [...group.querySelectorAll<SVGElement>(`[data-part="${name}"]`)]
  const part = (name: string) => parts(name)[0]

  const tail = parts('tail')
  const arms = [parts('grip-arm'), parts('free-arm')]
  const legs = [parts('left-leg'), parts('right-leg')]
  const feet = [part('left-foot'), part('right-foot')]
  const fist = part('fist')
  const palm = part('palm')
  const body = part('body')
  const head = part('head')
  const eyes = parts('eye')
  const pupils = parts('pupil')
  const lids = part('lids')
  const brows = part('brows')
  const smile = part('smile')
  const mouth = part('mouth')
  const lips = `${mouth.dataset.x},${mouth.dataset.y}`

  return (pose: Pose) => {
    line(arms[0], hose(pose.gripArm))
    line(arms[1], hose(pose.freeArm))
    place(fist, pose.gripArm.end, direction(pose.gripArm.joint, pose.gripArm.end) + QUARTER)
    // Handflatan sitter en bit utanför handleden, i underarmens riktning.
    const forearm = direction(pose.freeArm.joint, pose.freeArm.end)
    place(palm, [pose.freeArm.end[0] + Math.cos(forearm) * 5, pose.freeArm.end[1] + Math.sin(forearm) * 5], forearm + QUARTER)

    pose.legs.forEach((leg, index) => {
      line(legs[index], hose(leg))
      const shin = direction(leg.joint, leg.end)
      // Från sidan pekar tårna framåt. Framifrån vinklas fötterna inåt mot varandra, och den
      // vänstra är den högra spegelvänd.
      if (side) place(feet[index], leg.end, shin - 1.1)
      else place(feet[index], leg.end, shin + (index === 0 ? 0.5 : -0.5), index === 0 ? ' scale(1,-1)' : '')
    })

    line(tail, strand(pose.tail))
    place(body, pose.chest, pose.lean, ` scale(${round(2 - pose.stretch)},${round(pose.stretch)})`)
    place(head, pose.head, pose.headTilt)

    // Ögonen sitter i huvudet, så blicken räknas om till huvudets lutning.
    const open = Math.max(1 - pose.blink, 0.06)
    const cos = Math.cos(-pose.headTilt)
    const sin = Math.sin(-pose.headTilt)
    const look: Point = [pose.look[0] * cos - pose.look[1] * sin, pose.look[0] * sin + pose.look[1] * cos]
    eyes.forEach((eye) => eye.setAttribute('transform', `translate(${eye.dataset.x},${eye.dataset.y}) scale(1,${round(open)})`))
    pupils.forEach((pupil) => pupil.setAttribute('transform', `translate(${at(look)})`))
    lids.style.opacity = pose.blink > 0.7 ? '1' : '0'
    brows.setAttribute('transform', `translate(0,${round(-2.6 * pose.brow)})`)

    // Leendet tonar över i en öppen mun, som växer nedåt från leendets linje.
    smile.style.opacity = round(1 - ease(0.15, 0.45, pose.mouth))
    mouth.style.opacity = round(ease(0.1, 0.4, pose.mouth))
    mouth.setAttribute(
      'transform',
      `translate(${lips}) scale(${round(0.8 + 0.2 * pose.mouth)},${round(ease(0.1, 0.9, pose.mouth))}) translate(-${mouth.dataset.x},-${mouth.dataset.y})`,
    )
  }
}

/** Gör teckningen i en svg redo att ritas om, och ger tillbaka funktionen som ställer in en hållning. */
export function createRig(svg: SVGSVGElement) {
  const parts = (name: string) => [...svg.querySelectorAll<SVGElement>(`[data-part="${name}"]`)]
  const part = (name: string) => parts(name)[0]

  const stage = part('stage')
  const monkey = part('monkey')
  const dust = parts('dust')
  const whoosh = part('whoosh')
  const stars = parts('star')
  const cord = parts('cord')
  const eyelet = part('eyelet')
  const ring = part('ring')
  const ringFront = part('ring-front')
  const views = { front: part('front'), side: part('side') }
  const figures = { front: figure(views.front, false), side: figure(views.side, true) }

  /** Ställer in en hållning. */
  return (pose: Pose, mirrored: boolean) => {
    stage.setAttribute('transform', mirrored ? MIRRORED : '')
    line(cord, `M${at(pose.attach)}L${at(pose.cordEnd)}`)
    place(eyelet, pose.attach)
    place(ring, pose.ring, -pose.cordAngle)

    // Dunsen: damm som slår upp från listen.
    pose.dust.forEach((speck, index) => {
      dust[index].style.opacity = round(speck.opacity)
      if (speck.opacity > 0) place(dust[index], speck.at, 0, ` scale(${round(speck.size)})`)
    })

    // Volten: fartstreck runt kroppen, och efteråt stjärnor runt huvudet.
    whoosh.style.opacity = round(pose.visible ? pose.whoosh.opacity : 0)
    place(whoosh, pose.whoosh.at, pose.whoosh.angle)
    pose.stars.forEach((star, index) => {
      stars[index].style.opacity = round(pose.visible ? star.opacity : 0)
      place(stars[index], star.at, 0, ` scale(${round(star.size)})`)
    })

    monkey.style.visibility = pose.visible ? 'visible' : 'hidden'
    views.front.style.display = pose.view === 'front' ? '' : 'none'
    views.side.style.display = pose.view === 'side' ? '' : 'none'
    if (!pose.visible) return

    // Där svansen går in bakom ringens trä ritas träet en gång till, framför svansen.
    ringFront.style.display = pose.threaded ? '' : 'none'
    place(ringFront, pose.ring, -pose.cordAngle)
    figures[pose.view](pose)
  }
}
