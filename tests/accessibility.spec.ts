import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { openPage, pageEnd, scrollTo } from './support'

/**
 * Tillgänglighet: det som går att kontrollera utan att lyssna på sidan. Axe letar efter fel i
 * hela sidan, tangentbordet får gå igenom den, och det som en skärmläsare ska ha, eller inte ha,
 * kontrolleras för sig.
 */

/** Det axe anmärker på just nu, som korta rader. */
async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations.map(({ id, help, nodes }) => `${id}: ${help} (${nodes.map((node) => node.target.join(' ')).join(', ')})`)
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(scheme === 'light' ? 'i ljust läge' : 'i mörkt läge', () => {
    // Med mindre rörelse står allt på sin plats, så att axe mäter färgerna som de blir.
    test.use({ colorScheme: scheme, reducedMotion: 'reduce' })

    test('axe hittar inga fel, var man än är på sidan', async ({ page }) => {
      test.slow()
      await openPage(page)
      const end = await pageEnd(page)
      for (const share of [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1]) {
        await scrollTo(page, Math.round(end * share))
        await page.waitForTimeout(400)
        expect(await violations(page), `${Math.round(share * 100)} % ner på sidan`).toEqual([])
      }
    })

    test('axe hittar inga fel med ett blad eller mejlmenyn öppen', async ({ page }) => {
      await openPage(page)
      await page.getByRole('button', { name: 'Visa alla' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.waitForTimeout(400)
      expect(await violations(page), 'teknikbladet').toEqual([])
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()

      await page.getByRole('button', { name: 'Visa detaljer om Zero' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.waitForTimeout(400)
      expect(await violations(page), 'bladet om Zero').toEqual([])
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()

      const contact = page.locator('.closing .contact')
      await contact.getByRole('button', { name: 'Kontakta mig' }).click()
      await expect(contact.getByRole('menu')).toBeVisible()
      await page.waitForTimeout(400)
      expect(await violations(page), 'mejlmenyn').toEqual([])
    })

    test('stegen i pipeline-rutan har kontrast nog i alla sina lägen', async ({ page }) => {
      await openPage(page)
      const step = page.locator('.pipeline__steps li').first()
      await step.scrollIntoViewIfNeeded()
      for (const state of ['waiting', 'running', 'passed']) {
        await step.evaluate((element, state) => element.setAttribute('data-state', state), state)
        // Färgen tonar över, så mätningen görs om tills den har landat.
        await expect
          .poll(() => step.evaluate(contrastOfText), { message: `steget som ${state}` })
          .toBeGreaterThanOrEqual(4.5)
      }
    })
  })
}

/** Kontrasten mellan ett elements textfärg och dess egen bakgrund, så som WCAG räknar den. Körs i sidan. */
function contrastOfText(element: Element) {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const luminance = (color: string) => {
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
      const share = value / 255
      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
  }
  const style = getComputedStyle(element)
  const [lighter, darker] = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

test('huvudrubriken finns kvar för skärmläsare när man har scrollat in i telefonen', async ({ page }) => {
  await openPage(page)
  const heading = page.getByRole('heading', { level: 1 })
  const menu = page.locator('.hero__about').getByRole('button', { name: 'Kontakta mig' })
  await expect(heading).toHaveCount(1)
  await expect(menu).toBeVisible()

  await scrollTo(page, Math.round((await pageEnd(page)) / 2))
  await expect(page.locator('.hero')).toHaveAttribute('data-zoomed', '')
  await expect(heading).toHaveCount(1)
  // Knappen syns inte längre, så den ska varken gå att tabba till eller läsas upp.
  await expect(menu).toHaveCount(0)
})

test('det som bara är till för ögat är tyst, och bilderna har en beskrivning', async ({ page }) => {
  await openPage(page)
  for (const decoration of ['.encore', '.code__panel', '.techband__strip']) {
    await expect(page.locator(decoration), decoration).toHaveAttribute('aria-hidden', 'true')
  }
  await expect(page.getByRole('img', { name: 'En telefon som visar jordgloben mot en stjärnhimmel' })).toBeVisible()
  // Inga bilder utan namn: varje img har en beskrivning eller är dold.
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll('img, [role="img"]')]
      .filter((image) => !image.closest('[aria-hidden="true"]'))
      .filter((image) => !(image.getAttribute('alt') ?? image.getAttribute('aria-label') ?? '').trim() && image.getAttribute('alt') !== '')
      .map((image) => image.outerHTML.slice(0, 80)),
  )
  expect(unnamed).toEqual([])
})

test('Tab går igenom sidan i läsordning, och det som har fokus syns', async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium' || isMobile, 'Vad Tab stannar på skiljer sig mellan webbläsare och system.')
  test.slow()
  await openPage(page)

  /** Det som har fokus: vad det heter, och vad som är fel med hur det syns, om något. */
  const focused = () =>
    page.evaluate(() => {
      const element = document.activeElement
      if (!element || element === document.body) return null
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      const problems: string[] = []
      if (box.top < 0 || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth) problems.push('utanför fönstret')
      if (style.outlineStyle === 'none' || parseFloat(style.outlineWidth) < 2) problems.push('ingen fokusram')
      if (element.closest('[aria-hidden="true"]')) problems.push('dolt för skärmläsare')
      for (let node: Element | null = element; node; node = node.parentElement) {
        if (Number(getComputedStyle(node).opacity) < 0.5) problems.push('genomskinligt')
      }
      return { name: (element.getAttribute('aria-label') ?? element.textContent ?? '').replace(/\s+/g, ' ').trim(), problems }
    })

  const names: string[] = []
  for (let press = 0; press < 60; press++) {
    await page.keyboard.press('Tab')
    const stop = await focused()
    if (!stop) break
    names.push(stop.name)
    // Sidan kan behöva scrolla fram det som fick fokus, så felen får en stund på sig att försvinna.
    await expect.poll(async () => (await focused())?.problems, { message: `stopp ${press + 1}: ${stop.name}` }).toEqual([])
  }

  // Tab lämnar sidan efter det sista stoppet: ingen fälla, och inte orimligt många stopp.
  expect(names.length).toBeLessThan(40)
  expect(names.slice(0, 7)).toEqual([
    'Anton WretenbergAppar och hemsidor',
    'Kompetens',
    'Projekt',
    'Om mig',
    'GitHub (öppnas i en ny flik)',
    'Mörkt läge',
    'Kontakt',
  ])
  expect(names.at(-1)).toBe('Till toppen ↑')
})
