import { onBeforeUnmount, watch, type Ref } from 'vue'
import { isComposingKey } from '../keyboard'
import type { DrawerPlacement } from './types'

const layers = new Set<HTMLDialogElement>()
const offsets = {
  left: '-100% 0', right: '100% 0', top: '0 -100%', bottom: '0 100%',
}

function motion(element: HTMLElement) {
  const reduce = element.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches
  return { duration: reduce ? 0 : 220, easing: 'cubic-bezier(.2, .7, .2, 1)' }
}

// 局部抽屉要给同级内容留出重新排版的空间，视口抽屉则平移原有页面。
export function pushContent(panel: HTMLElement, placement: DrawerPlacement, local: boolean) {
  const host = panel.closest('.ym-drawer__theme')?.parentElement
  if (!host) return () => {}
  const siblings = Array.from(host.children).filter(el => !el.matches('.ym-drawer__theme, [hidden]'))
  const options = motion(panel)
  const animations = siblings.map(el => el.animate([], { ...options, fill: 'forwards', composite: 'add' }))
  const margin = { left: 'marginLeft', right: 'marginRight', top: 'marginTop', bottom: 'marginBottom' }[placement]
  function sync() {
    const horizontal = placement === 'left' || placement === 'right'
    const size = horizontal ? panel.offsetWidth : panel.offsetHeight
    const shift = (placement === 'right' || placement === 'bottom' ? -size : size) + 'px'
    const frames = local
      ? [{ [margin]: '0px' }, { [margin]: size + 'px' }]
      : [{ translate: '0px' }, { translate: horizontal ? shift : '0px ' + shift }]
    for (const animation of animations) {
      const effect = animation.effect as KeyframeEffect
      effect.setKeyframes(frames)
    }
  }
  sync()
  const observer = new ResizeObserver(sync)
  observer.observe(panel)
  return () => {
    observer.disconnect()
    for (const animation of animations) {
      if (!options.duration) animation.cancel()
      else {
        animation.onfinish = () => animation.cancel()
        animation.reverse()
      }
    }
  }
}

export function useDrawerLayer(
  root: Readonly<Ref<HTMLDialogElement | null>>,
  visible: Readonly<Ref<boolean>>,
  modal: Readonly<Ref<boolean>>,
  attachment: Readonly<Ref<Element | null>>,
  placement: () => DrawerPlacement,
  escape: (e: KeyboardEvent) => void,
  afterClose: () => void,
) {
  let opener: Element | null = null

  function keydown(e: KeyboardEvent) {
    const element = root.value
    if (!element || e.key !== 'Escape' || e.defaultPrevented) return
    const doc = element.ownerDocument
    if (Array.from(layers).filter(layer => layer.ownerDocument === doc).at(-1) !== element) return
    const activeModal = doc.activeElement?.closest('dialog:modal')
    if (activeModal && !activeModal.contains(element)) return
    // 内层 Popup 有机会先在 document 上消费 Esc。禁止浏览器另行关闭受控的 dialog。
    e.preventDefault()
    if (visible.value && !e.repeat && !isComposingKey(e)) escape(e)
  }

  function dismiss(element: HTMLDialogElement) {
    layers.delete(element)
    const doc = element.ownerDocument
    doc.defaultView?.removeEventListener('keydown', keydown)
    if (element.open) element.close()
    if (opener instanceof HTMLElement && opener.isConnected && doc.activeElement === doc.body) {
      opener.focus({ preventScroll: true })
    }
    opener = null
  }

  watch([root, visible, modal, attachment], ([element, open, isModal], _, onCleanup) => {
    if (!element) return
    if (!element.isConnected) {
      dismiss(element)
      if (!open) afterClose()
      return
    }
    const doc = element.ownerDocument
    if (open) {
      if (element.open && isModal === element.matches(':modal')) return
      if (!layers.has(element)) {
        opener = doc.activeElement
        layers.add(element)
        doc.defaultView?.addEventListener('keydown', keydown)
      }
      if (element.open) element.close()
      if (isModal) element.showModal()
      else element.show()
      const active = doc.activeElement
      if (!active?.hasAttribute('autofocus') && active?.closest('.ym-drawer__close, .ym-drawer__footer')) {
        const field = element.querySelector<HTMLElement>('.ym-drawer__body :is(input:not([type=hidden]), textarea, select):enabled')
        const target = field ?? element
        target.focus({ preventScroll: true })
      }
    } else if (!element.open) {
      afterClose()
      return
    }

    const finish = () => {
      if (!open && !visible.value) {
        dismiss(element)
        afterClose()
      }
    }
    const options = motion(element)
    if (!options.duration) return finish()
    const panel = element.querySelector<HTMLElement>('.ym-drawer__panel')!
    const mask = element.querySelector<HTMLElement>(':scope > .ym-drawer__mask')
    const outside = offsets[placement()]
    const slide = panel.animate({ translate: open ? [outside, '0px'] : ['0px', outside] }, options)
    const fade = mask?.animate({ opacity: open ? [0, 1] : [1, 0] }, options)
    slide.onfinish = finish
    onCleanup(() => { slide.cancel(); fade?.cancel() })
  }, { flush: 'post' })

  onBeforeUnmount(() => { if (root.value) dismiss(root.value) })
}
