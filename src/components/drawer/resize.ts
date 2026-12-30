import { computed, onBeforeUnmount, ref, shallowRef, watch, type Ref } from 'vue'
import { isComposingKey } from '../keyboard'
import type { DrawerProps, DrawerSizeDragContext } from './types'

export function useDrawerResize(
  props: DrawerProps,
  visible: Readonly<Ref<boolean>>,
  panel: Readonly<Ref<HTMLElement | null>>,
  onEnd: (context: DrawerSizeDragContext) => void,
) {
  const draggedSize = ref<number>()
  const drag = shallowRef<{ handle: HTMLElement; id: number; origin: number; size: number; previous?: number }>()
  const dragging = computed(() => !!drag.value)
  const horizontal = computed(() => props.placement !== 'top' && props.placement !== 'bottom')
  const direction = computed(() => props.placement === 'left' || props.placement === 'top' ? 1 : -1)
  function position(e: PointerEvent) { return horizontal.value ? e.clientX : e.clientY }
  function measure(element: HTMLElement) { return horizontal.value ? element.offsetWidth : element.offsetHeight }

  function bounds(host: HTMLElement) {
    const limits = props.sizeDraggable && typeof props.sizeDraggable === 'object' ? props.sizeDraggable : {}
    const available = horizontal.value ? host.clientWidth : host.clientHeight
    const max = Math.max(0, Math.min(available, limits.max ?? available))
    const min = Math.min(max, Math.max(0, limits.min ?? 8))
    return { min, max }
  }

  // 百分比、容器变化和外部修改尺寸时，读屏数值与实际面板保持一致。
  const range = shallowRef<{ min: number; max: number; size: number }>()
  watch([panel, visible, horizontal, () => props.sizeDraggable], ([element, open, , enabled], _, onCleanup) => {
    const host = element?.parentElement
    if (!element || !host || !open || !enabled) return
    const sync = () => { range.value = { ...bounds(host), size: measure(element) } }
    const observer = new ResizeObserver(sync)
    observer.observe(host)
    observer.observe(element)
    sync()
    onCleanup(() => observer.disconnect())
  }, { flush: 'post' })

  function resize(value: number) {
    const host = panel.value?.parentElement
    if (!host || !visible.value || !props.sizeDraggable) return
    const { min, max } = bounds(host)
    draggedSize.value = Math.min(max, Math.max(min, Math.round(value)))
    return draggedSize.value
  }

  function start(e: PointerEvent) {
    if (!visible.value || !props.sizeDraggable || !panel.value || drag.value || !e.isPrimary || e.button !== 0) return
    const handle = e.currentTarget as HTMLElement
    handle.setPointerCapture(e.pointerId)
    drag.value = { handle, id: e.pointerId, origin: position(e), size: measure(panel.value), previous: draggedSize.value }
  }

  function cancel(e?: PointerEvent) {
    const current = drag.value
    if (!current || (e && current.id !== e.pointerId)) return
    drag.value = undefined
    draggedSize.value = current.previous
    if (current.handle.hasPointerCapture(current.id)) current.handle.releasePointerCapture(current.id)
  }

  function move(e: PointerEvent) {
    const current = drag.value
    if (!current || current.id !== e.pointerId) return
    if (!(e.buttons & 1)) return cancel(e)
    resize(current.size + direction.value * (position(e) - current.origin))
  }

  function end(e: PointerEvent) {
    const current = drag.value
    if (!current || current.id !== e.pointerId) return
    drag.value = undefined
    const size = resize(current.size + direction.value * (position(e) - current.origin))
    if (size !== undefined) onEnd({ e, size })
  }

  function keydown(e: KeyboardEvent) {
    if (!panel.value || drag.value || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isComposingKey(e)) return
    let value: number
    if (e.key === 'Home') value = 0
    else if (e.key === 'End') value = Infinity
    else if (e.key === (horizontal.value ? 'ArrowLeft' : 'ArrowUp')) value = measure(panel.value) - direction.value * 10
    else if (e.key === (horizontal.value ? 'ArrowRight' : 'ArrowDown')) value = measure(panel.value) + direction.value * 10
    else return
    const size = resize(value)
    if (size === undefined) return
    e.preventDefault()
    onEnd({ e, size })
  }

  watch([visible, panel, () => !!props.sizeDraggable], () => cancel())
  watch([() => props.size, () => props.placement], () => {
    cancel()
    draggedSize.value = undefined
  })
  onBeforeUnmount(cancel)
  return { draggedSize, dragging, horizontal, range, start, move, end, cancel, keydown }
}
