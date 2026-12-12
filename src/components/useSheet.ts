import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseEvent, SyntheticEvent } from 'react'

/** Så länge tar det för bladet att glida ner, respektive tona bort utan rörelse (Sheet.css). */
const CLOSE_MILLISECONDS = 400
const CLOSE_CALM_MILLISECONDS = 200

/**
 * Det som öppnar och stänger ett blad (Sheet.tsx): en dialog som glider upp från fönstrets
 * nederkant. Bladet stängs med krysset, med Escape eller med ett klick utanför, och på riktigt
 * först när det har glidit ner. Då körs onClosed, om det finns någon.
 */
export function useSheet(onClosed?: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const closing = useRef(0)
  const [open, setOpen] = useState(false)

  const show = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    clearTimeout(closing.current)
    if (!dialog.open) {
      dialog.showModal()
      // Fokus börjar på bladets rubrik, så att en skärmläsare läser upp vad som har öppnats.
      titleRef.current?.focus()
      // Bladet kan ha lämnats en bit ner förra gången.
      dialog.scrollTop = 0
      // Läser av ett mått, så att bladet först ritas nedanför fönstret och sedan glider upp därifrån.
      void dialog.offsetHeight
    }
    dialog.toggleAttribute('data-shown', true)
    setOpen(true)
  }, [])

  const hide = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog?.open) return
    dialog.toggleAttribute('data-shown', false)
    setOpen(false)
    // Bladet stängs på riktigt först när det har glidit ner. Då går fokus tillbaka dit det var.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clearTimeout(closing.current)
    closing.current = window.setTimeout(
      () => {
        dialog.close()
        onClosed?.()
      },
      calm ? CLOSE_CALM_MILLISECONDS : CLOSE_MILLISECONDS,
    )
  }, [onClosed])

  useEffect(() => () => clearTimeout(closing.current), [])

  // Escape ska låta bladet glida ner i stället för att försvinna direkt.
  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    hide()
  }

  // Ett klick på slöjan utanför bladet träffar själva dialogen, inte något i den.
  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) hide()
  }

  return { open, show, hide, dialogRef, titleRef, onCancel, onClick }
}

export type SheetState = ReturnType<typeof useSheet>
