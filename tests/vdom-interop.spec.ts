import { expect, test } from '@playwright/test'

test('a VDOM parent exchanges slot props, v-model and clicks with global Vapor components', async ({ page }) => {
  await page.goto('/tests/fixture/vdom-interop.html')
  const delivery = page.getByRole('combobox', { name: '配送方式' })
  const selected = page.getByRole('option', { selected: true })
  await delivery.click()
  await expect(selected).toHaveText('普通配送（STD）已选')
  await page.getByRole('option', { name: '次日达（EXP）', exact: true }).click()
  await expect(page.locator('output')).toHaveText('express')
  await expect(delivery).toHaveValue('次日达')
  await delivery.click()
  await expect(selected).toHaveText('次日达（EXP）已选')
  await delivery.press('Escape')
  await page.getByRole('button', { name: '恢复普通配送' }).click()
  await expect(delivery).toHaveValue('普通配送')
})
