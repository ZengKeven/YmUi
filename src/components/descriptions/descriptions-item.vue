<!-- @fallthroughAttributes true -->
<script setup lang="ts" vapor>
import { gridSpan } from '../grid'
import { descriptionsItemProps } from './props'

defineOptions({ name: 'YmDescriptionsItem' })
const props = defineProps(descriptionsItemProps)
defineSlots<{
  label?: () => unknown
  content?: () => unknown
  default?: () => unknown
}>()
</script>

<template>
  <div class="ym-descriptions__item" :style="{
    '--ym-descriptions-col-span': gridSpan(props.colSpan),
    gridRow: 'span ' + gridSpan(props.rowSpan),
  }">
    <dt class="ym-descriptions__label"><slot name="label">{{ props.label }}</slot></dt>
    <dd class="ym-descriptions__content"><slot name="content"><slot>{{ props.content }}</slot></slot></dd>
  </div>
</template>
