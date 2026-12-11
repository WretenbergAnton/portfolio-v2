import { useSyncExternalStore } from 'react'
import { getTheme, setTheme, subscribeTheme } from '../theme'
import './ThemeSwitch.css'

/**
 * Knappen i headern som byter mellan ljust och mörkt. Den visar läget som gäller: en sol i ljust
 * och en måne i mörkt. När läget byts vrids den ena ut och den andra in (ThemeSwitch.css).
 */
export function ThemeSwitch() {
  const dark = useSyncExternalStore(subscribeTheme, getTheme) === 'dark'

  return (
    <button
      type="button"
      className="theme-switch"
      role="switch"
      aria-checked={dark}
      aria-label="Mörkt läge"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      <svg className="theme-switch__icon theme-switch__sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.4" />
        <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.56 1.56M17.09 17.09l1.56 1.56M5.35 18.65l1.56-1.56M17.09 6.91l1.56-1.56" />
      </svg>
      <svg className="theme-switch__icon theme-switch__moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 13.4A8.2 8.2 0 1 1 10.6 4a7 7 0 0 0 9.4 9.4z" />
      </svg>
    </button>
  )
}
