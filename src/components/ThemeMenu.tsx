import { useEffect, useId, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { THEMES, getTheme, setTheme, subscribeTheme } from '../theme'
import { useMenu } from './useMenu'
import './Menu.css'
import './ThemeMenu.css'

type Props = {
  /** Sant när headern är borttonad. Menyn stängs då, så att den inte blir hängande kvar. */
  headerHidden: boolean
}

/**
 * Knappen i headern som fäller ut utseendemenyn, där besökaren väljer ljusläge. Varje val visas
 * som en liten bild av läget: bilden bär lägets data-theme och får därmed just dess färger.
 */
export function ThemeMenu({ headerHidden }: Props) {
  const { open, toggle, close, rootRef } = useMenu<HTMLDivElement>()
  const theme = useSyncExternalStore(subscribeTheme, getTheme)
  const menuId = useId()

  useEffect(() => {
    if (headerHidden) close()
  }, [headerHidden, close])

  return (
    <div ref={rootRef} className="theme">
      <button
        type="button"
        className="theme__button"
        aria-label="Byt utseende på sidan"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
      >
        <span className="theme__dot" />
      </button>

      <div
        id={menuId}
        className="menu theme__menu"
        role="radiogroup"
        aria-label="Utseende"
        data-open={open}
        inert={!open}
      >
        {THEMES.map(({ id, name }, index) => (
          <label key={id} className="swatch menu__entry" style={{ '--i': index } as CSSProperties}>
            <input
              type="radio"
              name="theme"
              className="visually-hidden"
              checked={id === theme}
              onChange={() => setTheme(id)}
            />
            <span className="swatch__frame">
              <span className="swatch__preview" data-theme={id}>
                <span className="swatch__planet" />
              </span>
            </span>
            <span className="swatch__name">{name}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
