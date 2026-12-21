/** 只转换有限数值。最小值由调用者决定，偏移量允许负数。 */
export function pixelLength(value?: number | string, minimum = -Infinity) {
  if (value == null) return undefined
  const pixels = Number(value)
  return Number.isFinite(pixels) ? `${Math.max(minimum, pixels)}px` : undefined
}

/** 数字按像素处理，带单位的长度与 CSS 表达式交给浏览器。 */
export function cssLength(value?: number | string, minimum?: number) {
  const length = typeof value === 'string' ? value.trim() : value
  if (length === '') return undefined
  return pixelLength(length, minimum) ?? length
}
