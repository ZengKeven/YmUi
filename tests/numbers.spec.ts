import { expect, test } from '@playwright/test'
import { gridSpan } from '../src/components/grid'
import { isNonNegativeInteger, isNonNegativeSafeInteger, isPositiveSafeInteger, positiveIntegerOr } from '../src/components/integer'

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
