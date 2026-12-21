type Target<T> = string | T | null | undefined

export function resolveTarget<T extends Element | Document>(
  attach: Target<T> | ((anchor: HTMLElement) => Target<T>),
  anchor: HTMLElement,
) {
  const target = typeof attach === 'function' ? attach(anchor) : attach
  return typeof target === 'string' ? anchor.ownerDocument.querySelector(target) : target ?? null
}

/** 主题既可来自祖先属性，也可来自源节点所在窗口的系统偏好。 */
export function observeTheme(source: HTMLElement, sync: () => void, attributeFilter?: string[]) {
  const view = source.ownerDocument.defaultView ?? window
  const observer = new view.MutationObserver(sync)
  for (let parent: Element | null = source; parent; parent = parent.parentElement) {
    observer.observe(parent, { attributes: true, attributeFilter })
  }
  const scheme = view.matchMedia('(prefers-color-scheme: dark)')
  scheme.addEventListener('change', sync)
  sync()
  return () => {
    observer.disconnect()
    scheme.removeEventListener('change', sync)
  }
}
