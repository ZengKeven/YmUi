import { computed, onMounted, ref, watchEffect } from 'vue'
import { runCloseCallbacks } from './close'

interface FeedbackEmit {
  (event: 'close-btn-click', context: { e: MouseEvent }): void
  (event: 'duration-end'): void
  (event: 'close', context: { trigger: 'close-click'; e: MouseEvent } | { trigger: 'duration-end' }): void
}

export function useFeedback(
  props: { duration: number; closeBtn: boolean | string },
  slots: { closeBtn?: () => unknown },
  emit: FeedbackEmit,
) {
  const visible = ref(true)
  const hovered = ref(false)
  const focused = ref(false)
  const iconOnly = computed(() => props.closeBtn === true && !slots.closeBtn)

  function close(e?: MouseEvent) {
    if (!visible.value) return
    visible.value = false
    runCloseCallbacks(() => {
      if (e) emit('close-btn-click', { e })
      else emit('duration-end')
    }, () => emit('close', e ? { trigger: 'close-click', e } : { trigger: 'duration-end' }))
  }

  function focusOut(event: FocusEvent) {
    focused.value = (event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)
  }

  onMounted(() => {
    watchEffect(onCleanup => {
      const duration = props.duration
      if (!visible.value || hovered.value || focused.value || !Number.isFinite(duration) || duration <= 0) return
      const timer = setTimeout(() => close(), duration)
      onCleanup(() => clearTimeout(timer))
    }, { flush: 'sync' })
  })
  return { visible, hovered, focused, iconOnly, close, focusOut }
}
