import { nextTick } from 'vue'

// 仅在用户关闭当前卡片时衔接焦点。自动超时、外部关闭和业务回调指定的焦点均保持不变。
export function restoreStackFocus(host: HTMLElement, index: number, selector: string, source?: HTMLElement) {
  const doc = host.ownerDocument
  const current = doc.activeElement
  if (!host.contains(current)) return
  nextTick(() => {
    if (doc.activeElement !== doc.body && doc.activeElement !== current) return
    const entries = Array.from(host.children)
    const candidates = [...entries.slice(index), ...entries.slice(0, index).reverse()]
    for (const card of candidates) {
      const close = card.querySelector<HTMLElement>(selector)
      if (close && close.isConnected) {
        close.focus()
        return
      }
    }
    if (source?.isConnected) source.focus()
  })
}
