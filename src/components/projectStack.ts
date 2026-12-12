import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'

/**
 * Högen med projekt. Rutorna fastnar under headern en efter en när man scrollar (position: sticky
 * i Projects.css), var och en lite längre ner än den förra, så att de förras överkanter sticker
 * fram bakom. Det här sköter det som CSS inte kan:
 *
 *   --depth  hur många rutor som ligger ovanpå en ruta, också delar av en. Rutan krymper och
 *            mörknar efter det, så att högen får djup.
 *   --stick  var en ruta fastnar när den är högre än fönstret: så att dess nederkant syns.
 *   --tuck   hur långt en sådan ruta sedan flyttas ner medan nästa lägger sig över den, så att
 *            dess överkant hamnar på sin plats i högen.
 *   --floor  den höjd en ruta minst behöver för att täcka dem under sig ända ner.
 *
 * Den som har bett om mindre rörelse får rutorna efter varandra, utan hög.
 */

const share = (value: number) => Math.min(1, Math.max(0, value))

export function useStack(stackRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const stack = stackRef.current
    if (!stack) return

    const cards = [...stack.children] as HTMLElement[]
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    // För varje ruta: var den fastnar i fönstret, hur hög den är och var den börjar i sidan.
    let sticks: number[] = []
    let heights: number[] = []
    let tops: number[] = []
    let frame = 0

    /** Räknar ut hur djupt varje ruta ligger, efter hur långt de efter den har kommit upp över den. */
    const place = () => {
      frame = 0
      if (!sticks.length) return
      const scrolled = window.scrollY
      let depth = 0
      for (let index = cards.length - 1; index >= 0; index--) {
        cards[index].style.setProperty('--depth', depth.toFixed(3))
        // En ruta som ligger helt under nästa ska inte svara på pekaren i kanten som sticker fram.
        cards[index].toggleAttribute('data-covered', depth > 0.98)
        if (index === 0) break
        // Rutan är på väg upp över den förra: från den förras nederkant till sin egen plats.
        const floor = sticks[index - 1] + heights[index - 1]
        depth += share((floor - (tops[index] - scrolled)) / (floor - sticks[index]))
      }
    }

    /** Mäter rutorna och bestämmer var de fastnar. Körs när fönstret eller rutorna ändrar storlek. */
    const measure = () => {
      for (const card of cards) {
        for (const name of ['--stick', '--tuck', '--floor']) card.style.removeProperty(name)
      }
      if (calm.matches) {
        for (const card of cards) {
          card.style.removeProperty('--depth')
          card.removeAttribute('data-covered')
        }
        sticks = []
        return
      }

      const style = getComputedStyle(stack)
      const view = window.innerHeight
      const foot = parseFloat(style.getPropertyValue('--stack-foot')) || 0
      const gap = parseFloat(style.rowGap) || 0
      let top = stack.getBoundingClientRect().top + window.scrollY + (parseFloat(style.paddingTop) || 0)
      let floor = 0
      cards.forEach((card, index) => {
        const wanted = parseFloat(getComputedStyle(card).top) || 0
        let height = card.offsetHeight
        // En ruta som inte får plats under sin plats fastnar först när dess nederkant har kommit upp.
        const stick = Math.min(wanted, view - height - foot)
        if (stick < wanted) {
          card.style.setProperty('--stick', `${stick}px`)
          card.style.setProperty('--tuck', `${wanted - stick}px`)
        }
        // Ingen ruta under får sticka fram nedanför den här.
        if (stick + height < floor) {
          height = floor - stick
          card.style.setProperty('--floor', `${height}px`)
        }
        sticks[index] = stick
        heights[index] = height
        tops[index] = top
        top += height + gap
        floor = Math.max(floor, stick + height)
      })
      place()
    }

    const onScroll = () => {
      frame ||= requestAnimationFrame(place)
    }

    /**
     * Tangentbordet kan gå bakåt till något i en ruta som ligger under nästa. Då scrollas sidan
     * dit där rutan just har fastnat och nästa ännu inte har kommit upp över den.
     */
    const uncover = (event: FocusEvent) => {
      const target = event.target as HTMLElement
      const index = cards.findIndex((card) => card.contains(target))
      if (!sticks.length || index < 0 || index === cards.length - 1) return
      const next = Math.max(tops[index + 1] - window.scrollY, sticks[index + 1])
      if (target.getBoundingClientRect().bottom <= next) return
      // I nästa bild, efter att webbläsaren har gjort sitt med det som fick fokus.
      requestAnimationFrame(() => window.scrollTo({ top: tops[index] - sticks[index], behavior: 'smooth' }))
    }

    const observer = new ResizeObserver(measure)
    observer.observe(stack)
    for (const card of cards) observer.observe(card)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, { passive: true })
    calm.addEventListener('change', measure)
    stack.addEventListener('focusin', uncover)
    measure()

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
      calm.removeEventListener('change', measure)
      stack.removeEventListener('focusin', uncover)
      cancelAnimationFrame(frame)
      for (const card of cards) {
        for (const name of ['--depth', '--stick', '--tuck', '--floor']) card.style.removeProperty(name)
        card.removeAttribute('data-covered')
      }
    }
  }, [stackRef])
}
