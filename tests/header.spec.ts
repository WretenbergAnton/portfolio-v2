import { expect, test } from '@playwright/test'
import { openPage, scrollTo } from './support'

/**
 * Headern: att den glider undan och kommer tillbaka, att länkarna leder rätt, att plattan bakom
 * länkarna följer med och att headern får plats.
 */

test('headern glider undan när man scrollar ner och kommer tillbaka när man scrollar upp', async ({ page }) => {
  await openPage(page)
  const header = page.getByRole('banner')
  await expect(header).not.toHaveClass(/header--hidden/)
  await scrollTo(page, 1200)
  await expect(header).toHaveClass(/header--hidden/)
  await scrollTo(page, 1000)
  await expect(header).not.toHaveClass(/header--hidden/)
})

test('headerns länk leder till sin del av sidan och markeras där', async ({ page }) => {
  await openPage(page)
  const link = page.getByRole('banner').getByRole('link', { name: 'Kontakt', exact: true })
  await link.click()
  await expect(page).toHaveURL(/#kontakt$/)
  await expect(page.locator('#kontakt')).toBeInViewport()
  await expect(link).toHaveAttribute('aria-current', 'location')
})

test('plattan bakom länkarna ligger på den man pekar på, och på delen man är i', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Telefonen har ingen pekare som kan sväva, och visar inte länkarna till delarna.')
  await openPage(page)
  const menu = page.getByRole('navigation', { name: 'Huvudmeny' })
  const glide = page.locator('.header__glide')
  /** Hur långt plattans kanter är från länkens, i pixlar. */
  const offFrom = async (name: string) => {
    const [plate, link] = await Promise.all([glide.boundingBox(), menu.getByRole('link', { name }).boundingBox()])
    return Math.max(Math.abs(plate!.x - link!.x), Math.abs(plate!.width - link!.width))
  }

  // Ovanför den första delen, och utan pekare över länkarna, syns ingen platta.
  await expect(glide).not.toHaveAttribute('data-shown')
  await menu.getByRole('link', { name: 'Projekt' }).hover()
  await expect(glide).toHaveAttribute('data-shown')
  await expect.poll(() => offFrom('Projekt')).toBeLessThan(1)

  // När pekaren har lämnat länkarna och man står i en del ligger plattan på den delens länk.
  await page.mouse.move(5, 400)
  await page.locator('#kompetens').scrollIntoViewIfNeeded()
  await page.evaluate(() => document.querySelector('#kompetens')!.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await page.evaluate(() => window.scrollBy({ top: -40, behavior: 'instant' }))
  await expect(menu.getByRole('link', { name: 'Kompetens' })).toHaveAttribute('aria-current', 'location')
  await expect.poll(() => offFrom('Kompetens')).toBeLessThan(1)
})

test('headern får plats i ett 320 pixlar brett fönster', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Telefonen har sin egen bredd.')
  await page.setViewportSize({ width: 320, height: 640 })
  await openPage(page)
  const box = (await page.getByRole('banner').boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(320)
})
