import { useId } from 'react'
import type { ReactNode } from 'react'
import type { SheetState } from './useSheet'
import './Sheet.css'

type Props = {
  /** Från useSheet, som också ger det som öppnar bladet. */
  sheet: SheetState
  title: string
  /** En rad över rubriken, i accentfärgen. */
  label?: string
  /** En rad under rubriken. */
  hint?: string
  className?: string
  children: ReactNode
}

/**
 * Ett blad som glider upp från fönstrets nederkant över en slöja, med en rubrik och ett kryss
 * överst. Teknikbladet och bladet om ett projekt är sådana.
 */
export function Sheet({ sheet, title, label, hint, className, children }: Props) {
  const titleId = useId()

  return (
    <dialog
      ref={sheet.dialogRef}
      className={className ? `sheet ${className}` : 'sheet'}
      aria-labelledby={titleId}
      onCancel={sheet.onCancel}
      onClick={sheet.onClick}
    >
      <div className="sheet__inner">
        <header className="sheet__head">
          <div>
            {label && <p className="sheet__label">{label}</p>}
            <h3 ref={sheet.titleRef} id={titleId} className="sheet__title" tabIndex={-1}>
              {title}
            </h3>
            {hint && <p className="sheet__hint">{hint}</p>}
          </div>
          <button type="button" className="sheet__close" aria-label="Stäng" onClick={sheet.hide}>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="m2.5 2.5 7 7m0-7-7 7" />
            </svg>
          </button>
        </header>

        {children}
      </div>
    </dialog>
  )
}
