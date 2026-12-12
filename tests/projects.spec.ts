import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { openPage, scrollTo } from './support'

/**
 * Projekten: stora rutor som läggs på hög när man scrollar, bilderna i Reelbases ruta och
 * bladet om Zero som glider upp från dess ruta, med orben och bilderna ur programmet.
 */

const cards = (page: Page) => page.locator('.stack > .project')

/** Hur långt sidan ska scrollas för att en ruta just ska ha kommit på plats i högen. */
const arrival = (page: Page, index: number) =>
  page.evaluate((index) => {
    const stack = document.querySelector<HTMLElement>('.stack')!
    const all = [...stack.children] as HTMLElement[]
    const gap = parseFloat(getComputedStyle(stack).rowGap)
    let top = stack.getBoundingClientRect().top + window.scrollY
    for (const card of all.slice(0, index)) top += card.offsetHeight + gap
    return Math.round(top - parseFloat(getComputedStyle(all[index]).top))
  }, index)

/** Var varje ruta börjar i fönstret, och hur många som ligger ovanpå den. */
const pile = (page: Page) =>
  cards(page).evaluateAll((all) =>
    all.map((card) => ({
      top: Math.round(card.getBoundingClientRect().top),
      depth: Number(getComputedStyle(card).getPropertyValue('--depth')),
    })),
  )

/** Orben ritas med WebGL. Där det inte finns, som i en del webbläsare utan skärm, står bilden av den kvar. */
const hasWebGL = (page: Page) => page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl')))

/** Namnet på projektet i den ruta som syns mitt i fönstret. */
const onTop = (page: Page) =>
  page.evaluate(
    () =>
      document
        .elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
        ?.closest('.project')
        ?.querySelector('h3')?.textContent,
  )

test('rutorna läggs på hög när man scrollar, och de förras överkanter sticker fram', async ({ page }) => {
  await openPage(page)
  await expect(cards(page)).toHaveCount(4)

  // Den andra rutan har kommit upp över den första, som då ligger ett steg ner.
  await scrollTo(page, await arrival(page, 1))
  await expect.poll(async () => (await pile(page))[0].depth).toBeCloseTo(1, 1)
  expect(await onTop(page)).toBe('Zero')

  // Alla fyra ligger på hög: var och en börjar lite längre ner än den förra, och den sista överst.
  await scrollTo(page, await arrival(page, 3))
  await expect.poll(async () => (await pile(page))[0].depth).toBeCloseTo(3, 1)
  const rows = await pile(page)
  rows.forEach((row, index) => expect(row.depth, `ruta ${index + 1}`).toBeCloseTo(3 - index, 1))
  for (let index = 1; index < rows.length; index++) {
    const step = rows[index].top - rows[index - 1].top
    expect(step, `överkanten på ruta ${index}`).toBeGreaterThan(8)
    expect(step, `överkanten på ruta ${index}`).toBeLessThan(40)
  }
  expect(await onTop(page)).toBe('Tipsly')
  // Ingen ruta syns nedanför den som ligger överst. De under svarar annars inte på pekaren, så de
  // får göra det medan det kontrolleras vad som ligger i punkten strax under den översta.
  const below = await cards(page).evaluateAll((all) => {
    const pile = all as HTMLElement[]
    for (const card of pile) card.style.pointerEvents = 'auto'
    const bottom = pile[pile.length - 1].getBoundingClientRect().bottom
    const hit = document.elementFromPoint(window.innerWidth / 2, Math.min(bottom + 8, window.innerHeight - 2))
    for (const card of pile) card.style.removeProperty('pointer-events')
    return hit?.closest('.project')?.querySelector('h3')?.textContent ?? null
  })
  expect(below).toBeNull()
})

test('en ruta som lutar sig mot pekaren ligger kvar på sin plats i högen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Rutorna lutar sig bara mot en pekare som kan sväva')
  await openPage(page)
  await scrollTo(page, await arrival(page, 2))
  await expect.poll(() => onTop(page)).toBe('Reelbase')

  const card = cards(page).nth(2)
  const box = (await card.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.4)
  await expect(card).toHaveAttribute('data-tilting', '')
  // Rutorna ligger kvar i sin ordning, så att överkanten på den under inte lägger sig över den som lutar.
  const order = await cards(page).evaluateAll((all) => all.map((each) => Number(getComputedStyle(each).zIndex)))
  expect(order).toEqual([1, 2, 3, 4])
})

test('Reelbases ruta visar sidan i två fönster och en telefon', async ({ page }) => {
  await openPage(page)
  await scrollTo(page, await arrival(page, 2))
  const card = cards(page).filter({ has: page.getByRole('heading', { name: 'Reelbase', exact: true }) })

  // De tre bilderna har laddats i sin fulla storlek.
  const pictures = [
    { name: /statistiksida/, width: 1280 },
    { name: /startsida/, width: 1280 },
    { name: /på en telefon/, width: 480 },
  ]
  for (const { name, width } of pictures) {
    const picture = card.getByRole('img', { name })
    await expect(picture).toBeVisible()
    await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBe(width)
  }

  // Fönstren och telefonen ryms i rutan när de har glidit ut på sina platser.
  await expect
    .poll(() =>
      card.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return [...element.querySelectorAll('.shots__window, .shots__phone')].every((frame) => {
          const each = frame.getBoundingClientRect()
          return each.left >= box.left && each.right <= box.right && each.top >= box.top && each.bottom <= box.bottom
        })
      }),
    )
    .toBe(true)
})

test('den som går bakåt med tangentbordet till en ruta som ligger under får fram den', async ({ page }) => {
  await openPage(page)
  await scrollTo(page, await arrival(page, 3))
  await expect.poll(() => onTop(page)).toBe('Tipsly')

  // Länken står i Reelbases ruta, som nu ligger under Tipsly.
  const link = page.getByRole('link', { name: /Öppna sidan/ })
  await link.focus()
  await expect
    .poll(() =>
      link.evaluate((element) => {
        const box = element.getBoundingClientRect()
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
        return element === hit || element.contains(hit)
      }),
    )
    .toBe(true)
  expect(await onTop(page)).toBe('Reelbase')
})

test('bladet om Zero öppnas med tangentbordet från rutans knapp, och Escape stänger det', async ({ page }) => {
  await openPage(page)
  const more = page.getByRole('button', { name: 'Visa detaljer om Zero' })
  await more.focus()
  await page.keyboard.press('Enter')

  const sheet = page.getByRole('dialog', { name: 'Zero' })
  await expect(sheet).toBeVisible()
  await expect(more).toHaveAttribute('aria-expanded', 'true')
  // Fokus börjar på bladets rubrik, så att en skärmläsare läser upp vad som har öppnats.
  await expect(sheet.getByRole('heading', { name: 'Zero', exact: true })).toBeFocused()

  // Bilden av orben har laddats, och bladet har sina delar.
  const picture = sheet.getByRole('img', { name: /Zeros orb/ })
  await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBe(840)
  await expect(sheet.getByRole('heading', { name: 'Från röst till svar' })).toBeVisible()
  await expect(sheet.locator('.detail__steps').getByText('Lyssnar', { exact: true })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(more).toBeFocused()
})

test('ett tryck på scenen i Zeros ruta öppnar bladet, och krysset stänger det', async ({ page }) => {
  await openPage(page)
  const card = cards(page).filter({ has: page.getByRole('heading', { name: 'Zero', exact: true }) })
  await expect(card.getByRole('img', { name: /Zeros orb/ })).toBeVisible()
  // Orben ritas över bilden, så trycket görs på scenen de står på.
  await card.locator('.project__stage').click()

  const sheet = page.getByRole('dialog', { name: 'Zero' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Stäng' }).click()
  await expect(sheet).toBeHidden()
})

test('bladet om Zero visar bilder ur programmet och hur det är byggt', async ({ page }) => {
  await openPage(page)
  await page.getByRole('button', { name: 'Visa detaljer om Zero' }).click()
  const sheet = page.getByRole('dialog', { name: 'Zero' })
  await expect(sheet).toBeVisible()

  await expect(sheet.getByRole('heading', { name: 'Det han visar' })).toBeVisible()
  for (const name of [/^Zeros jordglob/, /^Saturnus/, /^Zeros stjärnkarta/]) {
    const picture = sheet.getByRole('img', { name })
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBe(1600)
  }
  await expect(sheet.getByRole('heading', { name: 'Så är det byggt' })).toBeVisible()
  await expect(sheet.locator('.detail__build > li')).toHaveCount(8)

  // Ingenting på bladet är bredare än bladet.
  const tooWide = await sheet.evaluate((dialog) =>
    [dialog, ...dialog.querySelectorAll('*')].some((element) => element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0),
  )
  expect(tooWide).toBe(false)
})

test('orben på bladet ritas levande, och knapparna under den byter vad Zero gör', async ({ page }) => {
  await openPage(page)
  test.skip(!(await hasWebGL(page)), 'Utan WebGL står bilden av orben kvar')
  await page.getByRole('button', { name: 'Visa detaljer om Zero' }).click()
  const sheet = page.getByRole('dialog', { name: 'Zero' })

  // Knapparna kommer fram när orben har ritat sin första bild.
  const states = sheet.getByRole('group', { name: 'Vad Zero gör' })
  await expect(states).toBeVisible()
  await expect(sheet.locator('.orb')).toHaveAttribute('data-live', '')
  await expect(states.getByRole('button', { name: 'Vilar' })).toHaveAttribute('aria-pressed', 'true')

  await states.getByRole('button', { name: 'Pratar' }).click()
  await expect(states.getByRole('button', { name: 'Pratar' })).toHaveAttribute('aria-pressed', 'true')
  await expect(states.getByRole('button', { name: 'Vilar' })).toHaveAttribute('aria-pressed', 'false')
  // Knapparna hör till bladet: ett tryck på dem stänger det inte.
  await expect(sheet).toBeVisible()
})

test.describe('med mindre rörelse', () => {
  test.use({ reducedMotion: 'reduce' })

  test('orben står still som en bild, utan knappar', async ({ page }) => {
    await openPage(page)
    await page.getByRole('button', { name: 'Visa detaljer om Zero' }).click()
    const sheet = page.getByRole('dialog', { name: 'Zero' })
    const picture = sheet.getByRole('img', { name: /Zeros orb/ })
    await expect(picture).toBeVisible()
    await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBe(840)
    await expect(sheet.locator('.orb')).not.toHaveAttribute('data-live')
    await expect(sheet.getByRole('group', { name: 'Vad Zero gör' })).toHaveCount(0)
  })

  test('rutorna ligger efter varandra, utan hög', async ({ page }) => {
    await openPage(page)
    const boxes = await cards(page).evaluateAll((all) =>
      all.map((card) => {
        const box = card.getBoundingClientRect()
        return { position: getComputedStyle(card).position, top: box.top + window.scrollY, bottom: box.bottom + window.scrollY }
      }),
    )
    expect(boxes.map((box) => box.position)).toEqual(['relative', 'relative', 'relative', 'relative'])
    for (let index = 1; index < boxes.length; index++) expect(boxes[index].top).toBeGreaterThanOrEqual(boxes[index - 1].bottom)

    // Också längst ner i delen står var och en kvar på sin plats.
    await scrollTo(page, Math.round(boxes[3].top - 100))
    expect(await onTop(page)).toBe('Tipsly')
    const after = await cards(page).evaluateAll((all) => all.map((card) => card.getBoundingClientRect().top + window.scrollY))
    after.forEach((top, index) => expect(top).toBeCloseTo(boxes[index].top, 0))
  })
})
