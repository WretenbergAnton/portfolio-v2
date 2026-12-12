import { expect, test } from '@playwright/test'
import { openPage } from './support'

/** Bladet med alla tekniker, som öppnas från banderollen under det jag kan. */

test('bladet öppnas med tangentbordet, brickorna går att vända och Escape stänger', async ({ page }) => {
  await openPage(page)
  const more = page.getByRole('button', { name: 'Visa alla' })
  await more.focus()
  await page.keyboard.press('Enter')

  const sheet = page.getByRole('dialog', { name: 'Tekniker jag bygger med' })
  await expect(sheet).toBeVisible()
  await expect(more).toHaveAttribute('aria-expanded', 'true')
  // Fokus börjar på bladets rubrik, så att en skärmläsare läser upp vad som har öppnats.
  await expect(sheet.getByRole('heading', { name: 'Tekniker jag bygger med' })).toBeFocused()

  const tile = sheet.locator('.techsheet__tile').first()
  await expect(tile).toHaveAttribute('aria-expanded', 'false')
  await tile.click()
  await expect(tile).toHaveAttribute('aria-expanded', 'true')
  await tile.click()
  await expect(tile).toHaveAttribute('aria-expanded', 'false')

  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(more).toBeFocused()
})

test('bladet stängs med sin knapp', async ({ page }) => {
  await openPage(page)
  await page.getByRole('button', { name: 'Visa alla' }).click()
  const sheet = page.getByRole('dialog', { name: 'Tekniker jag bygger med' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Stäng' }).click()
  await expect(sheet).toBeHidden()
})
