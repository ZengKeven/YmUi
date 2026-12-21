import { computed, onActivated, onDeactivated, onMounted, onScopeDispose, ref, watch, type ExtractPropTypes, type Ref } from 'vue'
import type swiperProps from './props'
import type { SwiperChangeSource } from './types'

function clampIndex(index: number, count: number) {
  if (count < 2 || !Number.isFinite(index)) return 0
  return Math.max(0, Math.min(Math.trunc(index), count - 1))
}

export function useSwiperPlayback(props: Readonly<ExtractPropTypes<typeof swiperProps>>, count: Readonly<Ref<number>>,
  notify: (index: number, source: SwiperChangeSource) => void) {
  const local = ref(props.current ?? props.defaultCurrent)
  const current = computed(() => clampIndex(props.current ?? local.value, count.value))
  const hovering = ref(false)
  const focused = ref(false)
  const active = ref(false)
  const hidden = ref(false)
  const reducedMotion = ref(false)
  const controlledRequest = ref(0)
  // 用户暂停独立于鼠标、焦点和页面可见性。手动翻页不会清除暂停。
  const paused = ref(false)
  const automatic = computed(() => props.autoplay && count.value > 1 &&
    Number.isFinite(props.interval) && props.interval > 0)
  const playing = computed(() => active.value && automatic.value && !paused.value &&
    !hidden.value && !reducedMotion.value && !focused.value &&
    !(props.stopOnHover && hovering.value) && (props.loop || current.value < count.value - 1))
  let timer: number | undefined
  let preference: MediaQueryList | undefined

  // 子项数量变化时保留合法位置，退出受控模式时沿用最后收到的页码。
  watch([count, () => props.current], ([length, value], [, previous]) => {
    local.value = clampIndex(value ?? previous ?? local.value, length)
  })

  function clearTimer() {
    if (timer !== undefined) window.clearTimeout(timer)
    timer = undefined
  }

  function schedule() {
    clearTimer()
    if (playing.value) {
      timer = window.setTimeout(() => {
        if (playing.value) step(1, 'autoplay')
      }, props.interval)
    }
  }

  function select(index: number, source: SwiperChangeSource) {
    const next = clampIndex(index, count.value)
    if (next === current.value) return
    // 受控父级可能拒绝切换。把请求与页码变化放在同一轮调度中，仍等待完整间隔。
    if (props.current === undefined) local.value = next
    else controlledRequest.value++
    notify(next, source)
  }

  function step(delta: number, source: SwiperChangeSource) {
    const length = count.value
    if (length < 2) return
    const next = current.value + delta
    select(props.loop ? ((next % length) + length) % length : next, source)
  }

  watch([playing, current, count, () => props.interval, controlledRequest], schedule)
  const syncVisibility = () => { hidden.value = document.hidden }
  const syncMotion = () => { reducedMotion.value = preference?.matches ?? false }
  onMounted(() => {
    preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    preference.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncVisibility)
    syncVisibility()
    syncMotion()
    active.value = true
  })
  onActivated(() => { active.value = true })
  onDeactivated(() => {
    active.value = false
    hovering.value = false
    focused.value = false
    clearTimer()
  })
  onScopeDispose(() => {
    active.value = false
    clearTimer()
    if (preference) {
      preference.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  })

  return { current, select, step, hovering, focused, playing, paused, automatic, reducedMotion }
}
