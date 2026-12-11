/**
 * Sidans ljuslägen: två ljusa och två mörka, uppkallade efter tiden på dygnet. Vilka färger varje
 * läge har står i index.css; här finns bara namnen och valet. Det valda läget är attributet
 * data-theme på <html>, så att både CSS och kod kan läsa det, och det sparas i webbläsaren till
 * nästa besök (index.html läser in det före första bilden).
 */
export const THEMES = [
  { id: 'gryning', name: 'Gryning' },
  { id: 'dag', name: 'Dag' },
  { id: 'skymning', name: 'Skymning' },
  { id: 'natt', name: 'Natt' },
] as const

export type ThemeId = (typeof THEMES)[number]['id']

const STORAGE_KEY = 'theme'
const DEFAULT_THEME: ThemeId = 'natt'

const isTheme = (value: unknown): value is ThemeId => THEMES.some((theme) => theme.id === value)

export function getTheme(): ThemeId {
  const chosen = document.documentElement.dataset.theme
  return isTheme(chosen) ? chosen : DEFAULT_THEME
}

export function setTheme(theme: ThemeId) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Lagringen kan vara avstängd, till exempel i privat läge. Läget gäller då bara det här besöket.
  }
}

/** Anropar lyssnaren varje gång läget byts. Returnerar en funktion som slutar lyssna. */
export function subscribeTheme(listener: () => void) {
  const observer = new MutationObserver(listener)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}
