import { expect, test } from '@playwright/test'
import { openPage } from './support'

/** Mejlmenyn under "Kontakta mig", i sidans sista del. */

test.beforeEach(async ({ page }) => {
  await openPage(page)
})

const contact = (page: import('@playwright/test').Page) => {
  const root = page.locator('.closing .contact')
  return {
    button: root.getByRole('button', { name: 'Kontakta mig' }),
    menu: root.getByRole('menu', { name: 'Välj hur du vill mejla' }),
    item: (name: string | RegExp) => root.getByRole('menuitem', { name }),
    address: root.locator('.menu__title'),
  }
}

test('menyn öppnas med fokus på första valet, går att stega i och stängs med Escape', async ({ page }) => {
  const { button, menu, item } = contact(page)
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(menu).toBeVisible()
  await expect(item(/Gmail/)).toBeFocused()

  await page.keyboard.press('ArrowDown')
  await expect(item(/Outlook/)).toBeFocused()
  await page.keyboard.press('End')
  await expect(item('Kopiera adressen')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(item(/Gmail/)).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(button).toBeFocused()
  await expect(menu).toBeHidden()
})

test('valen leder till webbmejlen och till mejlappen, med adressen ifylld', async ({ page }) => {
  const { button, item, address } = contact(page)
  await button.click()
  const email = (await address.textContent())!
  expect(email).toMatch(/^\S+@\S+\.\S+$/)
  await expect(item(/Gmail/)).toHaveAttribute('href', new RegExp(`^https://mail\\.google\\.com/.*to=${encodeURIComponent(email)}`))
  await expect(item(/Outlook/)).toHaveAttribute('href', new RegExp(`^https://outlook\\.live\\.com/.*to=${encodeURIComponent(email)}`))
  await expect(item('Mejlappen')).toHaveAttribute('href', `mailto:${email}`)
})

test('ett klick utanför stänger menyn', async ({ page }) => {
  const { button, menu } = contact(page)
  await button.click()
  await expect(menu).toBeVisible()
  await page.mouse.click(4, 4)
  await expect(button).toHaveAttribute('aria-expanded', 'false')
})

test('adressen går att kopiera, och knappen säger att det är gjort', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Bara Chromium låter ett test läsa urklippet.')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const { button, item, address } = contact(page)
  await button.click()
  await item('Kopiera adressen').click()
  await expect(item('Kopierad')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await address.textContent())
})
