import { expect, test } from '@playwright/test'
import { openPage, scrollThrough } from './support'

/** Sidan som helhet: att den laddas, hur den är uppbyggd och att den håller sig inom fönstret. */

test('sidan laddas och går att scrolla igenom utan fel i konsolen', async ({ page }) => {
  const errors = await openPage(page)
  await scrollThrough(page)
  expect(errors).toEqual([])
})

test('sidan har en huvudrubrik, sina landmärken och rubriker i ordning', async ({ page }) => {
  await openPage(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  await expect(page.getByRole('banner')).toBeVisible()
  await expect(page.getByRole('main')).toBeVisible()
  await expect(page.getByRole('contentinfo')).toBeAttached()
  await expect(page.getByRole('navigation', { name: 'Huvudmeny' })).toBeVisible()

  // Ingen rubrik hoppar över en nivå på väg neråt.
  const levels = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((heading) => Number(heading.tagName[1])))
  expect(levels[0]).toBe(1)
  for (let index = 1; index < levels.length; index++) expect(levels[index] - levels[index - 1], `rubrik ${index + 1}`).toBeLessThanOrEqual(1)
})

for (const width of [320, 390, 768, 1280, 1920]) {
  test(`inget sticker ut i sidled i ett ${width} pixlar brett fönster`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'Telefonen har sin egen bredd.')
    await page.setViewportSize({ width, height: 800 })
    await openPage(page)
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    await scrollThrough(page, async (top) => expect(await overflow(), `vid ${top} px`).toBeLessThanOrEqual(0))
  })
}

test('inget sticker ut i sidled på telefonen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Datorfönstren provas i flera bredder.')
  await openPage(page)
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await scrollThrough(page, async (top) => expect(await overflow(), `vid ${top} px`).toBeLessThanOrEqual(0))
})
