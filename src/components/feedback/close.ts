/** 专用回调失败也要通知关闭。仅在两处都失败时合并异常。 */
export function runCloseCallbacks(specific: () => void, close: () => void) {
  const errors: unknown[] = []
  for (const callback of [specific, close]) {
    try {
      callback()
    } catch (error) {
      errors.push(error)
    }
  }
  if (errors.length === 1) throw errors[0]
  if (errors.length > 1) throw new AggregateError(errors, '关闭回调执行失败')
}
