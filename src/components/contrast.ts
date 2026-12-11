import type { Rgb } from './globePalette'

/**
 * Kontrast mellan två färger, så som WCAG 2 räknar. Rutan om tillgänglighet räknar med det här
 * (ContrastDemo.tsx), och de två funktionerna längst ner visas dessutom som de står i rutan om
 * TypeScript (CodeSample.tsx). Raderna där hålls därför korta nog att få plats i rutan.
 */

/** Gränserna för vanlig text. */
export const AA = 4.5
export const AAA = 7

/** En färgkanal, från 0 till 255, omräknad till linjärt ljus. */
const linear = (channel: number) => {
  const share = channel / 255
  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
}

/** Hur ljus en färg är för ögat, från 0 till 1. */
function luminance(color: Rgb) {
  const [red, green, blue] = color.map(linear)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** Kontrasten mellan två färger, från 1 till 21. */
export function contrast(first: Rgb, second: Rgb) {
  const lights = [luminance(first), luminance(second)]
  const lighter = Math.max(...lights)
  const darker = Math.min(...lights)
  return (lighter + 0.05) / (darker + 0.05)
}
