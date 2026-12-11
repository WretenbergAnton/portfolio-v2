/**
 * Sidans utseende: ljust eller mörkt. Vilka färger varje läge har står i index.css; här finns bara
 * valet. Det läge som gäller är attributet data-theme på <html>, så att både CSS och kod kan läsa
 * det. Tills besökaren har valt själv följer sidan enhetens inställning. Valet sparas i
 * webbläsaren till nästa besök (index.html läser in det före första bilden).
 */
export type ThemeId = 'light' | 'dark'

/** Lägenas namn, så som de står i löpande text: "i ljust läge". */
export const THEME_NAMES: Record<ThemeId, string> = { light: 'ljust', dark: 'mörkt' }

const STORAGE_KEY = 'theme'
const PREFERS_LIGHT = '(prefers-color-scheme: light)'

const isTheme = (value: unknown): value is ThemeId => value === 'light' || value === 'dark'

/** Enhetens egen inställning. */
const systemTheme = (): ThemeId => (window.matchMedia(PREFERS_LIGHT).matches ? 'light' : 'dark')

/** Läget som besökaren har valt, eller null om den inte har valt något. */
function chosenTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return isTheme(stored) ? stored : null
  } catch {
    // Lagringen kan vara avstängd, till exempel i privat läge.
    return null
  }
}

export function getTheme(): ThemeId {
  const shown = document.documentElement.dataset.theme
  return isTheme(shown) ? shown : systemTheme()
}

export function setTheme(theme: ThemeId) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Utan lagring gäller valet bara det här besöket.
  }
}

/** Anropar lyssnaren varje gång läget byts. Returnerar en funktion som slutar lyssna. */
export function subscribeTheme(listener: () => void) {
  const observer = new MutationObserver(listener)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

// Byter enheten inställning under besöket följer sidan med, så länge besökaren inte har valt själv.
window.matchMedia(PREFERS_LIGHT).addEventListener('change', () => {
  if (!chosenTheme()) document.documentElement.dataset.theme = systemTheme()
})
