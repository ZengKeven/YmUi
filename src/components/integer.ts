export function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

export function positiveIntegerOr(value: unknown, fallback: number) {
  return isPositiveSafeInteger(value) ? value : fallback
}

export function isNonNegativeSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

export function isDecimalPlaces(value: unknown): value is number {
  return isNonNegativeInteger(value) && value <= 20
}
