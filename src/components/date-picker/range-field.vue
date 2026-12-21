<script setup lang="ts" vapor>
import { useTemplateRef } from 'vue'
import { YmIcon } from '../icon'
import { rangeInputAttrs, type Endpoint } from '../picker-input'
import type { DateRangeValue } from './types'

defineOptions({ name: 'YmDateRangeField', inheritAttrs: false })
const props = defineProps<{
  values: (string | null)[] | null
  committed: DateRangeValue | null
  active: Endpoint
  open: boolean
  dialogId: string
  placeholder?: string
  borderless?: boolean
  disabled?: boolean
  readonly?: boolean
  allowInput: boolean
  form?: string
}>()
const emit = defineEmits<{
  focusField: [endpoint: Endpoint]
  activate: [endpoint: Endpoint, event?: KeyboardEvent]
  edit: [endpoint: Endpoint, event: Event]
}>()
const endpoints = ['start', 'end'] as const
const inputs = useTemplateRef<HTMLInputElement[]>('inputs')

function click(event: MouseEvent) {
  if (props.disabled || props.readonly || !inputs.value) return
  const [start, end] = inputs.value
  const endpoint = event.target === start ? 'start' : event.target === end ? 'end' : props.active
  const input = endpoint === 'start' ? start : end
  input.focus()
  emit('activate', endpoint)
}
</script>

<template>
  <span aria-label="日期范围" v-bind="$attrs" :id="undefined" :tabindex="undefined" class="ym-input ym-date-picker__range-field" role="group"
    :data-open="props.open || undefined" :data-disabled="props.disabled || undefined"
    :data-borderless="props.borderless || undefined" @click.stop="click">
    <template v-for="(endpoint, side) in endpoints" :key="endpoint">
      <span v-if="side === 1" class="ym-date-picker__separator" aria-hidden="true">–</span>
      <input ref="inputs" v-bind="rangeInputAttrs($attrs, side, props.committed?.[side] ?? '')" class="ym-input__control" role="combobox" type="text"
        :readonly="props.readonly || !props.allowInput" :aria-label="side === 0 ? '开始日期' : '结束日期'"
        aria-haspopup="dialog" :aria-expanded="props.open" :aria-controls="props.open ? props.dialogId : undefined"
        :data-active="props.open && props.active === endpoint || undefined"
        :value="props.values?.[side] ?? ''"
        :placeholder="props.placeholder ?? '请选择日期'" :form="props.form" :disabled="props.disabled"
        @focus="emit('focusField', endpoint)" @keydown="emit('activate', endpoint, $event)"
        @input="emit('edit', endpoint, $event)" />
    </template>
    <YmIcon name="calendar" />
  </span>
</template>
