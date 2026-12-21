import { isPositiveSafeInteger, positiveIntegerOr } from './integer'

export const gridSpanProp = { type: Number, default: 1, validator: isPositiveSafeInteger }

export function gridSpan(value: unknown) {
  return positiveIntegerOr(value, gridSpanProp.default)
}
