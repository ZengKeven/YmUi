import { expect, test, type Locator } from '@playwright/test'

// 让 Chromium 自己维护合成区，覆盖 keydown 后紧接原生 beforeinput 的顺序。
async function startCandidate(input: Locator) {
  const page = input.page()
  const session = await page.context().newCDPSession(page)
  await input.click()
  await session.send('Input.imeSetComposition', { text: 'cang', selectionStart: 4, selectionEnd: 4 })
  await expect(input).toHaveValue('cang')
  await input.press('ArrowDown')
  await input.press('Enter')
  await expect(input).toHaveValue('cang')

  return async () => {
    await session.send('Input.insertText', { text: '仓' })
    await session.detach()
    await expect(input).toHaveValue('仓')
  }
}

test('a candidate Enter does not publish the draft or submit the native form', async ({ page }) => {
  await page.goto('/tests/fixture/')
  const input = page.getByRole('textbox', { name: '账户别名', exact: true })
  const submissions = page.locator('#alias-submissions')
  const commit = await startCandidate(input)
  await expect(submissions).toHaveText('0')
  await expect(page.locator('#input-updates')).toHaveText('[]')
  await commit()
  await expect(page.locator('#input-updates')).toHaveText('["仓"]')
  await input.press('Enter')
  await expect(submissions).toHaveText('1')
  await expect(page.locator('#input-changes')).toHaveText('["仓"]')
})

test('a candidate Enter only inserts a newline after composition ends', async ({ page }) => {
  await page.goto('/tests/fixture/')
  const notes = page.getByRole('textbox', { name: '订单备注', exact: true })
  const commit = await startCandidate(notes)
  await expect(page.locator('#textarea-updates')).toHaveText('[]')
  await commit()
  await expect(page.locator('#textarea-updates')).toHaveText('["仓"]')
  await notes.press('Enter')
  await expect(notes).toHaveValue('仓\n')
})

for (const [name, output] of [['按名称筛选', '#select-searches'], ['区域多选', '#tree-searches']]) {
  test(name + ' searches once for the committed candidate and ignores composing navigation', async ({ page }) => {
    await page.goto('/tests/fixture/')
    const field = page.getByRole('combobox', { name })
    const commit = await startCandidate(field)
    await field.press('Escape')
    await expect(field).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator(output)).toHaveText('[]')
    await commit()
    await expect(page.locator(output)).toHaveText('["仓"]')
    await field.press('Escape')
    await expect(field).toHaveAttribute('aria-expanded', 'false')
  })
}

// 同时模拟标准组合标志和仅通过 229 表示候选输入的键盘事件。
function composing(target: Locator, key: string, legacy: boolean) {
  return target.evaluate((element, params) => {
    const event = new KeyboardEvent('keydown', {
      key: params.key, bubbles: true, cancelable: true, isComposing: !params.legacy, keyCode: params.legacy ? 229 : 0,
    })
    element.dispatchEvent(event)
    return event.defaultPrevented
  }, { key, legacy })
}

for (const [path, name] of [
  ['', '单选仓库'], ['', '键盘选仓'], ['date-picker.html', '收货日期'], ['time-picker.html', '提醒时间'],
]) {
  test(name + ' ignores composing navigation and Escape without closing an open popup', async ({ page }) => {
    await page.goto('/tests/fixture/' + path)
    const field = page.getByRole('combobox', { name })
    await field.focus()
    for (const legacy of [false, true]) {
      await composing(field, 'ArrowDown', legacy)
      await composing(field, 'Enter', legacy)
      await expect(field).toHaveAttribute('aria-expanded', 'false')
      await field.click()
      await expect(field).toHaveAttribute('aria-expanded', 'true')
      await composing(field, 'Escape', legacy)
      await expect(field).toHaveAttribute('aria-expanded', 'true')
      await field.press('Escape')
      await expect(field).toHaveAttribute('aria-expanded', 'false')
    }
  })
}

test('color editor waits for composition to finish before opening the panel', async ({ page }) => {
  await page.goto('/tests/fixture/color-picker.html')
  const field = page.locator('#picker').getByRole('textbox', { name: '颜色值' })
  await field.focus()
  for (const legacy of [false, true]) {
    await composing(field, 'Enter', legacy)
    await expect(field).toHaveAttribute('aria-expanded', 'false')
  }
  await field.press('Enter')
  await expect(field).toHaveAttribute('aria-expanded', 'true')
  const hex = page.locator('#picker').getByRole('textbox', { name: 'HEX' })
  await hex.fill('#00ff00')
  for (const legacy of [false, true]) await composing(hex, 'Enter', legacy)
  await expect(page.locator('#model')).toHaveText('#ff0000')
  await hex.press('Enter')
  await expect(page.locator('#model')).toHaveText('#00ff00')
})

test('dialog ignores composing Enter and suppresses native Escape', async ({ page }) => {
  await page.goto('/tests/fixture/dialog.html')
  await page.getByText('打开确认框').click()
  const dialog = page.getByRole('dialog')
  for (const legacy of [false, true]) {
    await composing(dialog, 'Enter', legacy)
    expect(await composing(dialog, 'Escape', legacy)).toBe(true)
    await expect(dialog).toBeVisible()
    await expect(page.locator('#events')).toBeEmpty()
  }
  await page.keyboard.press('Enter')
  await expect(page.locator('#events')).toHaveText('confirm')
})

test('numeric drafts and tree selections only commit after composition', async ({ page }) => {
  await page.goto('/tests/fixture/')
  const amount = page.getByRole('textbox', { name: '记账金额' })
  await amount.fill('3')
  for (const legacy of [false, true]) await composing(amount, 'Enter', legacy)
  await expect(page.locator('#amount-updates')).toHaveText('[]')
  await amount.press('Enter')
  await expect(page.locator('#amount-updates')).toHaveText('[3]')

  await page.goto('/tests/fixture/tree.html')
  const item = page.locator('#basic').getByRole('treeitem', { name: '水果', exact: true })
  await item.focus()
  for (const legacy of [false, true]) await composing(item, 'Enter', legacy)
  await expect(item).toHaveAttribute('aria-selected', 'false')
  await item.press('Enter')
  await expect(item).toHaveAttribute('aria-selected', 'true')
})
