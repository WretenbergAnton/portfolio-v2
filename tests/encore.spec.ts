import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { openPage, pageEnd, scrollTo } from './support'

/**
 * Extranumret under jorden: apan hoppar när man når botten, sidan sviktar och åker sedan ner tills
 * listen under jorden ligger vid fönstrets nederkant.
 */

/** Hur långt listens nederkant ligger under fönstrets nederkant, i pixlar. Negativt när den är ovanför. */
const railBelowEdge = (page: Page) =>
  page.evaluate(() => document.querySelector('.encore__rail')!.getBoundingClientRect().bottom - window.innerHeight)

const open = async (page: Page) => {
  await openPage(page)
  // Jorden i sidfoten hämtas för sig, och sidan har sin fulla höjd först när den är på plats.
  await page.locator('.horizon').waitFor({ state: 'attached' })
  return page.locator('.encore')
}

test('apan hoppar när man når botten, och sidan åker ner till jorden', async ({ page }) => {
  const encore = await open(page)
  await expect(encore).toHaveAttribute('data-act', '')

  const end = await pageEnd(page)
  await scrollTo(page, end)
  await expect(encore).toHaveAttribute('data-act', /^(swing|flip)$/)
  const first = await encore.getAttribute('data-act')

  // När numret är slut är apan borta, och listen ligger precis vid fönstrets nederkant.
  await expect(encore).toHaveAttribute('data-act', '', { timeout: 10_000 })
  expect(Math.abs(await railBelowEdge(page))).toBeLessThan(1.5)
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(end - 100)

  // Scrollar man ner igen spelas det andra numret.
  await scrollTo(page, end)
  await expect(encore).toHaveAttribute('data-act', first === 'swing' ? 'flip' : 'swing')
})

test('ett klick medan sidan åker ner låter besökaren ta över', async ({ page }) => {
  await open(page)
  const end = await pageEnd(page)
  await scrollTo(page, end)
  // Längre än svikten när apan får tag: då är sidan på väg ner.
  await page.waitForFunction((limit) => window.scrollY < limit, end - 60, { timeout: 10_000 })
  await page.mouse.click(3, page.viewportSize()!.height / 2)

  const stoppedAt = await page.evaluate(() => window.scrollY)
  await page.waitForTimeout(1500)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - stoppedAt)).toBeLessThanOrEqual(1)
  expect(await railBelowEdge(page)).toBeLessThan(-20)
})

test.describe('med mindre rörelse', () => {
  test.use({ reducedMotion: 'reduce' })

  test('apan hänger stilla från början och sidan ligger kvar', async ({ page }) => {
    const encore = await open(page)
    await expect(encore).toHaveAttribute('data-act', 'swing')
    const end = await pageEnd(page)
    await scrollTo(page, end)
    await page.waitForTimeout(3500)
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - end)).toBeLessThanOrEqual(1)
    await expect(encore).toHaveAttribute('data-act', 'swing')
  })
})
