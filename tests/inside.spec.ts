import { expect, test } from '@playwright/test'
import { openPage } from './support'

/** Stegen inne i telefonen i första vyn: flikarna som hoppar mellan appens delar. */

test('flikarna inne i telefonen byter steg, och den som tabbar dit får dem i bild', async ({ page }) => {
  await openPage(page)
  const tabs = page.getByRole('group', { name: 'Delar av Toli' }).getByRole('button')
  await expect(tabs.first()).toHaveAttribute('aria-pressed', 'true')

  // Flikarna syns inte förrän man har scrollat in i telefonen. Får en av dem fokus scrollas sidan dit.
  await tabs.first().focus()
  const inside = () => page.evaluate(() => Number(document.querySelector<HTMLElement>('.hero')!.style.getPropertyValue('--inside')))
  await expect.poll(inside).toBeGreaterThanOrEqual(1)

  const last = tabs.last()
  await last.click()
  await expect(last).toHaveAttribute('aria-pressed', 'true')
  await expect(tabs.first()).toHaveAttribute('aria-pressed', 'false')
})
