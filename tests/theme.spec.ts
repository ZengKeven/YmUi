import { expect, test, type Locator, type Page } from '@playwright/test'

test.use({ colorScheme: 'light' })
test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixture/theme.html')
})

async function checkTheme(page: Page, panel: Locator) {
  for (const colorScheme of ['light', 'dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme })
    const expected = colorScheme === 'dark' ? 'rgb(35, 40, 49)' : 'rgb(243, 245, 247)'
    await expect(page.locator('#source')).toHaveCSS('background-color', expected)
    await expect(panel).toHaveCSS('background-color', expected)
  }
}

for (const [name, selector] of [
  ['popup', '.ym-popup__trigger button'], ['tooltip', '.ym-tooltip__trigger button'],
  ['dropdown', '.ym-dropdown__trigger button'], ['date', '.ym-date-picker__trigger'],
  ['time', '.ym-time-picker__trigger'], ['select', '.ym-select__control'], ['color', '.ym-color-picker__trigger'],
]) {
  test(name + ' stays open and follows the source color scheme on body', async ({ page }) => {
    const trigger = name === 'popup' ? page.getByRole('button', { name: '浮层' }) : page.locator(selector).first()
    await trigger.click()
    const panel = page.locator('body > .ym-popup__panel:popover-open')
    await expect(panel).toBeVisible()
    await checkTheme(page, panel)
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
  })
}

test('dialog follows auto while keeping draft, focus and explicit modes', async ({ page }) => {
  const open = page.getByRole('button', { name: '对话框' })
  const panel = page.getByRole('dialog')
  const draft = page.getByLabel('备注')
  await open.click()
  await draft.fill('核验 PO-260016')
  await checkTheme(page, panel)
  await expect(draft).toBeFocused()
  await expect(draft).toHaveValue('核验 PO-260016')
  await page.keyboard.press('Escape')
  for (const mode of ['dark', 'light']) {
    await page.getByLabel('模式').selectOption(mode)
    await open.click()
    await page.emulateMedia({ colorScheme: mode === 'dark' ? 'light' : 'dark' })
    await expect(panel).toHaveCSS('background-color', mode === 'dark' ? 'rgb(35, 40, 49)' : 'rgb(243, 245, 247)')
    await page.keyboard.press('Escape')
  }
})

test('existing and new messages and notifications share the current palette until closed', async ({ page }) => {
  const add = page.getByRole('button', { name: '常驻提醒' })
  const items = page.locator('.ym-message, .ym-notification')
  await add.click()
  await expect(items).toHaveCount(2)
  await page.emulateMedia({ colorScheme: 'dark' })
  await add.click()
  await expect(items).toHaveCount(4)
  for (const item of await items.all()) await expect(item).toHaveCSS('background-color', 'rgb(35, 40, 49)')
  await page.emulateMedia({ colorScheme: 'light' })
  for (const item of await items.all()) await expect(item).toHaveCSS('background-color', 'rgb(243, 245, 247)')
  await page.getByRole('button', { name: '清空提醒' }).click()
  await expect(items).toHaveCount(0)
})

test('closing and reopening an attached panel releases each scheme subscription', async ({ page }) => {
  await page.evaluate(() => {
    const match = window.matchMedia.bind(window)
    const active = new Set<EventListenerOrEventListenerObject>()
    window.matchMedia = query => {
      const media = match(query)
      if (!query.includes('prefers-color-scheme')) return media
      const add = media.addEventListener.bind(media)
      const remove = media.removeEventListener.bind(media)
      media.addEventListener = (type, callback, options) => {
        active.add(callback)
        add(type, callback, options)
      }
      media.removeEventListener = (type, callback, options) => {
        active.delete(callback)
        remove(type, callback, options)
      }
      return media
    }
    Object.defineProperty(window, 'schemeSubscriptions', { get: () => active.size })
  })
  const count = () => page.evaluate(() => Reflect.get(window, 'schemeSubscriptions'))
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: '浮层' }).click()
    await expect.poll(count).toBe(1)
    await page.keyboard.press('Escape')
    await expect.poll(count).toBe(0)
  }
})
