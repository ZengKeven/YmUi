<!-- @fallthroughAttributes true -->
<script setup lang="ts" vapor>
import { computed } from 'vue'
import { cssLength } from '../length'
import { positiveIntegerOr } from '../integer'
import descriptionsProps, { defaultColumn } from './props'

defineOptions({ name: 'YmDescriptions' })
const props = defineProps(descriptionsProps)
defineSlots<{ default?: () => unknown }>()

const labelWidth = computed(() => cssLength(props.labelWidth, 0))
</script>

<template>
  <dl class="ym-descriptions" :data-size="props.size" :style="{
    '--ym-descriptions-requested': positiveIntegerOr(props.column, defaultColumn),
    '--ym-descriptions-label-width': labelWidth,
  }">
    <slot />
  </dl>
</template>
