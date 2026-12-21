import type { CSSProperties } from 'vue'
import { observeTheme, resolveTarget } from '../attachment'
import type { PopupProps } from './types'

export function resolveAttachment(attach: PopupProps['attach'], anchor: HTMLElement): Element | null {
  const element = resolveTarget(attach, anchor)
  return element?.ownerDocument === anchor.ownerDocument && !anchor.contains(element) ? element : null
}

// 只在跨节点挂载期间观察触发器的祖先。复制已生效的变量，也涵盖父级局部覆盖。
export function inheritPopupTheme(anchor: HTMLElement, apply: (style: CSSProperties) => void) {
  return observeTheme(anchor, () => {
    const source = (anchor.ownerDocument.defaultView ?? window).getComputedStyle(anchor)
    const style: CSSProperties = { colorScheme: source.colorScheme, fontFamily: source.fontFamily,
      '--ym-icon-size': source.getPropertyValue('--ym-icon-size') || 'initial' }
    for (const key of source) {
      if (key.startsWith('--ym-')) style[key as `--${string}`] = source.getPropertyValue(key)
    }
    apply(style)
  })
}
