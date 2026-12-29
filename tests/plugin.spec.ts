import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixture/plugin.html')
})

test('the plugin registers only components and applies reactive options without a provider', async ({ page }) => {
  await expect(page.locator('#registration')).toHaveText('ok')
  const button = page.getByRole('button', { name: '应用设置' })
  await expect(button).toHaveCSS('height', '40px')
  await expect(button).toHaveCSS('border-radius', '8px')
  await expect(button).toHaveCSS('background-color', 'rgb(136, 187, 238)')
  await expect(button).toHaveCSS('color', 'rgb(17, 34, 51)')
  await expect(page.getByRole('button', { name: '显式尺寸' })).toHaveCSS('height', '32px')
  await page.getByRole('button', { name: '修改设置' }).click()
  await expect(button).toHaveCSS('height', '20px')
  await expect(button).toHaveCSS('border-radius', '4px')
  await expect(button).toHaveCSS('background-color', 'rgb(52, 86, 120)')
})

test('installing without options supports a single global ConfigProvider at the root', async ({ page }) => {
  await page.getByRole('button', { name: '改用根配置' }).click()
  const button = page.getByRole('button', { name: '根配置', exact: true })
  await expect(button).toHaveCSS('height', '24px')
  await expect(button).toHaveCSS('border-radius', '0px')
  await expect(button).toHaveCSS('background-color', 'rgb(68, 102, 136)')
})

test('unmount restores host defaults for an on-demand component in the same container', async ({ page }) => {
  await page.getByRole('button', { name: '改为按需挂载' }).click()
  await page.getByRole('button', { name: '修改设置' }).click()
  const button = page.getByRole('button', { name: '按需引入' })
  await expect(button).toHaveCSS('height', '32px')
  await expect(button).toHaveCSS('border-radius', '3px')
  await expect(button).toHaveCSS('background-color', 'rgb(0, 110, 255)')
})
