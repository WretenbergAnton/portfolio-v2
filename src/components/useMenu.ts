import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

/**
 * Det som en utfällbar meny behöver: om den är öppen, och att den stängs när man klickar utanför,
 * tabbar ut ur den eller trycker Escape. `rootRef` sätts på elementet som omsluter både knappen
 * och menyn.
 */
export function useMenu<Root extends HTMLElement>() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<Root>(null)

  useEffect(() => {
    if (!open) return

    const isOutside = (target: EventTarget | null) =>
      target instanceof Node && !rootRef.current?.contains(target)

    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target)) setOpen(false)
    }
    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      // Fokus går tillbaka till knappen som öppnade menyn.
      rootRef.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const toggle = useCallback(() => setOpen((wasOpen) => !wasOpen), [])
  const close = useCallback(() => setOpen(false), [])

  return { open, toggle, close, rootRef }
}

/** Piltangenter, Home och End flyttar fokus mellan menyns val. Sätts som onKeyDown på menyn. */
export function moveBetweenMenuItems(event: ReactKeyboardEvent<HTMLElement>) {
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')]
  const current = items.indexOf(document.activeElement as HTMLElement)
  const last = items.length - 1

  const next = {
    ArrowDown: current < last ? current + 1 : 0,
    ArrowUp: current > 0 ? current - 1 : last,
    Home: 0,
    End: last,
  }[event.key]
  if (next === undefined) return

  event.preventDefault()
  items[next]?.focus()
}
