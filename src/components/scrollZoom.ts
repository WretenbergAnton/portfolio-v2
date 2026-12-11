import { useCallback, useLayoutEffect, useRef, useState } from 'react'

/**
 * Inzoomningen i telefonen. När man scrollar stannar telefonen kvar i fönstret och växer, som om
 * kameran åker in mot jordgloben på skärmen, tills skärmen fyller hela vyn. Då är man inne i
 * telefonen: det som finns där tonar fram, och sedan bläddrar scrollningen mellan dess delar,
 * ett steg i taget (Inside.tsx). Här räknas ut var allt ska vara för en viss scrollning, och det
 * hålls i takt med varandra.
 */

/** Telefonens mått som andelar av dess bredd. Måste stämma med Phone.css. */
const PHONE_ASPECT = 19.5 / 9
const BEZEL = 0.032
const SCREEN_RADIUS = 0.134

/** Globens diameter i viloläget, som andel av skärmens bredd. */
const GLOBE_SHARE = 0.88

/** Hur mycket större än nödvändigt skärmen blir i slutet, så att ramen säkert är utanför vyn. */
const END_MARGIN = 1.03

/** Så snabbt inzoomningen hinner ikapp scrollningen. Lite eftersläpning gör rörelsen mjuk. */
const SMOOTHING_MILLISECONDS = 90

/** Från den här andelen av inzoomningen är texten om Anton helt borttonad (se Hero.css). */
const ABOUT_GONE = 0.45

/**
 * Scrollsträckans delar efter inzoomningen, i fönsterhöjder: det som finns inne i telefonen tonar
 * fram och står stilla en stund, sedan kommer stegen, och sist en stilla stund innan sidan tar
 * slut. Inzoomningen får det som blir över av sträckan, som Hero.css bestämmer (--zoom-distance).
 */
const REVEAL_HEIGHTS = 0.34
const FIRST_REST_HEIGHTS = 0.3
const STEP_HEIGHTS = 0.8
const END_HEIGHTS = 0.12

/** Antalet steg inne i telefonen: appens vyer. Steg 0 är jordgloben. */
export const STEPS = 3

/** Så stor del av ett stegs sträcka som bytet till steget tar. Resten står det stilla. */
const STEP_TURN = 0.55

/** Ortnamnen på globen tonar fram under den här delen av inzoomningen, när globen har blivit stor nog för dem. */
const NAMES_FROM = 0.5
const NAMES_UNTIL = 0.85

/** Utan rörelse byter vyn läge med en övertoning. Så länge tar den åt vardera hållet (se Hero.css). */
const SWAP_MILLISECONDS = 200

/**
 * Vyn som telefonen står i, telefonen i sitt viloläge och platsen där jordgloben står när man är
 * inne i telefonen. Allt i pixlar från vyns övre vänstra hörn.
 */
type Rest = {
  viewWidth: number
  viewHeight: number
  phoneLeft: number
  phoneTop: number
  phoneWidth: number
  globeX: number
  globeY: number
  globeDiameter: number
}

/** Hur långt scrollningen har kommit i sträckans tre delar. */
type Position = {
  /** 0 när telefonen står i sitt viloläge, 1 när skärmen fyller hela vyn. */
  progress: number
  /** 0 tills skärmen fyller vyn, sedan upp till 1 medan det som finns inne i telefonen tonar fram. */
  inside: number
  /** Vilket steg inne i telefonen som visas: 0 är jordgloben, 1 till STEPS appens vyer. Decimalerna är bytet mellan två steg. */
  step: number
}

/** Var allt ska vara i ett visst ögonblick av inzoomningen. */
export type ZoomFrame = Position & {
  /** Telefonen: förflyttningen från viloläget, och bredden. */
  phone: { x: number; y: number; width: number }
  /** Skärmen: avståndet från vyns fyra kanter (negativt när skärmen når utanför), och hörnens radie. */
  screen: { top: number; right: number; bottom: number; left: number; radius: number }
  /** Jordgloben: mittpunkt och diameter, och hur tydligt ortnamnen syns (0–1). */
  globe: { x: number; y: number; diameter: number; names: number }
}

/**
 * Förbindelsen mellan inzoomningen och jordgloben. Inzoomningen säger vart globen ska; globen
 * svarar när den har ritats där, och först då flyttas telefonen. Kartan ritas nämligen en bild
 * senare än resten av sidan, och utan det här skulle globen släpa efter telefonen.
 */
export type ZoomStage = {
  /** Det senaste som har begärts, för den glob som kommer in sent. */
  current: () => ZoomFrame | null
  /** Det senaste som har ritats, alltså det som syns. */
  shown: () => ZoomFrame | null
  moveTo: (frame: ZoomFrame) => void
  onMove: (listener: (frame: ZoomFrame) => void) => () => void
  drawn: (frame: ZoomFrame) => void
  onDrawn: (listener: (frame: ZoomFrame) => void) => () => void
}

function createZoomStage(): ZoomStage {
  let current: ZoomFrame | null = null
  let shown: ZoomFrame | null = null
  const moveListeners = new Set<(frame: ZoomFrame) => void>()
  const drawnListeners = new Set<(frame: ZoomFrame) => void>()
  const drawn = (frame: ZoomFrame) => {
    shown = frame
    drawnListeners.forEach((listener) => listener(frame))
  }

  return {
    current: () => current,
    shown: () => shown,
    moveTo(frame) {
      current = frame
      // Finns ingen glob än ska telefonen ändå följa med.
      if (moveListeners.size === 0) drawn(frame)
      else moveListeners.forEach((listener) => listener(frame))
    },
    onMove(listener) {
      moveListeners.add(listener)
      return () => moveListeners.delete(listener)
    },
    drawn,
    onDrawn(listener) {
      drawnListeners.add(listener)
      return () => drawnListeners.delete(listener)
    },
  }
}

/** Den minsta telefonbredd där skärmen, med sina rundade hörn, täcker en yta som telefonen står mitt i. */
function coveringWidth(areaWidth: number, areaHeight: number) {
  const covers = (phoneWidth: number) => {
    const radius = phoneWidth * SCREEN_RADIUS
    const overX = (phoneWidth * (1 - 2 * BEZEL) - areaWidth) / 2
    const overY = (phoneWidth * (PHONE_ASPECT - 2 * BEZEL) - areaHeight) / 2
    if (overX < 0 || overY < 0) return false
    // Ytans hörn ska ligga innanför skärmens rundade hörn.
    return overX >= radius || overY >= radius || Math.hypot(radius - overX, radius - overY) <= radius
  }

  let tooNarrow = 0
  let wideEnough = Math.max(areaWidth, areaHeight)
  while (!covers(wideEnough)) wideEnough *= 2
  for (let step = 0; step < 24; step += 1) {
    const between = (tooNarrow + wideEnough) / 2
    if (covers(between)) wideEnough = between
    else tooNarrow = between
  }
  return wideEnough
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 1)
const smoothstep = (t: number) => t * t * (3 - 2 * t)

/** Var sträckans delar börjar, i pixlar från dess början, för en sträcka av en viss längd. */
function trackParts(length: number, viewHeight: number) {
  const afterZoom = (REVEAL_HEIGHTS + FIRST_REST_HEIGHTS + STEPS * STEP_HEIGHTS + END_HEIGHTS) * viewHeight
  const zoom = Math.max(length - afterZoom, 1)
  return {
    zoom,
    reveal: REVEAL_HEIGHTS * viewHeight,
    steps: zoom + (REVEAL_HEIGHTS + FIRST_REST_HEIGHTS) * viewHeight,
    step: STEP_HEIGHTS * viewHeight,
  }
}

/** Hur långt man har kommit när man har scrollat ett visst antal pixlar in på sträckan. */
function positionAt(scrolled: number, length: number, viewHeight: number): Position {
  const parts = trackParts(length, viewHeight)
  let step = 0
  for (let index = 0; index < STEPS; index += 1) {
    step += clamp((scrolled - parts.steps - index * parts.step) / (parts.step * STEP_TURN))
  }
  return {
    progress: clamp(scrolled / parts.zoom),
    inside: clamp((scrolled - parts.zoom) / parts.reveal),
    step,
  }
}

/** Där på sträckan ett steg står stilla, mitt i sin stilla stund. */
function restingPlace(step: number, length: number, viewHeight: number) {
  const parts = trackParts(length, viewHeight)
  if (step <= 0) return parts.steps - (FIRST_REST_HEIGHTS / 2) * viewHeight
  return parts.steps + (step - 1) * parts.step + parts.step * (STEP_TURN + (1 - STEP_TURN) / 2)
}

/** Var allt ska vara för ett visst läge på sträckan. */
function zoomFrame(rest: Rest, { progress, inside, step }: Position): ZoomFrame {
  // Kameran åker in mot punkten där globen står inne i telefonen. Skärmen ska täcka vyn när
  // telefonen står mitt för den punkten, alltså nå lika långt åt båda håll som till vyns bortre kant.
  const reachX = Math.max(rest.globeX, rest.viewWidth - rest.globeX)
  const reachY = Math.max(rest.globeY, rest.viewHeight - rest.globeY)
  const endWidth = Math.max(coveringWidth(reachX * 2, reachY * 2) * END_MARGIN, rest.phoneWidth)
  const endScale = endWidth / rest.phoneWidth

  // Bredden växer med samma faktor för varje scrollad bit, så att farten in mot telefonen känns
  // jämn, och mjukas lite i början och slutet.
  const eased = progress * 0.4 + smoothstep(progress) * 0.6
  const scale = endScale ** eased
  const width = rest.phoneWidth * scale

  // Telefonens mitt rör sig mot den punkten i takt med förstoringen, som när en kamera åker rakt
  // in mot något.
  const travelled = endScale > 1 ? (scale - 1) / (endScale - 1) : eased
  const restCentreX = rest.phoneLeft + rest.phoneWidth / 2
  const restCentreY = rest.phoneTop + (rest.phoneWidth * PHONE_ASPECT) / 2
  const centreX = restCentreX + (rest.globeX - restCentreX) * travelled
  const centreY = restCentreY + (rest.globeY - restCentreY) * travelled

  const left = centreX - width / 2
  const top = centreY - (width * PHONE_ASPECT) / 2
  const screenWidth = width * (1 - 2 * BEZEL)
  const screenHeight = width * (PHONE_ASPECT - 2 * BEZEL)
  const screenLeft = left + width * BEZEL
  const screenTop = top + width * BEZEL

  // Globen står mitt på skärmen hela vägen men växer långsammare än telefonen, som något som
  // ligger en bit in bakom glaset. När ramen är borta syns därför fortfarande hela globen.
  const restDiameter = rest.phoneWidth * (1 - 2 * BEZEL) * GLOBE_SHARE
  const diameter = restDiameter * (rest.globeDiameter / restDiameter) ** eased

  return {
    progress,
    inside,
    step,
    phone: { x: left - rest.phoneLeft, y: top - rest.phoneTop, width },
    screen: {
      top: screenTop,
      right: rest.viewWidth - screenLeft - screenWidth,
      bottom: rest.viewHeight - screenTop - screenHeight,
      left: screenLeft,
      radius: width * SCREEN_RADIUS,
    },
    globe: {
      x: centreX,
      y: centreY,
      diameter,
      names: clamp((progress - NAMES_FROM) / (NAMES_UNTIL - NAMES_FROM)),
    },
  }
}

const pixels = (value: number) => `${value.toFixed(2)}px`

/**
 * Kopplar inzoomningen till scrollningen. Fem element behöver peka på sina ref:ar: hela första
 * vyn (hero), sträckan som telefonen följer med i fönstret (view), det som sitter fast i fönstret
 * (pin), platsen där telefonen står i viloläget (slot) och platsen där jordgloben står inne i
 * telefonen (globe). Resultatet skrivs som CSS-variabler på hero och pin, som Hero.css,
 * Inside.css, Phone.css, Globe.css och AppScreens.css läser. `stage` ges till jordgloben och till
 * det som finns inne i telefonen, och `goTo` scrollar till ett av stegen där inne.
 */
export function useScrollZoom() {
  const heroRef = useRef<HTMLElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const globeRef = useRef<HTMLDivElement>(null)
  const [stage] = useState(createZoomStage)

  const goTo = useCallback((step: number) => {
    const view = viewRef.current
    const pin = pinRef.current
    if (!view || !pin) return
    const viewBox = view.getBoundingClientRect()
    const viewHeight = pin.getBoundingClientRect().height
    window.scrollTo({
      top: viewBox.top + window.scrollY + restingPlace(step, viewBox.height - viewHeight, viewHeight),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }, [])

  useLayoutEffect(() => {
    const hero = heroRef.current
    const view = viewRef.current
    const pin = pinRef.current
    const slot = slotRef.current
    const globeSlot = globeRef.current
    if (!hero || !view || !pin || !slot || !globeSlot) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let rest: Rest | null = null
    // Sidans scrolläge där sträckan börjar, och hur lång den är. Lägena på den är i pixlar.
    let scrollStart = 0
    let scrollLength = 0
    let target = 0
    let shown = 0
    let request = 0
    let previousTime = 0
    let swap = 0

    const apply = ({ progress, inside, step, phone, screen, globe }: ZoomFrame) => {
      hero.style.setProperty('--zoom', progress.toFixed(4))
      hero.style.setProperty('--inside', inside.toFixed(4))
      hero.style.setProperty('--step', step.toFixed(4))
      hero.toggleAttribute('data-zoomed', progress >= ABOUT_GONE)
      hero.toggleAttribute('data-inside', inside > 0)
      hero.dataset.step = String(Math.round(step))

      pin.style.setProperty('--zoomed-x', pixels(phone.x))
      pin.style.setProperty('--zoomed-y', pixels(phone.y))
      pin.style.setProperty('--zoomed-width', pixels(phone.width))

      // Himlen klipps en aning utanför skärmens kant, in under ramen, så att ingen glipa syns.
      const under = phone.width * 0.006
      const inset = [screen.top, screen.right, screen.bottom, screen.left].map((edge) => pixels(edge - under))
      pin.style.setProperty('--sky-clip', `inset(${inset.join(' ')} round ${pixels(screen.radius + under)})`)

      // Mapbox logga och källhänvisning står i skärmens nedre hörn, eller i vyns när skärmen är större.
      const corner = Math.min(phone.width * 0.075, 26)
      pin.style.setProperty('--corner-left', pixels(Math.max(screen.left, 0) + corner))
      pin.style.setProperty('--corner-right', pixels(Math.max(screen.right, 0) + corner))
      pin.style.setProperty('--corner-bottom', pixels(Math.max(screen.bottom, 0) + corner * 0.8))
      pin.style.setProperty('--dot-size', pixels(Math.min(Math.max(globe.diameter * 0.03, 7), 13)))
    }
    const stopListening = stage.onDrawn(apply)

    // Läget på sträckan för ett visst antal scrollade pixlar. Utan rörelse finns bara hela lägen:
    // utanför telefonen eller inne i den, och ett steg i taget.
    const position = (scrolled: number): Position => {
      const exact = positionAt(scrolled, scrollLength, rest?.viewHeight ?? 1)
      if (!reducedMotion.matches) return exact
      const inside = Math.round(exact.progress)
      return { progress: inside, inside, step: Math.round(exact.step) }
    }

    const send = () => {
      if (rest) stage.moveTo(zoomFrame(rest, position(shown)))
    }

    const scrolled = () => Math.min(Math.max(window.scrollY - scrollStart, 0), Math.max(scrollLength, 0))

    const step = (time: number) => {
      const elapsed = Math.min(time - previousTime, 50)
      previousTime = time
      shown += (target - shown) * (1 - Math.exp(-elapsed / SMOOTHING_MILLISECONDS))
      if (Math.abs(target - shown) < 0.3) shown = target
      send()
      request = shown === target ? 0 : requestAnimationFrame(step)
    }

    const onScroll = () => {
      const next = scrolled()
      if (next === target) return

      // Utan rörelse byts stegen direkt, men vägen in i telefonen och ut ur den är en övertoning:
      // vyn tonar ut, byter läge och tonar in igen.
      if (reducedMotion.matches) {
        const entering = position(next).progress !== position(target).progress
        target = next
        if (!entering && !swap) {
          shown = target
          send()
          return
        }
        hero.toggleAttribute('data-swapping', true)
        clearTimeout(swap)
        swap = window.setTimeout(() => {
          swap = 0
          shown = target
          send()
          hero.toggleAttribute('data-swapping', false)
        }, SWAP_MILLISECONDS)
        return
      }

      target = next
      if (request) return
      previousTime = performance.now()
      request = requestAnimationFrame(step)
    }

    // Mäter upp vyn, telefonens viloläge och globens plats inne i telefonen. Telefonen flyttas
    // med translate och sin egen bredd, så platsen den står på (slot) ligger alltid kvar i viloläget.
    const measure = () => {
      const pinBox = pin.getBoundingClientRect()
      const slotBox = slot.getBoundingClientRect()
      const globeBox = globeSlot.getBoundingClientRect()
      const viewBox = view.getBoundingClientRect()
      rest = {
        viewWidth: pinBox.width,
        viewHeight: pinBox.height,
        phoneLeft: slotBox.left - pinBox.left,
        phoneTop: slotBox.top - pinBox.top,
        phoneWidth: slotBox.width,
        globeX: globeBox.left - pinBox.left + globeBox.width / 2,
        globeY: globeBox.top - pinBox.top + globeBox.height / 2,
        globeDiameter: globeBox.width,
      }
      scrollStart = viewBox.top + window.scrollY
      scrollLength = viewBox.height - pinBox.height
      target = scrolled()
      shown = target
      send()
    }

    const resizeObserver = new ResizeObserver(measure)
    for (const element of [hero, view, pin, slot, globeSlot]) resizeObserver.observe(element)
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(request)
      clearTimeout(swap)
      resizeObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      stopListening()
    }
  }, [stage])

  return { heroRef, viewRef, pinRef, slotRef, globeRef, stage, goTo }
}
