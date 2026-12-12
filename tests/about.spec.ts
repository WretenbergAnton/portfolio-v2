import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { openAbout, openPage, pageEnd, scrollTo } from './support'

/**
 * Sidan om mig, som ligger på /om/: att den går att nå från startsidan och leder tillbaka dit, att
 * den har det en sida ska ha, och att mejlmenyn och sidfoten fungerar där som på startsidan.
 */

test('sidan om mig laddas utan fel och har sin rubrik, sitt porträtt och sin titel', async ({ page }) => {
  const errors = await openAbout(page)
  await expect(page).toHaveTitle('Om mig — Anton Wretenberg')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Det här är jag.')
  await expect(page.getByRole('banner')).toBeVisible()
  await expect(page.getByRole('main')).toBeVisible()
  await expect(page.getByRole('contentinfo')).toBeAttached()

  // Porträttet har hämtats och ritas: en bild som inte gick att hämta har ingen bredd.
  const portrait = page.getByRole('img', { name: /Anton ler mot kameran/ })
  await expect(portrait).toBeVisible()
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)

  await scrollTo(page, await pageEnd(page))
  await page.waitForTimeout(300)
  expect(errors).toEqual([])
})

test('headern leder till sidan om mig och markerar den, och därifrån tillbaka till startsidans delar', async ({ page }) => {
  await openPage(page)
  await page.getByRole('navigation', { name: 'Huvudmeny' }).getByRole('link', { name: 'Om mig' }).click()
  await expect(page).toHaveURL(/\/om\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Det här är jag.')
  await expect(page.getByRole('navigation', { name: 'Huvudmeny' }).getByRole('link', { name: 'Om mig' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await page.getByRole('banner').getByRole('link', { name: 'Kontakt', exact: true }).click()
  await expect(page).toHaveURL(/\/#kontakt$/)
  await expect(page.locator('#kontakt')).toBeInViewport()
})

test('länken till det jag har byggt leder till projekten på startsidan', async ({ page }) => {
  await openAbout(page)
  await page.getByRole('link', { name: 'Se vad jag har byggt' }).click()
  await expect(page).toHaveURL(/\/#projekt$/)
  await expect(page.locator('#projekt')).toBeInViewport()
})

test('namnet i headern leder till startsidan', async ({ page }) => {
  await openAbout(page)
  await page.getByRole('banner').getByRole('link', { name: /Anton Wretenberg/ }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jag designar och bygger appar och hemsidor.')
})

test('mejlmenyn öppnas på sidan om mig, och slöjan bakom den täcker hela fönstret', async ({ page }) => {
  await openAbout(page)
  const contact = page.locator('.about .contact')
  await contact.getByRole('button', { name: 'Kontakta mig' }).click()
  await expect(contact.getByRole('menu')).toBeVisible()
  await expect(contact.getByRole('menuitem').first()).toBeFocused()

  const veil = await page.locator('.about .contact__veil').boundingBox()
  const viewport = page.viewportSize()!
  expect(veil).toEqual({ x: 0, y: 0, width: viewport.width, height: viewport.height })

  await page.keyboard.press('Escape')
  await expect(contact.getByRole('menu')).toBeHidden()
})

for (const width of [320, 390, 768, 1280, 1920]) {
  test(`inget sticker ut i sidled på sidan om mig i ett ${width} pixlar brett fönster`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'Telefonen har sin egen bredd.')
    await page.setViewportSize({ width, height: 800 })
    await openAbout(page)
    for (const top of [0, await pageEnd(page)]) {
      await scrollTo(page, top)
      await page.waitForTimeout(200)
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(sideways, `${top} pixlar ner`).toBe(0)
    }
    const header = (await page.getByRole('banner').boundingBox())!
    expect(header.x).toBeGreaterThanOrEqual(0)
    expect(header.x + header.width).toBeLessThanOrEqual(width)
  })
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(scheme === 'light' ? 'i ljust läge' : 'i mörkt läge', () => {
    // Med mindre rörelse står allt på sin plats, så att axe mäter färgerna som de blir.
    test.use({ colorScheme: scheme, reducedMotion: 'reduce' })

    test('axe hittar inga fel på sidan om mig, inte heller med mejlmenyn öppen', async ({ page }) => {
      await openAbout(page)
      const violations = async () => {
        const { violations } = await new AxeBuilder({ page }).analyze()
        return violations.map(({ id, help, nodes }) => `${id}: ${help} (${nodes.map((node) => node.target.join(' ')).join(', ')})`)
      }
      await page.waitForTimeout(400)
      expect(await violations(), 'överst').toEqual([])
      await scrollTo(page, await pageEnd(page))
      await page.waitForTimeout(400)
      expect(await violations(), 'längst ner').toEqual([])

      await scrollTo(page, 0)
      const contact = page.locator('.about .contact')
      await contact.getByRole('button', { name: 'Kontakta mig' }).click()
      await expect(contact.getByRole('menu')).toBeVisible()
      await page.waitForTimeout(400)
      expect(await violations(), 'mejlmenyn').toEqual([])
    })
  })
}
