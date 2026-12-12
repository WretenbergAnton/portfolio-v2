import { expect, test } from '@playwright/test'
import { openPage } from './support'

/** Ljust och mörkt: enhetens inställning gäller tills man har valt, och valet finns kvar. */

test.use({ colorScheme: 'light' })

test('sidan följer enhetens inställning tills man har valt själv', async ({ page }) => {
  await openPage(page)
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(html).toHaveAttribute('data-theme', 'dark')
})

test('knappen byter läge, och valet finns kvar efter att sidan har laddats om', async ({ page }) => {
  await openPage(page)
  const html = page.locator('html')
  const dark = page.getByRole('switch', { name: 'Mörkt läge' })
  await expect(dark).toHaveAttribute('aria-checked', 'false')

  await dark.click()
  await expect(dark).toHaveAttribute('aria-checked', 'true')
  await expect(html).toHaveAttribute('data-theme', 'dark')

  // Enheten säger fortfarande ljust, men valet går före.
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(dark).toHaveAttribute('aria-checked', 'true')
})

test('läget går att byta med tangentbordet', async ({ page }) => {
  await openPage(page)
  const dark = page.getByRole('switch', { name: 'Mörkt läge' })
  await dark.focus()
  await page.keyboard.press('Space')
  await expect(dark).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Space')
  await expect(dark).toHaveAttribute('aria-checked', 'false')
})
