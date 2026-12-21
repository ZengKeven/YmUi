<script setup lang="ts" vapor>
import { computed, useTemplateRef } from 'vue'
import { isControlSize } from '../config-provider/size'
import spaceProps from './props'
import { useSpaceSeparators } from './separators'
import type { SpaceSize } from './types'

defineOptions({ name: 'YmSpace' })
const props = defineProps(spaceProps)
const slots = defineSlots<{ default?: () => unknown; separator?: () => unknown }>()
const root = useTemplateRef<HTMLDivElement>('root')
const wrapping = computed(() => props.breakLine && props.direction === 'horizontal')

function gapValue(size: SpaceSize) {
  if (typeof size === 'number') return `${size}px`
  return isControlSize(size) ? `var(--ym-space-${size})` : size
}
const gap = computed(() => {
  const size = props.size
  if (size == null) return undefined
  const [row, column] = typeof size === 'object' ? size : [size, size]
  return { rowGap: gapValue(row), '--ym-space-column': gapValue(column) }
})
const separators = useSpaceSeparators(root, () => Boolean(slots.separator || props.separator),
  () => ({ wrap: wrapping.value, align: props.align, gap: gap.value }))
</script>

<template>
  <div ref="root" class="ym-space" :data-direction="props.direction" :data-align="props.align"
    :class="{ 'ym-space--wrap': wrapping }" :style="gap">
    <slot />
    <Teleport v-for="separator in separators" :key="separator.id" :to="separator.host">
      <slot name="separator">{{ props.separator }}</slot>
    </Teleport>
  </div>
</template>
