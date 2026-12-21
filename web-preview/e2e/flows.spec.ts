import { expect, test } from '@playwright/test'
import path from 'node:path'

const shots = path.resolve('e2e/screenshots')

test.describe('SOLARA Phase 1 preview', () => {
  test('four tabs match the mockup content and key flows work', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('screen-home')).toBeVisible()
    await expect(page.getByText('SOLARA').first()).toBeVisible()
    await expect(page.getByText('Jeremy')).toBeVisible()
    await expect(page.getByText('Tap to Unlock')).toBeVisible()
    await expect(page.getByText('18 members in club')).toBeVisible()
    await page.locator('.phone').screenshot({ path: path.join(shots, '01-home.png') })

    await page.getByTestId('tap-unlock').click()
    await expect(page.getByTestId('overlay-nfc')).toBeVisible()
    await expect(page.getByText(/door is open|cached pass/i)).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: 'Done' }).click()

    await page.getByTestId('tab-book').click()
    await expect(page.getByTestId('screen-book')).toBeVisible()
    await expect(page.getByText('Sunlit Reformer Pilates')).toBeVisible()
    await expect(page.getByText('Contrast Therapy Circuit')).toBeVisible()
    await page.locator('.phone').screenshot({ path: path.join(shots, '02-book.png') })

    await page.getByTestId('reserve-massage').click()
    await page.getByTestId('confirm-reserve').click()
    await page.getByTestId('confirm-hold').click()
    await expect(page.getByTestId('toast')).toBeVisible()

    await page.getByTestId('tab-home').click()
    await page.getByTestId('quick-cafe').click()
    await page.getByTestId('add-Limestone Espresso').click()
    await page.getByTestId('open-bag').click()
    await page.getByTestId('place-order').click()
    await expect(page.getByText('Order received')).toBeVisible()
    await page.getByRole('button', { name: 'Done' }).click()

    await page.getByTestId('tab-passport').click()
    await expect(page.getByTestId('screen-passport')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Global Passport' })).toBeVisible()
    await expect(page.getByText('Travelling to Lisbon')).toBeVisible()
    await expect(page.getByText('Visitor Locker Reserved')).toBeVisible()
    await page.locator('.phone').screenshot({ path: path.join(shots, '03-passport.png') })

    await page.getByTestId('city-milan').click()
    await expect(page.getByRole('heading', { name: 'Milan Brera' }).first()).toBeVisible()
    await page.getByTestId('city-lisbon').click()

    await page.getByTestId('tab-hotels').click()
    await expect(page.getByTestId('screen-hotels')).toBeVisible()
    await expect(page.getByText('Cape Winelands')).toBeVisible()
    await expect(page.getByText('Comporta')).toBeVisible()
    await page.locator('.phone').screenshot({ path: path.join(shots, '04-hotels.png') })

    await page.getByTestId('hotel-cape-winelands').click()
    await page.getByTestId('book-stay').click()
    await expect(page.getByTestId('toast')).toContainText('Stay reserved')
  })

  test('demo switcher covers frozen key, occupancy, and tier', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('demo-status').selectOption('frozen')
    await expect(page.getByTestId('tap-unlock')).toHaveClass(/disabled/)
    await page.getByTestId('tap-unlock').click()
    await expect(page.getByRole('heading', { name: 'Concierge' })).toBeVisible()
    await page.getByRole('button', { name: 'Close' }).click()

    await page.getByTestId('demo-status').selectOption('active')
    await page.getByTestId('demo-occupancy').selectOption('busy')
    await expect(page.getByText('SOLARA Dubai · Busy · 52 members in club')).toBeVisible()
    await page.getByTestId('demo-tier').selectOption('founding_global')
    await page.getByTestId('tab-hotels').click()
    await expect(page.getByText('Member Rate · 20% Off')).toBeVisible()
  })
})
