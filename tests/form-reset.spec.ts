import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/fixture/form-reset.html')
})

test('field resets preserve the default source of each uncontrolled component', async ({ page }) => {
  const fields = page.locator('form#fields')
  const values = (name: string) => fields.evaluate((el, key) => new FormData(el).getAll(key), name)
  const initial = page.getByText('恢复初始值')
  await page.getByText('追加选项').click()
  await page.getByText('替换默认值').click()
  await initial.click()
  await expect(fields.getByRole('button', { name: '2026-01-11' })).toHaveAttribute('aria-pressed', 'true')
  await expect(fields.locator('.ym-upload__name')).toHaveText('新文件.png')
  await expect(fields.locator('.ym-image-upload__item')).toHaveAccessibleName('新文件.png')
  await expect.poll(() => values('date')).toEqual(['2026-01-10'])
  expect(await values('time')).toEqual(['09:00'])
  expect(await values('checks')).toEqual(['A'])
  expect(await values('list')).toEqual(['A', 'B'])
  expect(await values('tree')).toEqual(['A', 'B'])
  await page.getByText('清空已注册项').click()
  await expect(fields.locator('.ym-calendar [aria-pressed=true], .ym-upload__item, .ym-image-upload__item')).toHaveCount(0)
  for (const name of ['checks', 'tree', 'list']) expect(await values(name)).toEqual([])
  for (const name of ['date', 'time']) expect(await values(name)).toEqual([''])
  await initial.click()
  await expect.poll(() => values('tree')).toEqual(['A', 'B'])
})

test('only a non-cancelled native reset restores picker and selection values', async ({ page }) => {
  const form = page.locator('form#native')
  const values = () => form.evaluate(el => Object.fromEntries(new FormData(el)))
  const reset = form.getByText('原生重置')
  await form.getByRole('combobox', { name: '原生列表' }).click()
  await page.getByRole('option', { name: 'B', exact: true }).click()
  await form.getByRole('combobox', { name: '原生树' }).click()
  await page.getByRole('treeitem', { name: 'C', exact: true }).click()
  for (const [name, text] of [['原生日期', '2026-01-12'], ['原生时间', '11:00']]) {
    const field = form.getByRole('combobox', { name })
    await field.fill(text)
    await field.press('Enter')
  }
  const edited = { nativeList: 'B', nativeTree: 'C', nativeDate: '2026-01-12', nativeTime: '11:00' }
  await expect.poll(values).toMatchObject(edited)
  await reset.click()
  await expect.poll(values).toMatchObject(edited)
  await page.getByLabel('拦截原生重置').uncheck()
  await reset.click()
  await expect.poll(values).toMatchObject({ nativeList: 'A', nativeTree: 'A', nativeDate: '2026-01-10', nativeTime: '09:00' })
})

test('controlled radios respect acceptance and rejection while local groups reselect after reset', async ({ page }) => {
  const pick = (field: string, name: string) => page.locator('[data-name=' + field + ']').getByRole('radio', { name })
  await pick('accepted', 'B').check()
  await pick('rejected', 'B').click()
  await expect(pick('rejected', 'A')).toBeChecked()
  await expect(page.getByLabel('同名外部单选')).toBeChecked()
  const local = pick('local', 'A')
  await local.check()
  await page.getByText('恢复初始值').click()
  await expect(pick('accepted', 'A')).toBeChecked()
  await expect(local).not.toBeChecked()
  await local.check()
  await expect(page.locator('#updates')).toHaveText('update-A,local-A,update-A,local-A')
  const unconfirmed = pick('unconfirmed', 'B')
  await unconfirmed.click()
  await expect(page.locator('#updates')).toContainText('requested-B')
  await expect(unconfirmed).not.toBeChecked()
})

test('omitted, undefined and false defaultChecked all reset to unchecked', async ({ page }) => {
  const items = page.locator('[data-name=standalone] input')
  await expect(items).toHaveCount(6)
  for (const item of await items.all()) {
    await expect(item).not.toBeChecked()
    await item.check()
  }
  await page.getByText('恢复初始值').click()
  await expect(page.locator('[data-name=standalone] input:checked')).toHaveCount(0)
})
