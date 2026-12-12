import { expect, test } from '@playwright/test'
import { openPage, pageEnd, scrollTo } from './support'

/** Sidfoten: jorden som går upp, och vägen tillbaka till toppen. */

test('jorden har gått upp när man når botten, och sidan ligger kvar där medan den gör det', async ({ page }) => {
  await openPage(page)
  await page.locator('.horizon').waitFor({ state: 'attached' })
  const end = await pageEnd(page)
  await scrollTo(page, end)
  await expect(page.locator('.footer')).toHaveCSS('--rise', '1.0000')
  // Tacket och jorden glider upp en stund efteråt. Det ska inte flytta sidan.
  await page.waitForTimeout(400)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - end)).toBeLessThanOrEqual(1)
})

test('"Till toppen" leder till sidans topp', async ({ page }) => {
  await openPage(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await scrollTo(page, await pageEnd(page))
  await page.getByRole('navigation', { name: 'Sidfot' }).getByRole('link', { name: 'Till toppen' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})
