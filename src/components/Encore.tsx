import { useEffect, useRef } from 'react'
import { Monkey } from './Monkey'
import { AT_REST, poseAt } from './monkeyActs'
import type { Act } from './monkeyActs'
import { SCENE } from './monkeyPose'
import type { Pose } from './monkeyPose'
import { createRig } from './monkeyRig'
import './Encore.css'

/** Tiden innan apan har hoppat: då hänger bara snöret där. */
const WAITING = -1

/** Så här länge dröjer hoppet efter att sidans botten har kommit in i fönstret, i sekunder. */
const PAUSE = 0.15

/** En bild räknas aldrig som längre än så här, så att apan inte hoppar fram efter ett uppehåll. */
const LONGEST_STEP = 0.05

/**
 * Remsan räknas som synlig först när så här mycket av den är inne i fönstret, i pixlar: mer än
 * listen och snörets fäste, som är det enda som syns när sidan har åkt ner.
 */
const IN_VIEW = 48

/** Kortare steg än så här tas inte när sidan flyttas, i pixlar. */
const SMALLEST_STEP = 0.1

/** Det som händer när ett finger sätts på skärmen eller lyfts från den. */
const TOUCHES = ['touchstart', 'touchend', 'touchcancel'] as const

/**
 * Kör extranumret: när remsans nederkant kommer in i fönstret hoppar apan. Varannan gång griper
 * den ringen med handen, och varannan gång slår den en volt och trär svansen genom ringen. Från
 * vilket håll den kommer slumpas.
 *
 * Numret flyttar hela sidan, genom att scrolla den. När apan får tag sviktar sidan lite neråt
 * under dess tyngd. Strax därefter åker den ner, med remsan och apan, tills listen under jorden
 * ligger vid fönstrets nederkant, och där studsar den till. Då är remsan ur sikte och numret
 * slut, och scrollar man ner igen börjar det om med det andra numret.
 *
 * Svikten läggs till där sidan är, så att besökarens egen scrollning får vara med. Medan sidan
 * åker ner bestämmer numret var den ligger, så att den landar rätt. Besökaren tar över genom att
 * klicka, trycka på en tangent eller scrolla uppåt, och så länge ett finger ligger på skärmen
 * flyttar numret ingenting.
 *
 * Den som har bett om mindre rörelse får apan hängande i snöret från början, helt stilla, och
 * sidan ligger kvar där den är.
 */
function useEncore() {
  const rootRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLSpanElement>(null)
  const sceneRef = useRef<SVGSVGElement>(null)
  const cueRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const rail = railRef.current
    const scene = sceneRef.current
    const cue = cueRef.current
    if (!root || !rail || !scene || !cue) return

    const draw = createRig(scene)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let act: Act = Math.random() < 0.5 ? 'swing' : 'flip'
    let mirrored = Math.random() < 0.5
    let played = false
    let time = WAITING
    let started = false
    let visible = false
    let frame = 0
    let drawnAt = 0

    /** Hur långt numret har flyttat sidan neråt i fönstret medan listen sviktar, i pixlar. */
    let moved = 0
    /**
     * Sidans färd ner: var den hade legat utan numret, och hur långt därifrån den ska åka för att
     * listen ska hamna vid fönstrets nederkant. I pixlar. Finns bara medan sidan åker ner.
     */
    let descent: { from: number; travel: number } | null = null
    /** Besökaren har tagit över, så numret flyttar inte sidan mer den här gången. */
    let released = false
    /** Ett finger ligger på skärmen: då är det fingret som flyttar sidan. */
    let touching = false

    /** Flyttar sidan dit hållningen säger. Den scrollas uppåt, så att allt i fönstret åker neråt. */
    const carry = (pose: Pose) => {
      if (pose.over) {
        descent = null
        return
      }
      if (touching) {
        // Skulle sidan redan ha varit på väg ner får den ligga kvar den här gången.
        if (pose.drop > 0) letGo()
        return
      }
      // Scenen är ritad i egna mått, så sträckorna räknas om till skärmens.
      const unit = scene.clientWidth / SCENE.width || 1
      if (pose.drop === 0 && !descent) {
        const step = pose.pull * unit - moved
        if (Math.abs(step) < SMALLEST_STEP) return
        // Webbläsaren rundar steget till hela bildpunkter, så det som blev av räknas.
        const before = window.scrollY
        window.scrollBy({ top: -step, behavior: 'instant' })
        moved += before - window.scrollY
        return
      }
      descent ??= {
        from: window.scrollY + moved,
        travel: Math.max(window.innerHeight - rail.getBoundingClientRect().bottom, 0) + moved,
      }
      // Svikten går över i färden ner, så att sidan stannar precis där listen når nederkanten.
      const lowered = pose.pull * unit * (1 - pose.drop) + descent.travel * pose.drop + pose.shake * unit
      window.scrollTo({ top: descent.from - lowered, behavior: 'instant' })
    }

    const show = () => {
      const still = reducedMotion.matches
      const pose = poseAt(still ? 'swing' : act, time)
      if (started && !still && !released) carry(pose)
      draw(pose, !still && mirrored)
      root.dataset.act = pose.visible ? (still ? 'swing' : act) : ''
    }

    /** Numret går så länge apan syns, och tills sidan har åkt ner och lagt sig. */
    const playing = () => !reducedMotion.matches && started && (visible || descent !== null)
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      time += Math.min((now - drawnAt) / 1000, LONGEST_STEP)
      drawnAt = now
      show()
      // När sidan har åkt ner och lagt sig är remsan ur sikte, och då är numret slut.
      if (!playing()) end()
    }
    const run = () => {
      if (frame) return
      drawnAt = performance.now()
      frame = requestAnimationFrame(step)
    }

    /** Ställer allt i det läge det ska ha just nu. */
    const settle = () => {
      if (reducedMotion.matches) time = AT_REST
      else if (!started) time = WAITING
      if (playing()) run()
      else stop()
      show()
    }

    /** Avslutar numret när apan inte syns längre: nästa gång börjar det om från början. */
    const end = () => {
      if (!visible) {
        started = false
        released = false
        descent = null
        moved = 0
      }
      settle()
    }

    const rootObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting
        // Medan sidan åker ner försvinner remsan ur sikte av sig själv, och numret går klart ändå.
        if (descent) return
        end()
      },
      { rootMargin: `0px 0px -${IN_VIEW}px 0px` },
    )
    const cueObserver = new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1].isIntersecting || started) return
      // Från andra gången byts numret, så att båda får synas.
      if (played) {
        act = act === 'swing' ? 'flip' : 'swing'
        mirrored = Math.random() < 0.5
      }
      played = true
      started = true
      time = -PAUSE
      settle()
    })

    /** Besökaren tar över när sidan åker ner: numret släpper sidan där den är. */
    const letGo = () => {
      released = true
      descent = null
      end()
    }
    const onPress = () => {
      if (descent) letGo()
    }
    const onTouch = (event: TouchEvent) => {
      touching = event.touches.length > 0
    }
    const onWheel = (event: WheelEvent) => {
      // Uppåt är dit sidan redan är på väg. Det som rullar neråt är oftast farten som är kvar
      // från att besökaren scrollade hit, och den får inte hålla sidan kvar.
      if (event.deltaY < 0) onPress()
    }

    settle()
    rootObserver.observe(root)
    cueObserver.observe(cue)
    reducedMotion.addEventListener('change', settle)
    window.addEventListener('pointerdown', onPress, { passive: true })
    window.addEventListener('keydown', onPress)
    window.addEventListener('wheel', onWheel, { passive: true })
    for (const type of TOUCHES) window.addEventListener(type, onTouch, { passive: true })

    return () => {
      stop()
      rootObserver.disconnect()
      cueObserver.disconnect()
      reducedMotion.removeEventListener('change', settle)
      window.removeEventListener('pointerdown', onPress)
      window.removeEventListener('keydown', onPress)
      window.removeEventListener('wheel', onWheel)
      for (const type of TOUCHES) window.removeEventListener(type, onTouch)
    }
  }, [])

  return { rootRef, railRef, sceneRef, cueRef }
}

/**
 * Extranumret: sidans allra sista remsa, under jorden. I en list under jorden hänger ett snöre med
 * en ring. När man har scrollat ända ner hoppar en apa upp och får tag i ringen, så att hela sidan
 * sviktar till under dess tyngd. Strax därefter ger sidan med sig och åker ner, med remsan och
 * apan, tills listen slår i fönstrets nederkant med en liten duns. Då slutar sidan vid jorden.
 *
 * Remsan är bara till för ögat, så den är dold för skärmläsare.
 */
export function Encore() {
  const { rootRef, railRef, sceneRef, cueRef } = useEncore()

  return (
    <div ref={rootRef} className="encore" aria-hidden="true">
      <span ref={railRef} className="encore__rail" />
      <svg ref={sceneRef} className="encore__scene" viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}>
        <Monkey />
      </svg>
      <span ref={cueRef} className="encore__cue" />
    </div>
  )
}
