import { expect, test } from '@playwright/test'

for (const width of [1440, 360]) {
  test('purchase order filtering, receipt retry and attachment readback at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 640 : 900 })
    await page.goto('/tests/fixture/orders.html')
    const warehouse = page.getByRole('combobox', { name: '仓库筛选' })
    const search = page.getByRole('button', { name: '查询' })
    await expect(page.getByText('共 36 条 · 第 1 页')).toBeVisible()
    await warehouse.click()
    await page.getByRole('option', { name: '杭州仓' }).click()
    await search.click()
    await expect(page.getByText('共 12 条 · 第 1 页')).toBeVisible()
    const next = page.getByRole('button', { name: '下一页' })
    expect((await next.boundingBox())!.width).toBeGreaterThanOrEqual(24)
    await next.click()
    const pageNumber = page.getByText('共 12 条 · 第 2 页')
    await expect(pageNumber).toBeVisible()
    const edit = page.getByRole('button', { name: '编辑 PO-260016' })
    await edit.click()

    const dialog = page.getByRole('dialog', { name: '收货信息 · PO-260016' })
    const contact = dialog.getByRole('textbox', { name: '收货人' })
    const note = dialog.getByRole('textbox', { name: '收货备注' })
    const save = dialog.getByRole('button', { name: '保存' })
    await contact.fill('')
    await save.press('Enter')
    await expect(dialog.getByText('请填写收货人')).toBeVisible()
    await contact.fill('林予')
    await note.fill('复核入库回执')
    const name = '华东区域采购交接记录与签收回执-2026-12-18-最终确认版本.csv'
    const dataTransfer = await page.evaluateHandle(filename => {
      const data = new DataTransfer()
      data.items.add(new File(['order,qty\n260016,12'], filename, { type: 'text/csv' }))
      return data
    }, name)
    await dialog.locator('.ym-upload').dispatchEvent('drop', { dataTransfer })
    await dataTransfer.dispose()
    const remove = dialog.getByRole('button', { name: '删除 ' + name })
    await expect(dialog.locator('.ym-upload__item')).toHaveAttribute('data-status', 'success')
    await save.click()
    await expect(dialog.getByRole('alert')).toHaveText('保存失败，请重试。')
    await expect(contact).toHaveValue('林予')
    await expect(note).toHaveValue('复核入库回执')
    await expect(remove).toBeVisible()
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    await save.press('Enter')
    await expect(edit).toBeFocused()
    await expect(page.getByText('已保存 PO-260016 · 林予 · 附件 1 份')).toBeVisible()
    await expect(warehouse).toHaveValue('杭州仓')
    await expect(pageNumber).toBeVisible()
    await edit.press('Enter')
    await expect(contact).toHaveValue('林予')
    await expect(note).toHaveValue('复核入库回执')
    await expect(remove).toBeVisible()
    const filename = dialog.locator('.ym-upload__name')
    await expect(filename).toHaveText(name)
    // 弹窗允许长文本任意断行，文件名省略后仍应能在同一行看到完整后缀。
    const suffix = await filename.evaluate(el => {
      const range = document.createRange()
      range.selectNodeContents(el)
      range.setStartAfter(el.firstElementChild!)
      return {
        text: range.toString(),
        lines: range.getClientRects().length,
        visible: range.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1,
      }
    })
    expect(suffix).toEqual({ text: '.csv', lines: 1, visible: true })
    await dialog.getByRole('button', { name: '取消' }).click()
    await expect(edit).toBeFocused()

    await page.getByRole('textbox', { name: '订单搜索' }).fill('PO-999999')
    await search.click()
    await expect(page.getByText('共 0 条 · 第 1 页')).toBeVisible()
    await expect(page.getByText('没有匹配项')).toBeVisible()
    await page.getByRole('button', { name: '重置' }).click()
    await expect(page.getByText('共 36 条 · 第 1 页')).toBeVisible()
    await expect(warehouse).toHaveValue('全部')
    await expect(page.getByRole('button', { name: '编辑 PO-260001' })).toBeVisible()
  })
}
