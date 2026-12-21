<script setup lang="ts" vapor generic="Mode extends TimePickerMode = 'single'">
import { useFormControlState } from '../form/control-state'
import { onFormFieldReset } from '../form/field-reset'
import type { FormResetType } from '../form/types'
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { YmButton } from '../button'
import { YmIcon } from '../icon'
import { YmInput } from '../input'
import { pickerInputText, selectPickerText, usePickerInput } from '../picker-input'
import { YmPopup } from '../popup'
import pickerProps from './props'
import TimeColumns from './time-columns.vue'
import type { TimePickerMode, TimePickerValue, TimeRangeValue } from './types'

defineOptions({ name: 'YmTimePicker', inheritAttrs: false })
const props = defineProps(pickerProps)
const { disabled, nativeDisabled, readOnly } = useFormControlState(props, 'choice')
const inputReadOnly = computed(() => readOnly.value || !props.allowInput)
const emit = defineEmits<{
  'update:modelValue': [value: TimePickerValue<Mode>]
  change: [value: TimePickerValue<Mode>]
}>()

const initial = props.defaultValue
const local = shallowRef(initial)
const range = computed(() => props.mode === 'range')
const value = computed(() => props.modelValue === undefined ? local.value : props.modelValue)
const midnight = computed(() => props.format === 'HH:mm' ? '00:00' : '00:00:00')

function formatTime(value: unknown) {
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)) return ''
  return props.format === 'HH:mm' ? value.slice(0, 5) : value.length === 5 ? value + ':00' : value
}

function validInput(text: string) {
  return text.length === props.format.length && formatTime(text) === text
}

function ordered(start: string, end: string): TimeRangeValue {
  return start <= end ? [start, end] : [end, start]
}

const committed = computed<TimeRangeValue>(() => {
  const current = value.value
  if (!range.value) return [formatTime(current), '']
  if (!Array.isArray(current) || current.length !== 2) return ['', '']
  const start = formatTime(current[0])
  const end = formatTime(current[1])
  return start && end ? ordered(start, end) : ['', '']
})
const formValue = computed(() => range.value && committed.value[0] ? committed.value.join(' 至 ') : committed.value[0])
const draft = ref<TimeRangeValue>(['', ''])
const field = useTemplateRef<HTMLElement>('field')
const dialog = useTemplateRef<HTMLElement>('dialog')
const { open, typed, setVisible, handleInputKey, escape, dismissOnLeave } = usePickerInput(field, dialog, range, validInput, commit)
const incomplete = computed(() => typed.value && (!validInput(typed.value[0]) || (range.value && !validInput(typed.value[1]))))
const activeSide = ref(0)
const displayed = computed<TimeRangeValue>(() => {
  if (!open.value) return committed.value
  const [start, end] = draft.value
  // 手动录入时保留原文，时间列只预览格式完整的值。
  if (typed.value) {
    const [first, last] = typed.value
    return [validInput(first) ? first : start, validInput(last) ? last : end]
  }
  return range.value ? [start || end, end || start] : draft.value
})
const inputValues = computed(() => typed.value ?? displayed.value)
const names = ['开始时间', '结束时间'] as const
const dialogId = `ym-time-picker-${useId()}`
const panels = useTemplateRef<{ focus(): void }[]>('panels')

function openPicker(side: number, keyboard = false) {
  if (disabled.value) return
  if (!open.value) draft.value = [...committed.value]
  activeSide.value = side
  open.value = true
  if (keyboard) nextTick(() => panels.value?.[side]?.focus())
}

function clickField(event: MouseEvent) {
  if (disabled.value || !field.value) return
  const fields = field.value.querySelectorAll<HTMLInputElement>('input[role="combobox"]')
  const side = event.target === fields[1] ? 1 : event.target === fields[0] ? 0 : activeSide.value
  fields[side]?.focus()
  openPicker(side)
}

function keydown(event: KeyboardEvent, side: number) {
  if (!disabled.value && handleInputKey(event, side === 1) === 'panel') openPicker(side, true)
}

function typeTime(side: number, event: Event) {
  if (disabled.value || inputReadOnly.value) return
  openPicker(side)
  typed.value ??= [...displayed.value]
  typed.value[side] = pickerInputText(event, props.format)
}

function pick(side: number, time: string) {
  if (typed.value) {
    draft.value = [...displayed.value]
    typed.value = undefined
  }
  activeSide.value = side
  draft.value[side] = time
}

const pendingRange = computed(() => {
  const [start, end] = displayed.value
  return ordered(start || midnight.value, end || midnight.value)
})

function commit() {
  if (disabled.value || incomplete.value) return
  const next = range.value ? pendingRange.value : displayed.value[0] || midnight.value
  const [oldStart, oldEnd] = committed.value
  if (Array.isArray(next) ? next[0] !== oldStart || next[1] !== oldEnd : next !== oldStart) {
    if (props.modelValue === undefined) local.value = next
    const result = next as TimePickerValue<Mode>
    emit('update:modelValue', result)
    emit('change', result)
  }
}

function closePanel(close: () => void, confirm: boolean) {
  if (confirm) commit()
  typed.value = undefined
  close()
}

watch([disabled, range, () => props.format, () => props.allowInput], () => {
  typed.value = undefined
  open.value = false
  activeSide.value = 0
})
watch([() => committed.value[0], () => committed.value[1]], () => {
  typed.value = undefined
  if (open.value) draft.value = [...committed.value]
})
function resetSelection(type: FormResetType) {
  local.value = type === 'initial' ? initial : undefined
  open.value = false
  activeSide.value = 0
  typed.value = undefined
  draft.value = ['', '']
}
onFormFieldReset(resetSelection)
watch([field, () => props.form, range], ([element], _, onCleanup) => {
  const form = element?.querySelector('input')?.form
  if (!form) return
  const reset = (event: Event) => nextTick(() => {
    if (event.defaultPrevented || field.value !== element) return
    resetSelection('initial')
  })
  form.addEventListener('reset', reset)
  onCleanup(() => form.removeEventListener('reset', reset))
}, { flush: 'post' })
</script>

<template>
  <YmPopup class="ym-time-picker" :class="props.class" :style="props.style" :data-mode="props.mode"
    placement="bottom-left" v-bind="props.popupProps" trigger="manual" :visible="open" @update:visible="setVisible"
    :size="props.size" :disabled="disabled" :overlay-class-name="['ym-time-picker__panel', props.popupProps?.overlayClassName]">
    <template #default>
      <span ref="field" class="ym-time-picker__trigger" :data-open="open || undefined" @click="clickField"
        @keydown.esc="escape" @focusin="selectPickerText" @focusout="dismissOnLeave">
        <span v-if="range" aria-label="时间范围" v-bind="$attrs" :id="undefined" :tabindex="undefined"
          role="group" class="ym-input ym-time-picker__field ym-time-picker__range"
          :data-disabled="nativeDisabled || undefined" :data-borderless="props.borderless || undefined">
          <template v-for="(name, side) in names" :key="name">
            <span v-if="side === 1" aria-hidden="true">–</span>
            <input class="ym-input__control" type="text" :readonly="inputReadOnly" role="combobox" :aria-label="name" aria-haspopup="dialog"
              :id="side === 0 ? ($attrs.id as string | undefined) : undefined" :tabindex="$attrs.tabindex as number | undefined"
              :aria-describedby="$attrs['aria-describedby'] as string | undefined" :aria-expanded="open" :aria-controls="open ? dialogId : undefined"
              :data-active="open && activeSide === side || undefined" v-bind="{ defaultValue: committed[side] }" :value="inputValues[side]"
              :placeholder="props.placeholder ?? name" :form="props.form" :disabled="nativeDisabled"
              @focus="typed && (activeSide = side)" @input="typeTime(side, $event)" @keydown="keydown($event, side)" />
          </template>
        </span>
        <YmInput v-else v-bind="$attrs" class="ym-time-picker__field" :readonly="inputReadOnly" role="combobox" aria-haspopup="dialog"
          :aria-expanded="open" :aria-controls="open ? dialogId : undefined" :model-value="inputValues[0]"
          :placeholder="props.placeholder ?? '请选择时间'" :disabled="nativeDisabled" :borderless="props.borderless"
          :form="props.form" @change="(_, { e }) => typeTime(0, e)" @keydown="keydown($event, 0)" />
        <YmIcon class="ym-time-picker__icon" name="clock" />
        <input v-if="props.name" type="hidden" :name="props.name" :form="props.form" :disabled="nativeDisabled" :value="formValue" />
      </span>
    </template>
    <template #content="{ close }">
      <div ref="dialog" :id="dialogId" role="dialog" tabindex="-1" :aria-label="range ? '选择时间范围' : '选择时间'"
        @keydown.esc="escape" @focusout="dismissOnLeave">
        <div class="ym-time-picker__panels">
          <div v-for="n in (range ? 2 : 1)" :key="n" class="ym-time-picker__pane" @focusin="activeSide = n - 1">
            <div v-if="range" class="ym-time-picker__heading">{{ names[n - 1] }}</div>
            <TimeColumns ref="panels" :value="displayed[n - 1] || midnight" :format="props.format"
              :label="range ? names[n - 1] : '时间'" @change="pick(n - 1, $event)" />
          </div>
        </div>
        <div class="ym-time-picker__footer">
          <span v-if="range" class="ym-time-picker__summary" role="status">
            <template v-if="incomplete">请按 {{ props.format }} 输入完整时段</template>
            <template v-else>
              {{ displayed[0] > displayed[1] ? '按同日先后排序' : '同日时段' }}
              <strong>{{ pendingRange.join('–') }}</strong>
            </template>
          </span>
          <YmButton type="button" @click="closePanel(close, true)">确定</YmButton>
          <YmButton v-if="range" type="button" theme="default" variant="text" @click="closePanel(close, false)">取消</YmButton>
        </div>
      </div>
    </template>
  </YmPopup>
</template>
