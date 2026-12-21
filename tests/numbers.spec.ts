import { expect, test } from '@playwright/test'
import { gridSpan } from '../src/components/grid'
import { createNumberFormat } from '../src/components/input-number/number'
import { isDecimalPlaces, isNonNegativeInteger, isNonNegativeSafeInteger, isPositiveSafeInteger, positiveIntegerOr } from '../src/components/integer'

test('grid spans, page sizes, ratings and length limits have different lower and upper bounds', () => {
  const unsafe = Number.MAX_SAFE_INTEGER + 1
  for (const value of [undefined, 0, -1, 1.5, '2', NaN, unsafe]) {
    expect(gridSpan(value)).toBe(1)
    expect(positiveIntegerOr(value, 2)).toBe(2)
    expect(positiveIntegerOr(value, 10)).toBe(10)
    expect(isNonNegativeSafeInteger(value)).toBe(value === 0)
    expect(isNonNegativeInteger(value)).toBe(value === 0 || value === unsafe)
  }
  expect(gridSpan(3)).toBe(3)
  expect([0, -1, '5', 10, 1.5, NaN, unsafe, 20].filter(isPositiveSafeInteger)).toEqual([10, 20])
})

test('precision is bounded and an unrepresentable interval keeps the nearer boundary', () => {
  for (const precision of [-1, 1.5, 21, NaN, Infinity]) {
    expect(isDecimalPlaces(precision)).toBe(false)
    const format = createNumberFormat(precision)
    expect(format.display(format.normalize(1.23))).toBe('1.23')
  }
  const whole = createNumberFormat(0)
  expect(whole.display(whole.normalize(-0.1))).toBe('-')
  expect(whole.display(null)).toBe('')
  expect(createNumberFormat(20).display(2)).toBe('2.' + '0'.repeat(20))
  const narrow = createNumberFormat(1, 1.21, 1.29)
  expect(narrow.display(narrow.normalize(1.22))).toBe('1.21')
  expect(narrow.display(narrow.normalize(1.28))).toBe('1.29')
})
