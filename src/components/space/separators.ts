import { shallowRef, watch, type Ref } from 'vue'

interface Separator {
  id: number
  host: HTMLSpanElement
  before: ChildNode
  after: ChildNode
}

// Vapor 的条件和循环直接更新 DOM。在实际子项前放置分隔插槽的挂载点，保留子项的节点和组件状态。
export function useSpaceSeparators(
  root: Readonly<Ref<HTMLElement | null>>,
  enabled: () => boolean,
  layout: () => { wrap: boolean; align?: string; gap: unknown },
) {
  const separators = shallowRef<Separator[]>([])
  let nextId = 0
  watch([root, enabled], ([container, show], _, onCleanup) => {
    if (!container || !show) return
    const hosts = new WeakSet<Node>()
    const byItem = new Map<ChildNode, Separator>()

    function sync(parent: HTMLElement) {
      const items = Array.from(parent.childNodes).filter(node =>
        !hosts.has(node) && (node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE && node.textContent?.trim())),
      )
      const followingItems = new Set(items.slice(1))
      for (const [item, separator] of byItem) {
        if (!followingItems.has(item)) {
          separator.host.remove()
          byItem.delete(item)
        }
      }
      for (let i = 1; i < items.length; i++) {
        const item = items[i]
        let separator = byItem.get(item)
        if (!separator) {
          const host = parent.ownerDocument.createElement('span')
          host.className = 'ym-space__separator'
          hosts.add(host)
          separator = { id: nextId++, host, before: items[i - 1], after: item }
          byItem.set(item, separator)
        } else {
          separator.before = items[i - 1]
        }
        if (separator.host.nextSibling !== item) parent.insertBefore(separator.host, item)
      }
      separators.value = [...byItem.values()]
    }

    const observer = new MutationObserver(records => {
      if (records.some(record => record.target === container ||
        (record.type === 'characterData' && record.target.parentNode === container))) sync(container)
    })
    sync(container)
    observer.observe(container, { childList: true, characterData: true, subtree: true })
    onCleanup(() => {
      observer.disconnect()
      for (const { host } of byItem.values()) host.remove()
      separators.value = []
    })
  }, { flush: 'post', immediate: true })
  watch([root, separators, layout], ([parent, entries, { wrap }], _, onCleanup) => {
    if (!parent || !wrap || entries.length === 0) return
    onCleanup(placeWrappedSeparators(parent, entries))
  }, { flush: 'post' })
  return separators
}

// 让实际子项决定换行，分隔符在两项之间的空隙定位。隐藏分隔符不会引起重新折行。
function placeWrappedSeparators(parent: HTMLElement, entries: Separator[]) {
  const range = parent.ownerDocument.createRange()
  function bounds(node: ChildNode) {
    if (node instanceof Element) return node.getBoundingClientRect()
    range.selectNodeContents(node)
    return range.getBoundingClientRect()
  }

  function position() {
    const width = Math.max(...entries.map(({ host }) => host.offsetWidth))
    const value = width + 'px'
    if (parent.style.getPropertyValue('--ym-separator-width') !== value) {
      parent.style.setProperty('--ym-separator-width', value)
    }
    const box = parent.getBoundingClientRect()
    const rtl = getComputedStyle(parent).direction === 'rtl'
    const pairs = entries.map(({ host, before, after }) => ({ host, a: bounds(before), b: bounds(after) }))
    for (const { host, a, b } of pairs) {
      if (Math.max(a.top, b.top) >= Math.min(a.bottom, b.bottom)) {
        host.style.visibility = 'hidden'
        continue
      }
      const x = rtl ? (a.left + b.right) / 2 : (a.right + b.left) / 2
      const y = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2
      host.style.left = x - box.left - parent.clientLeft + parent.scrollLeft + 'px'
      host.style.top = y - box.top - parent.clientTop + parent.scrollTop + 'px'
      host.style.visibility = 'visible'
    }
  }

  let frame = 0
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(position)
  })
  observer.observe(parent)
  for (const item of Array.from(parent.children)) observer.observe(item)
  position()
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    parent.style.removeProperty('--ym-separator-width')
    for (const { host } of entries) host.removeAttribute('style')
  }
}
