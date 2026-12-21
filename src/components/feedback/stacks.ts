import { createVaporApp, shallowReactive, type VaporComponent } from 'vue'

interface Stack<Entry> {
  host: HTMLElement
  entries: Entry[]
  unmount: () => void
}

/** 每种服务独立持有队列，只有同一文档、同一位置的条目共享挂载点。 */
export function createStacks<Entry>(className: string, component: VaporComponent) {
  const stacks = new Set<Stack<Entry>>()

  function getStack(doc: Document, placement: string) {
    for (const stack of stacks) {
      const { host } = stack
      if (host.ownerDocument === doc && host.dataset.placement === placement && host.isConnected) return stack
    }
    const host = doc.createElement('div')
    host.className = className
    host.dataset.placement = placement
    host.popover = 'manual'
    doc.body.append(host)
    host.showPopover()
    const entries = shallowReactive<Entry[]>([])
    const app = createVaporApp(component, { entries })
    app.mount(host)
    const stack = { host, entries, unmount: () => app.unmount() }
    stacks.add(stack)
    return stack
  }

  function release(stack: Stack<Entry>) {
    if (stack.entries.length) return
    stacks.delete(stack)
    stack.unmount()
    stack.host.remove()
  }

  function snapshot() {
    return [...stacks].flatMap(stack => stack.entries)
  }

  return { getStack, release, snapshot }
}

export function currentProvider(doc: Document) {
  const focused = doc.activeElement?.closest<HTMLElement>('[data-ym-provider]')
  if (focused) return focused
  const roots = doc.querySelectorAll<HTMLElement>('[data-ym-provider]:not([data-ym-provider] [data-ym-provider])')
  return roots.length === 1 ? roots[0] : undefined
}
