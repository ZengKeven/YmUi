import { expect, test } from '@playwright/test'
import { reactive, computed } from 'vue'
import { validDate, validUrl } from '../src/components/form/formats'
import { getField } from '../src/components/form/validation'

test('year widths apply even in loose dates while only strict months and days enforce padding', () => {
  for (const strictMode of [true, false]) {
    for (const format of ['YY-M-D', 'YYYY-M-D']) {
      const year = format.startsWith('YYYY') ? '2024' : '24'
      const options = { strictMode, format }
      expect(validDate(year + '-2-29', options)).toBe(true)
      expect(validDate(year + '-02-09', options)).toBe(!strictMode)
      expect(validDate(year + '-2-30', options)).toBe(false)
      expect(validDate(year + '-002-9', options)).toBe(false)
      expect(validDate((year === '24' ? '2024' : '24') + '-2-9', options)).toBe(false)
    }
  }
  expect(validUrl('http://', true)).toBe(false)
  expect(validUrl('http://[', true)).toBe(false)
})

test('missing field paths stay reactive without reading inherited values', () => {
  const record = reactive<Record<string, unknown>>(Object.create({ inherited: 2 }))
  const field = computed(() => getField(record, 'profile.email'))
  expect(getField(record, 'inherited')).toBeUndefined()
  expect(field.value).toBeUndefined()
  record.profile = { email: 'nested' }
  expect(field.value).toBe('nested')
  record['profile.email'] = 'direct'
  expect(field.value).toBe('direct')
  delete record['profile.email']
  expect(field.value).toBe('nested')
})
