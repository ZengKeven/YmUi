<script setup lang="ts" vapor generic="Mode extends DatePickerMode = 'single'">
import { useFormControlState } from '../form/control-state'
import { onFormFieldReset } from '../form/field-reset'
import type { FormResetType } from '../form/types'
import { computed, nextTick, provide, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { YmButton } from '../button'
import { YmCalendar, type CalendarCell } from '../calendar'
import { parseDate } from '../calendar/dates'
import { calendarRangeKey, type CalendarRange } from '../calendar/range'
import { YmIcon } from '../icon'
import { YmInput } from '../input'
import { pickerInputText, selectPickerText, usePickerInput } from '../picker-input'
import { YmPopup } from '../popup'
import pickerProps from './props'
import RangeField from './range-field.vue'
import RangePanel from './range-panel.vue'
import type { DatePickerMode, DatePickerValue, DateRangePresets, DateRangeValue } from './types'

defineOptions({ name: 'YmDatePicker', inheritAttrs: false })
const props = defineProps(pickerProps)
const { disabled, nativeDisabled, readOnly } = useFormControlState(props, 'choice')
const emit = defineEmits<{
  'update:modelValue': [value: DatePickerValue<Mode>]
  change: [value: DatePickerValue<Mode>]
}>()
defineSlots<{ cell?: (cell: CalendarCell) => unknown }>()

const initial = Array.isArray(props.defaultValue) ? orderedRange(...props.defaultValue) : props.defaultValue ?? null
const local = shallowRef(initial)
const value = computed(() => props.modelValue === undefined ? local.value : props.modelValue)
const isRange = computed(() => props.mode === 'range')
const presetEntries = computed(() => Object.entries(props.presets ?? {}))
const presetUnavailable = ref(false)
const singleDate = computed(() => typeof value.value === 'string' ? value.value : null)
const committedRange = computed(() => {
  const dates = value.value
  if (!isRange.value || !Array.isArray(dates) || dates.length !== 2 || !parseDate(dates[0]) || !parseDate(dates[1])) return null
  return orderedRange(dates[0], dates[1])
})
type Endpoint = 'start' | 'end'
const active = ref<Endpoint>('start')
const anchor = ref<string | null>(null)
const preview = ref<string | null>(null)
const trigger = useTemplateRef<HTMLElement>('trigger')
const dialog = useTemplateRef<HTMLElement>('dialog')
const { open, typed, setVisible, handleInputKey, escape, dismissOnLeave } = usePickerInput(trigger, dialog, isRange, validDate, commitInput)
const panelDate = computed(() => {
  const date = typed.value?.[0]
  return date && validDate(date) ? date : singleDate.value
})
const panelRange = computed(() => {
  const draft = typed.value
  if (!draft) return committedRange.value
  const [first, last] = draft.filter(validDate)
  return first ? orderedRange(first, last ?? first) : committedRange.value
})
const highlight = computed(() => anchor.value ? orderedRange(anchor.value, preview.value ?? anchor.value) : panelRange.value)
const fields = computed(() => {
  if (typed.value) return typed.value
  if (!anchor.value) return committedRange.value
  return active.value === 'end' ? [anchor.value, preview.value] : [preview.value, anchor.value]
})
const dialogId = `ym-date-picker-${useId()}`
const calendar = useTemplateRef<{ focus(): void }>('calendar')
const rangePanel = useTemplateRef<{ focus(endpoint: Endpoint): void }>('rangePanel')

function orderedRange(first: string, second: string): DateRangeValue {
  return first <= second ? [first, second] : [second, first]
}

function resetDraft() {
  presetUnavailable.value = false
  typed.value = undefined
  anchor.value = null
  preview.value = null
  active.value = 'start'
}

provide(calendarRangeKey, computed<CalendarRange | undefined>(() => isRange.value ? {
  selected(date) {
    if (anchor.value) return date === anchor.value
    const dates = panelRange.value
    return !!dates && dates[0] <= date && date <= dates[1]
  },
  position(date) {
    const dates = highlight.value
    if (!dates || date < dates[0] || date > dates[1]) return
    if (dates[0] === dates[1]) return 'single'
    if (date === dates[0]) return 'start'
    return date === dates[1] ? 'end' : 'inside'
  },
  preview(date) {
    if (anchor.value) preview.value = date
  },
} : undefined))

function commit(next: string | DateRangeValue, close?: () => void) {
  typed.value = undefined
  const changed = typeof next === 'string' ? singleDate.value !== next
    : next[0] !== committedRange.value?.[0] || next[1] !== committedRange.value?.[1]
  if (changed) {
    if (props.modelValue === undefined) local.value = next
    const result = next as DatePickerValue<Mode>
    emit('update:modelValue', result)
    emit('change', result)
  }
  close?.()
}

function select(date: string, close: () => void) {
  if (disabled.value) return
  presetUnavailable.value = false
  if (isRange.value && typed.value) {
    // 可以键入一端，再用日历选择另一端。
    const [start, end] = typed.value
    const candidates = active.value === 'start' ? [end, start] : [start, end]
    anchor.value = candidates.find(validDate) ?? null
    typed.value = undefined
  }
  if (isRange.value && !anchor.value) {
    anchor.value = date
    active.value = active.value === 'start' ? 'end' : 'start'
    return
  }
  commit(isRange.value && anchor.value ? orderedRange(anchor.value, date) : date, close)
}

function validDate(value: string) {
  const date = typeof value === 'string' && parseDate(value)
  return !!date && !props.disabledDate?.(date)
}

function validRange(range: Readonly<DateRangeValue>) {
  return Array.isArray(range) && range.length === 2 && validDate(range[0]) && validDate(range[1])
}

function selectPreset(preset: DateRangePresets[string], close: () => void) {
  if (!isRange.value || disabled.value) return
  const range = typeof preset === 'function' ? preset() : preset
  if (!validRange(range)) {
    presetUnavailable.value = true
    return
  }
  commit(orderedRange(...range), close)
}

function edit(endpoint: Endpoint, event: Event) {
  if (disabled.value || !props.allowInput) return
  typed.value ??= [fields.value?.[0] ?? '', fields.value?.[1] ?? '']
  typed.value[endpoint === 'start' ? 0 : 1] = pickerInputText(event, 'YYYY-MM-DD')
  anchor.value = preview.value = null
  presetUnavailable.value = false
  active.value = endpoint
  open.value = true
}

function commitInput(draft: DateRangeValue) {
  if (disabled.value || !props.allowInput) return
  if (isRange.value) {
    if (validRange(draft)) commit(orderedRange(...draft))
  } else if (validDate(draft[0])) commit(draft[0])
}

function activate(endpoint: Endpoint, event?: KeyboardEvent) {
  if (disabled.value || (event && handleInputKey(event, endpoint === 'end') !== 'panel')) return
  if (!isRange.value) {
    open.value = true
    nextTick(() => calendar.value?.focus())
    return
  }
  if (typed.value) {
    active.value = endpoint
  } else if (!open.value || active.value !== endpoint) {
    resetDraft()
    active.value = endpoint
    if (endpoint === 'end' && committedRange.value) {
      const [first, last] = committedRange.value
      if (validDate(first)) {
        anchor.value = first
        preview.value = last
      }
    }
  }
  open.value = true
  if (event) nextTick(() => rangePanel.value?.focus(endpoint))
}

watch(disabled, disabled => { if (disabled) open.value = false })
watch([isRange, () => props.allowInput], () => { open.value = false })
watch(open, visible => { if (!visible) resetDraft() })
watch([singleDate, () => committedRange.value?.[0], () => committedRange.value?.[1]], resetDraft)
watch(() => {
  const date = parseDate(anchor.value)
  return date && props.disabledDate?.(date)
}, blocked => { if (blocked) resetDraft() })
function resetSelection(type: FormResetType) {
  local.value = type === 'initial' ? initial : null
  open.value = false
  resetDraft()
}
onFormFieldReset(resetSelection)
watch([trigger, () => props.form, isRange], ([element], _, onCleanup) => {
  const form = element?.querySelector('input')?.form
  if (!form) return
  const reset = (event: Event) => nextTick(() => {
    if (event.defaultPrevented || trigger.value !== element) return
    resetSelection('initial')
  })
  form.addEventListener('reset', reset)
  onCleanup(() => form.removeEventListener('reset', reset))
}, { flush: 'post' })
</script>

<template>
  <YmPopup class="ym-date-picker" :class="props.class" :data-mode="props.mode" :style="props.style" placement="bottom-left" v-bind="props.popupProps"
    :visible="open" @update:visible="setVisible" :trigger="typed ? 'manual' : 'click'" :disabled="disabled" :size="props.size"
    :overlay-class-name="['ym-date-picker__panel', props.popupProps?.overlayClassName]">
    <template #default>
      <span ref="trigger" class="ym-date-picker__trigger" :data-open="open || undefined"
        @focusin="selectPickerText" @focusout="dismissOnLeave" @keydown.esc="escape">
        <RangeField v-if="isRange" v-bind="$attrs" :values="fields" :committed="committedRange"
          :active="active" :open="open" :dialog-id="dialogId" @focus-field="typed && (active = $event)"
          :placeholder="props.placeholder" :borderless="props.borderless" :disabled="nativeDisabled" :readonly="readOnly"
          :form="props.form" :allow-input="props.allowInput" @edit="edit" @activate="activate" />
        <template v-else>
          <YmInput v-bind="$attrs" class="ym-date-picker__field" type="text" role="combobox" :readonly="readOnly || !props.allowInput"
            :model-value="typed?.[0] ?? singleDate ?? ''" :placeholder="props.placeholder ?? '请选择日期'"
            :borderless="props.borderless" :disabled="nativeDisabled"
            :form="props.form" aria-haspopup="dialog" :aria-expanded="open" :aria-controls="open ? dialogId : undefined"
            @change="(_, { e }) => edit('start', e)" @keydown="activate('start', $event)" />
          <span class="ym-date-picker__suffix"><YmIcon name="calendar" /></span>
        </template>
        <input v-if="props.name" type="hidden" :name="props.name" :form="props.form" :disabled="nativeDisabled"
          :value="isRange ? committedRange?.join(' 至 ') ?? '' : singleDate ?? ''" />
      </span>
    </template>
    <template #content="{ close }">
      <div ref="dialog" :id="dialogId" role="dialog" tabindex="-1" :class="{ 'ym-date-picker__range-panel': isRange }"
        :aria-label="isRange ? '选择日期范围' : '选择日期'" @focusout="dismissOnLeave" @keydown.esc="escape">
        <div v-if="isRange" class="ym-date-picker__summary" aria-hidden="true">
          <span :data-active="active === 'start' || undefined">开始 {{ fields?.[0] || '待选择' }}</span>
          <span :data-active="active === 'end' || undefined">结束 {{ fields?.[1] || '待选择' }}</span>
        </div>
        <RangePanel v-if="isRange" ref="rangePanel" :value="panelRange" :show-lunar="props.showLunar" :show-holiday="props.showHoliday"
          :first-day-of-week="props.firstDayOfWeek" :disabled-date="props.disabledDate" @select="select($event, close)">
          <template v-if="$slots.cell" #cell="cell"><slot name="cell" v-bind="cell" /></template>
        </RangePanel>
        <YmCalendar v-else ref="calendar" theme="card" :model-value="panelDate" :show-lunar="props.showLunar" :show-holiday="props.showHoliday"
          :first-day-of-week="props.firstDayOfWeek" :disabled-date="props.disabledDate" @select="select($event, close)">
          <template v-if="$slots.cell" #cell="cell"><slot name="cell" v-bind="cell" /></template>
        </YmCalendar>
        <div v-if="isRange && presetEntries.length" class="ym-date-picker__presets" role="group" aria-label="快捷日期范围">
          <YmButton v-for="([label, preset]) in presetEntries" :key="label" variant="text" theme="primary"
            :disabled="typeof preset !== 'function' && !validRange(preset)" @click="selectPreset(preset, close)">{{ label }}</YmButton>
        </div>
        <div v-if="isRange" :class="presetUnavailable ? 'ym-date-picker__preset-error' : 'ym-date-picker__range-hint'" role="status">
          {{ presetUnavailable ? '该快捷范围包含无效或禁用的日期，请重新选择。' : active === 'start' ? '请选择开始日期' : '请选择结束日期' }}
        </div>
      </div>
    </template>
  </YmPopup>
</template>
