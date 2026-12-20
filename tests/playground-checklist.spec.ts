import { expect, test, type Page } from '@playwright/test'

const transparent = 'rgba(0, 0, 0, 0)'
const primary = 'rgb(0, 110, 255)'
const success = 'rgb(10, 191, 91)'
const surface = 'rgb(255, 255, 255)'
const preview = (page: Page) => page.locator('.demo-canvas')
const toggle = (page: Page, name: string) => page.getByRole('switch', { name, exact: true })

test('BADGE-04 capped counts keep their text across shape and color changes', async ({ page }) => {
  await page.goto('/badge/')
  await page.getByLabel('徽标内容').selectOption('128')
  await page.getByLabel('封顶数值').selectOption('99')
  const mark = preview(page).locator('.ym-badge__mark')
  await page.getByLabel('徽标形状').selectOption('circle')
  await expect(mark).toHaveText('99+')
  await expect(mark).toHaveCSS('border-radius', '9999px')
  await page.getByLabel('徽标形状').selectOption('round')
  await expect(mark).toHaveCSS('border-radius', '6px')
  await page.getByLabel('徽标颜色').selectOption('var(--ym-color-success)')
  await expect(mark).toHaveCSS('background-color', success)
  await expect(mark).toHaveText('99+')
})

test('BUTTON-01 icon slot clicks increment the counter once each', async ({ page }) => {
  await page.goto('/button/')
  const add = page.getByRole('button', { name: '添加一次' })
  for (const count of [1, 2]) {
    await add.click()
    await expect(page.getByText('已点击 ' + count + ' 次', { exact: true })).toBeVisible()
  }
})

test('BUTTON-02 primary variants and ghost buttons retain distinct fills and borders', async ({ page }) => {
  await page.goto('/button/')
  await page.getByRole('combobox', { name: 'theme', exact: true }).selectOption('primary')
  const button = preview(page).getByRole('button', { name: '确定' })
  for (const [variant, fill, line, stroke] of [
    ['base', primary, transparent, 'solid'], ['outline', surface, primary, 'solid'],
    ['dashed', surface, primary, 'dashed'], ['text', transparent, transparent, 'solid'],
  ]) {
    await page.getByRole('combobox', { name: 'variant', exact: true }).selectOption(variant)
    await expect(button).toHaveCSS('background-color', fill)
    await expect(button).toHaveCSS('border-top-color', line)
    await expect(button).toHaveCSS('border-top-style', stroke)
  }
  await expect(page.getByRole('button', { name: '幽灵' })).toHaveCSS('background-color', transparent)
})

test('BUTTON-03 keyboard and pointer repeats share one native save while focus stays on the button', async ({ page }) => {
  await page.goto('/button/')
  const save = page.locator('#save-demo button[type="submit"]')
  await save.press('Enter')
  await expect(save).toHaveText('保存中')
  await expect(save).toBeFocused()
  const box = (await save.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.keyboard.press('Enter')
  await expect(save).toBeFocused()
  await expect(save).toHaveText('模拟保存')
  await expect(page.locator('#save-demo output')).toHaveText('已保存 1 次')
})

test('BUTTON-04 fixed shapes, sizes and full width respect the configured radius and row', async ({ page }) => {
  await page.goto('/button/')
  const section = page.locator('section.example-section').filter({ hasText: '尺寸与形状' })
  const sizes = section.locator('.example-row').first().getByRole('button')
  for (const [i, height] of [20, 24, 32, 40].entries()) {
    await expect(sizes.nth(i)).toHaveCSS('height', height + 'px')
  }
  const shapes = section.locator('.example-row').filter({ hasText: '形状' })
  for (const shape of ['rectangle', 'round', 'square', 'circle']) {
    const button = shapes.locator('[data-shape="' + shape + '"]')
    await expect(button).toHaveCSS('border-radius', ['circle', 'round'].includes(shape) ? '9999px' : '6px')
    const box = (await button.boundingBox())!
    if (['circle', 'square'].includes(shape)) expect(box.width).toBe(box.height)
    else expect(box.width).toBeGreaterThan(box.height)
  }
  const block = section.getByRole('button', { name: '占满容器宽度' })
  expect(await block.evaluate(el => (el as HTMLElement).offsetWidth === el.parentElement!.clientWidth)).toBe(true)
})

test('BUTTON-06 semantic fills remain keyboard accessible with a visible outline', async ({ page }) => {
  await page.goto('/button/')
  const button = preview(page).getByRole('button', { name: '确定' })
  for (const [theme, color] of [
    ['default', null], ['primary', primary], ['success', success],
    ['warning', 'rgb(255, 114, 0)'], ['danger', 'rgb(229, 69, 69)'],
  ] as const) {
    await page.getByRole('combobox', { name: 'theme', exact: true }).selectOption(theme)
    await page.mouse.move(0, 0)
    if (color) await expect(button).toHaveCSS('background-color', color)
    else await expect(button).toHaveCSS('color', 'rgb(35, 40, 49)')
  }
  await page.getByRole('button', { name: '复制代码' }).press('Tab')
  await expect(button).toBeFocused()
  await expect(button).toHaveCSS('outline-width', '2px')
  await expect(button).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(page.getByText('已点击 1 次')).toBeVisible()
})

test('IMAGE-02 the square frame preserves its dimensions across crop modes and corner masks', async ({ page }) => {
  await page.goto('/image/')
  const frame = preview(page).locator('.ym-image')
  const image = frame.getByRole('img', { name: '配送日历' })
  for (const fit of ['contain', 'cover']) {
    await page.getByLabel('填充方式').selectOption(fit)
    await expect(image).toHaveCSS('object-fit', fit)
    expect(await image.evaluate((el: HTMLImageElement) => el.naturalWidth > 0)).toBe(true)
  }
  for (const [shape, radius] of [['square', '0px'], ['circle', '50%']]) {
    await page.getByLabel('图片形状').selectOption(shape)
    await expect(frame).toHaveCSS('border-radius', radius)
    await expect(frame).toHaveCSS('width', '240px')
    await expect(frame).toHaveCSS('height', '240px')
  }
})

test('TAG-04 primary tags keep their text with four distinct border and fill combinations', async ({ page }) => {
  await page.goto('/tag/')
  await page.getByLabel('标签主题').selectOption('primary')
  await toggle(page, '显示图标').uncheck()
  const tag = preview(page).locator('.ym-tag').first()
  const text = await tag.innerText()
  let light = ''
  for (const variant of ['dark', 'light', 'outline', 'light-outline']) {
    await page.getByLabel('标签样式').selectOption(variant)
    await expect(tag).toHaveText(text)
    if (variant === 'light') {
      light = await tag.evaluate(el => getComputedStyle(el).backgroundColor)
      expect([primary, transparent]).not.toContain(light)
    }
    await expect(tag).toHaveCSS('background-color', variant === 'dark' ? primary : variant === 'outline' ? transparent : light)
    if (variant.endsWith('outline')) await expect(tag).not.toHaveCSS('border-top-color', transparent)
    else await expect(tag).toHaveCSS('border-top-color', transparent)
  }
})

test('DIALOG-03 center and top placement both restore the launch button', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/dialog/')
  const open = preview(page).getByRole('button', { name: '确认到货' })
  const dialog = page.getByRole('dialog', { name: '确认到货' })
  for (const placement of ['center', 'top']) {
    await page.getByLabel('弹出位置').selectOption(placement)
    await open.press('Enter')
    await expect(dialog).toBeVisible()
    const box = (await dialog.boundingBox())!
    if (placement === 'center') expect(box.y + box.height / 2).toBeCloseTo(450, 0)
    else expect(box.y + box.height / 2).toBeLessThan(400)
    await page.keyboard.press('Escape')
    await expect(open).toBeFocused()
    await expect(dialog).toBeHidden()
  }
})

test('LOADING-01 removing the indicator preserves the message until loading ends', async ({ page }) => {
  await page.goto('/loading/')
  const demo = preview(page)
  const spinner = demo.locator('.ym-loading__spinner')
  await toggle(page, 'loading').check()
  await page.getByRole('textbox', { name: 'text', exact: true }).fill('同步中')
  await expect(spinner).toBeVisible()
  await expect(demo).toHaveText('同步中')
  await toggle(page, 'indicator').uncheck()
  await expect(spinner).toBeHidden()
  await expect(demo.getByText('同步中')).toBeVisible()
  await toggle(page, 'loading').uncheck()
  await expect(demo.locator('.ym-loading')).toBeHidden()
})

test('TOOLTIP-03 a disabled delivery tip reopens when re-enabled', async ({ page }) => {
  await page.goto('/tooltip/')
  await page.getByLabel('触发方式').selectOption('click')
  const disabled = toggle(page, '禁用提示')
  const trigger = preview(page).getByRole('button', { name: '配送时效' })
  await disabled.check()
  await trigger.click()
  await expect(page.getByRole('tooltip')).toBeHidden()
  await disabled.uncheck()
  await trigger.click()
  await expect(page.getByRole('tooltip')).toHaveText('自发货日起 2 个工作日内送达。')
})

test('CONFIG-PROVIDER-04 document color changes preserve the live size and wording', async ({ page }) => {
  await page.goto('/config-provider/')
  await page.getByRole('combobox', { name: '显示模式' }).selectOption('auto')
  await page.getByLabel('默认尺寸').selectOption('large')
  const cancel = preview(page).getByRole('button', { name: '取消' })
  for (const colorScheme of ['light', 'dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme })
    const fill = colorScheme === 'dark' ? 'rgb(24, 27, 32)' : surface
    await expect(page.locator('.playground')).toHaveCSS('background-color', fill)
    await expect(cancel).toHaveCSS('background-color', fill)
    await expect(cancel).toHaveCSS('height', '40px')
    await expect(page.getByLabel('默认尺寸')).toHaveValue('large')
  }
})

test('CHECKBOX-04 success marks and mixed state survive disabled mouse and keyboard input', async ({ page }) => {
  await page.goto('/checkbox/')
  await page.getByLabel('复选框主题').selectOption('success')
  const all = preview(page).getByRole('checkbox', { name: '全选通知方式' })
  const first = preview(page).getByRole('checkbox', { name: '站内信' })
  const other = preview(page).getByRole('checkbox', { name: '短信' })
  for (const mark of [all, first]) await expect(mark).toHaveCSS('background-color', success)
  await toggle(page, '禁用').check()
  await expect(other).toBeDisabled()
  const box = (await other.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.getByRole('button', { name: '复制代码' }).press('Tab')
  await expect(page.getByLabel('复选框主题')).toBeFocused()
  await expect(all).toBeChecked({ indeterminate: true })
  await expect(first).toBeChecked()
  await expect(other).not.toBeChecked()
})

test('FORM-01 FORM-04 delivery validation, read-only grid spans and reset survive a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 920 })
  await page.goto('/form/')
  const form = preview(page).locator('form')
  const item = form.locator('.ym-form__item').first()
  const contact = form.getByRole('textbox', { name: '联系人' })
  const method = form.getByRole('combobox', { name: '配送方式' })
  const note = form.getByRole('textbox', { name: '配送备注' })
  const submit = form.getByRole('button', { name: '提交' })
  const draft = '请到杭州一号仓自提，并根据签收回执逐项核对商品和数量。'
  await expect(form).toHaveCSS('grid-template-columns', /^(\S+px ){2}\S+px$/)
  await submit.click()
  await expect(form.getByText('请填写联系人', { exact: true })).toBeVisible()
  await expect(form.getByText('请选择配送方式', { exact: true })).toBeVisible()
  await contact.fill('王琳')
  await method.click()
  await page.getByRole('option', { name: '自提', exact: true }).click()
  await note.fill(draft)
  await submit.click()
  await expect(preview(page).getByText('已提交')).toBeVisible()
  await page.getByLabel('每行列数').selectOption('4')
  await page.getByLabel('联系人占列').selectOption('2')
  await page.getByLabel('联系人占行').selectOption('2')
  await page.getByLabel('标签对齐').selectOption('top')
  await toggle(page, '只读表单').check()
  await contact.focus()
  for (const width of [1600, 320, 1600]) {
    await page.setViewportSize({ width, height: 820 })
    await expect(form).toHaveCSS('grid-template-columns', width === 320 ? /^\S+px$/ : /^(\S+px ){3}\S+px$/)
    await expect(item).toHaveCSS('grid-column-start', width === 320 ? 'span 1' : 'span 2')
    await expect(item).toHaveCSS('grid-row-start', 'span 2')
    const label = (await item.locator('.ym-form__label').boundingBox())!
    expect(label.y + label.height).toBeLessThanOrEqual((await contact.boundingBox())!.y)
    await expect(contact).toBeFocused()
    await expect(contact).not.toBeEditable()
    await expect(contact).toHaveValue('王琳')
    await expect(method).toHaveValue('自提')
    await expect(note).toHaveValue(draft)
  }
  await toggle(page, '只读表单').uncheck()
  await form.getByRole('button', { name: '重置' }).click()
  await expect(preview(page).getByText('已重置')).toBeVisible()
  for (const field of [contact, method, note]) await expect(field).toHaveValue('')
  await page.setViewportSize({ width: 360, height: 640 })
  await page.getByLabel('标签对齐').selectOption('right')
  await expect(form).toHaveCSS('grid-template-columns', /^\S+px$/)
  await expect.poll(() => form.locator('.ym-form__body').nth(1).evaluate(el => el.clientWidth)).toBeGreaterThanOrEqual(120)
  await submit.press('Enter')
  const errors = form.locator('.ym-form__message').filter({ hasText: /^请/ })
  await expect(errors).toHaveCount(2)
  for (const error of await errors.all()) {
    expect(await error.evaluate(el => el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1)).toBe(true)
  }
})

test('INPUT-NUMBER-03 a positive small amount remains borderless and left aligned on focus', async ({ page }) => {
  await page.goto('/input-number/')
  await page.getByLabel('输入框尺寸').selectOption('small')
  const input = page.getByLabel('调整金额', { exact: true })
  await input.fill('12.5')
  await input.press('Enter')
  await toggle(page, '无边框').check()
  await expect(input).toHaveCSS('text-align', 'right')
  await page.getByLabel('文本对齐').selectOption('left')
  await input.focus()
  await expect(input).toHaveCSS('text-align', 'left')
  await expect(input).toHaveValue('12.50')
  const frame = preview(page).locator('.ym-input-number')
  await expect(frame).toHaveCSS('height', '24px')
  await expect(frame).toHaveCSS('border-top-color', transparent)
  await expect(frame).toHaveCSS('box-shadow', 'none')
})

test('RADIO-03 vertical success choices freeze the selected method while disabled', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('/radio/')
  const group = page.getByRole('radiogroup', { name: '配送方式' })
  const delivery = group.getByRole('radio', { name: '快递配送' })
  const pickup = group.getByRole('radio', { name: '门店自提' })
  await page.getByLabel('排列方向').selectOption('vertical')
  await page.getByLabel('单选框主题').selectOption('success')
  await expect(delivery).toHaveCSS('background-color', success)
  const first = (await delivery.boundingBox())!
  const second = (await pickup.boundingBox())!
  expect(second.y).toBeGreaterThan(first.y + first.height)
  expect(second.x).toBeCloseTo(first.x, 0)
  await toggle(page, '整组禁用').check()
  await expect(pickup).toBeDisabled()
  await page.mouse.click(second.x + second.width / 2, second.y + second.height / 2)
  await expect(delivery).toBeChecked()
  await expect(pickup).not.toBeChecked()
})

test('RATE-01 half star preview does not commit and a second identical click clears it', async ({ page }) => {
  await page.goto('/rate/')
  await toggle(page, '允许半星').check()
  await toggle(page, '显示评语').check()
  await toggle(page, '允许清除').check()
  const rate = page.getByRole('slider', { name: '服务评分' })
  const star = rate.locator('.ym-rate__item').nth(2)
  const box = (await star.boundingBox())!
  const position = { x: box.width / 4, y: box.height / 2 }
  await star.hover({ position })
  await expect(rate).toContainText('预览 2.5 分')
  await expect(rate).toContainText('一般')
  await expect(rate).toHaveAttribute('aria-valuenow', '3.5')
  await star.click({ position })
  await expect(rate).toHaveAttribute('aria-valuenow', '2.5')
  await star.click({ position })
  await expect(rate).toHaveAttribute('aria-valuenow', '0')
  await expect(rate).toContainText('未评分')
})

test('TEXTAREA-02 bounded notes grow from two to five lines and shrink after deletion', async ({ page }) => {
  await page.goto('/textarea/')
  await page.getByLabel('文本框高度').selectOption('bounded')
  await page.getByLabel('字数限制').selectOption('none')
  const note = preview(page).getByRole('textbox', { name: '收货备注' })
  const lines = () => note.evaluate(el => {
    const style = getComputedStyle(el)
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
    return Math.round((el.clientHeight - padding) / parseFloat(style.lineHeight))
  })
  await note.fill('第一行')
  await expect.poll(lines).toBe(2)
  await note.fill(Array.from({ length: 10 }, (_, i) => String(i + 1)).join('\n'))
  await expect.poll(lines).toBe(5)
  expect(await note.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true)
  await note.fill('只剩一行')
  await expect.poll(lines).toBe(2)
  expect(await note.evaluate(el => el.scrollHeight === el.clientHeight)).toBe(true)
})

test('TIME-PICKER-04 a borderless picker commits its draft only on confirmation', async ({ page }) => {
  await page.goto('/time-picker/')
  const frame = preview(page).locator('.ym-time-picker__field')
  const trigger = page.getByRole('combobox', { name: '配送时间' })
  await expect(frame).not.toHaveCSS('border-top-color', transparent)
  await toggle(page, '无边框').check()
  await trigger.focus()
  await expect(frame).toHaveCSS('border-top-color', transparent)
  await trigger.click()
  const panel = page.getByRole('dialog', { name: '选择时间', exact: true })
  await expect(panel).toBeVisible()
  await expect(frame).toHaveCSS('border-top-color', transparent)
  const hour = panel.getByRole('listbox', { name: '小时' }).getByRole('option', { name: '10', exact: true })
  await hour.click()
  await expect(trigger).toHaveValue('10:30:15')
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(trigger).toHaveValue('09:30:15')
  await trigger.click()
  await hour.click()
  await panel.getByRole('button', { name: '确定' }).click()
  await expect(trigger).toHaveValue('10:30:15')
  await expect(panel).toBeHidden()
})

test('DROPDOWN-04 menu edges follow bottom left and top right placement', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1024 })
  await page.goto('/dropdown/')
  await page.getByLabel('触发方式').selectOption('click')
  const trigger = preview(page).getByRole('button', { name: '页签操作' })
  const overlay = page.locator('.ym-dropdown__panel')
  for (const placement of ['bottom-left', 'top-right']) {
    await page.getByLabel('菜单位置').selectOption(placement)
    await trigger.click()
    await expect(page.getByRole('menu')).toBeVisible()
    const anchor = (await trigger.boundingBox())!
    const menu = (await overlay.boundingBox())!
    if (placement === 'bottom-left') {
      expect(Math.abs(menu.x - anchor.x)).toBeLessThan(1)
      expect(menu.y).toBeGreaterThanOrEqual(anchor.y + anchor.height)
    } else {
      expect(Math.abs(menu.x + menu.width - anchor.x - anchor.width)).toBeLessThan(1)
      expect(menu.y + menu.height).toBeLessThanOrEqual(anchor.y)
    }
    await page.keyboard.press('Escape')
    await expect(overlay).toBeHidden()
  }
})

test('STEPS-02 reversing vertical dashed dots keeps the same completed and current stages', async ({ page }) => {
  await page.goto('/steps/')
  const list = preview(page).getByRole('list', { name: '步骤条' })
  await expect(list.locator('[aria-current="step"]')).toContainText('审核申请')
  await page.getByLabel('排列方向').selectOption('vertical')
  await page.getByLabel('显示顺序').selectOption('reverse')
  await page.getByLabel('步骤标记').selectOption('dot')
  await page.getByLabel('连接线').selectOption('dashed')
  await expect(list).toHaveCSS('flex-direction', 'column')
  await expect(list.getByRole('listitem')).toContainText(['确认入库', '审核申请', '提交申请'])
  await expect(list.locator('.ym-steps__marker--dot')).toHaveCount(3)
  await expect(list.locator('.ym-steps__connector').first()).toHaveCSS('border-left-style', 'dashed')
  await expect(list.locator('[aria-current="step"]')).toContainText('审核申请')
  await expect(list.locator('[data-status="finish"]')).toContainText('提交申请')
})

test('switching label alignment never paints squeezed controls between grid measurements', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/form/')
  await page.getByLabel('每行列数').selectOption('4')
  const form = preview(page).locator('form')
  await expect(form).toHaveCSS('grid-template-columns', /^\S+px$/)
  const widths = await page.getByLabel('标签对齐').evaluate(async (select: HTMLSelectElement) => {
    const delivery = document.querySelectorAll('.demo-canvas .ym-form__body')[1]
    select.value = 'right'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    const frames = []
    for (let i = 0; i < 4; i++) {
      await new Promise(requestAnimationFrame)
      frames.push(delivery.clientWidth)
    }
    return frames
  })
  expect(Math.min(...widths)).toBeGreaterThanOrEqual(120)
  await expect(form.locator('.ym-form__item').first()).toHaveAttribute('data-align', 'right')
})
