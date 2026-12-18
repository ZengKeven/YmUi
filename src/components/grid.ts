export function isPositiveInteger(value: number) {
  return Number.isSafeInteger(value) && value > 0
}
