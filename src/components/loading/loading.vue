<!-- @fallthroughAttributes true -->
<script setup lang="ts" vapor>
import { computed, ref, shallowRef, useTemplateRef, watch, watchPostEffect, type CSSProperties } from 'vue'
import { observeTheme, resolveTarget } from '../attachment'
import { YmIcon } from '../icon'
import loadingProps from './props'

defineOptions({ name: 'YmLoading' })
const props = defineProps(loadingProps)
const slots = defineSlots<{ default?: () => unknown }>()
const origin = useTemplateRef<HTMLElement>('origin')
const visible = ref(false)
const wrapped = computed(() => !props.fullscreen && Boolean(slots.default || props.default || props.content))

watch([() => props.loading, () => props.delay], ([loading, delay], _, onCleanup) => {
  const delayed = loading && delay > 0
  visible.value = loading && !delayed
  if (delayed) {
    const timer = setTimeout(() => { visible.value = true }, delay)
    onCleanup(() => clearTimeout(timer))
  }
}, { immediate: true })

const target = computed(() => {
  if (!visible.value || !origin.value || wrapped.value) return null
  const doc = origin.value.ownerDocument
  const attach = props.attach
  if (!attach) return props.fullscreen ? doc.body : null
  const node = resolveTarget(attach, origin.value)
  return node && 'documentElement' in node ? node.body : node
})

// 外部挂载点可能位于另一个 Provider 下，使用源位置的字体、图标尺寸、圆角与配色。
const portalStyle = shallowRef<CSSProperties>()
watchPostEffect(onCleanup => {
  const source = origin.value
  if (!source || !target.value) {
    portalStyle.value = undefined
    return
  }
  onCleanup(observeTheme(source, () => {
    const style = (source.ownerDocument.defaultView ?? window).getComputedStyle(source)
    portalStyle.value = {
      colorScheme: style.colorScheme,
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      '--ym-loading-size': style.getPropertyValue('--ym-loading-size').trim() ||
        style.getPropertyValue('--ym-icon-size').trim() || '1em',
      '--ym-radius': style.getPropertyValue('--ym-radius'),
      '--ym-loading-parent-color': style.color,
      '--ym-color-primary': style.getPropertyValue('--ym-color-primary'),
      '--ym-color-surface': style.getPropertyValue('--ym-color-surface'),
    }
  }))
})
</script>

<template>
  <span
    ref="origin"
    class="ym-loading-origin"
    :class="{ 'ym-loading-origin--wrapped': wrapped }"
    :aria-busy="wrapped ? props.loading : undefined"
  >
    <slot><template v-if="wrapped">{{ props.default || props.content }}</template></slot>
    <Teleport :to="target ?? 'body'" :disabled="!target">
      <span
        v-if="visible"
        class="ym-loading"
        :class="{
          'ym-loading--inherit': props.inheritColor,
          'ym-loading--fullscreen': props.fullscreen,
          'ym-loading--attached': target && !props.fullscreen,
          'ym-loading--covered': wrapped,
          'ym-loading--overlay': props.fullscreen || (props.showOverlay && (wrapped || target)),
          'ym-loading--lock': props.fullscreen && props.preventScrollThrough,
        }"
        :style="[portalStyle, { zIndex: props.zIndex }]"
        role="status"
        :aria-label="props.text ? undefined : '加载中'"
      >
        <YmIcon v-if="props.indicator === true" class="ym-loading__spinner" name="loading"
          :size="props.size || 'var(--ym-loading-size, var(--ym-icon-size, 1em))'" />
        <template v-else-if="props.indicator">{{ props.indicator }}</template>
        <span v-if="props.text" class="ym-loading__text">{{ props.text }}</span>
      </span>
    </Teleport>
  </span>
</template>
