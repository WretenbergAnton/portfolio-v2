import type { Page } from '@playwright/test'

/**
 * Det testerna har gemensamt. Sidan körs byggd och utan Mapbox-token (playwright.config.ts), så
 * jordgloben i telefonen är den ritade.
 */

/** Öppnar sidan, väntar tills jordgloben är ritad och ger tillbaka listan där konsolens fel samlas. */
export async function openPage(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  await page.locator('.globe--drawn').waitFor()
  return errors
}

/** Öppnar sidan om mig, väntar tills den är ritad och ger tillbaka listan där konsolens fel samlas. */
export async function openAbout(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/om/')
  await page.getByRole('heading', { level: 1 }).waitFor()
  return errors
}

/** Scrollar sidan till ett läge, i pixlar från toppen. */
export const scrollTo = (page: Page, top: number) =>
  page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), top)

/** Hur långt sidan går att scrolla. */
export const pageEnd = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)

/** Scrollar igenom hela sidan i steg, uppifrån och ner, så att allt som tonar fram har fått göra det. */
export async function scrollThrough(page: Page, each?: (top: number) => Promise<void>) {
  const step = Math.round(page.viewportSize()!.height * 0.8)
  for (let top = 0, end = await pageEnd(page); top < end + step; top += step) {
    await scrollTo(page, Math.min(top, end))
    await page.waitForTimeout(50)
    await each?.(Math.min(top, end))
  }
}
