<!-- @fallthroughAttributes true -->
<script setup lang="ts" vapor>
import { useFormControlState } from '../form/control-state'
import { onFormFieldReset } from '../form/field-reset'
import { computed, nextTick, ref, useId, useTemplateRef, watch, type AriaAttributes } from 'vue'
import { useTextareaAutosizeFallback } from './autosize'
import { measureText } from './length'
import textareaProps from './props'

defineOptions({ name: 'YmTextarea', inheritAttrs: false })
const props = defineProps(textareaProps)
const { disabled, readOnly } = useFormControlState(props, 'text')
const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, context: { e: Event }]
  validate: [context: { error?: 'exceed-maximum' }]
}>()
const slots = defineSlots<{ tips?: () => unknown }>()

const field = useTemplateRef<HTMLTextAreaElement>('field')
const infoId = `ym-textarea-info-${useId()}`
// 与原生 textarea 保持相同的换行表示，计数时每个换行只算一次。
const controlled = computed(() => (props.modelValue ?? props.value)?.replace(/\r\n?/g, '\n'))
const initial = props.defaultValue.replace(/\r\n?/g, '\n')
const text = ref(controlled.value ?? initial)
useTextareaAutosizeFallback(field, () => props.autosize, () => text.value)
const limit = computed(() => {
  const prop = props.maxcharacter ?? props.maxlength
  if (prop == null || String(prop).trim() === '') return undefined
  const n = Number(prop)
  return Number.isInteger(n) && n >= 0 ? n : undefined
})
const weighted = computed(() => props.maxcharacter !== undefined)
const length = computed(() => measureText(controlled.value ?? text.value, weighted.value).length)
const countText = computed(() => limit.value === undefined ? '' : `${length.value}/${limit.value}`)
const excess = computed(() => limit.value === undefined ? 0 : Math.max(0, length.value - limit.value))
const over = computed(() => excess.value > 0)
const status = computed(() => over.value ? 'error' : props.status)
const hasTips = computed(() => Boolean(props.tips || slots.tips))
const bounds = computed(() => typeof props.autosize === 'object' ? props.autosize : undefined)
let composing = false

// 只在文本变化时写入 DOM，保留当前选择和光标位置。
function show(input: HTMLTextAreaElement, value: string) {
  if (input.value !== value) input.value = value
  text.value = input.value
}

onFormFieldReset(type => {
  composing = false
  nextTick(() => {
    if (field.value) show(field.value, controlled.value ?? (type === 'initial' ? initial : ''))
  })
})

watch([field, controlled, () => props.autofocus], ([input, value, autofocus], [previous, oldValue, wasAutofocus]) => {
  if (!input) return
  if (input !== previous) input.defaultValue = initial
  if (!composing && (input !== previous || value !== oldValue)) show(input, value ?? initial)
  if (autofocus && !input.disabled && (input !== previous || !wasAutofocus)) {
    input.focus()
    if (input.matches(':focus')) input.select()
  }
}, { flush: 'post' })

watch([field, () => props.form], ([input], _, onCleanup) => {
  const form = input?.form
  if (!input || !form) return
  const reset = (event: Event) => {
    // reset 的默认操作先恢复原生值，随后同步计数并恢复受控文本。
    setTimeout(() => {
      if (event.defaultPrevented || field.value !== input || input.form !== form) return
      composing = false
      show(input, controlled.value ?? input.value)
    }, 0)
  }
  form.addEventListener('reset', reset)
  onCleanup(() => form.removeEventListener('reset', reset))
}, { flush: 'post' })

watch(over, (exceeded, previous) => {
  if (exceeded || previous) emit('validate', { error: exceeded ? 'exceed-maximum' : undefined })
}, { immediate: true })

async function commit(event: Event) {
  const input = event.currentTarget as HTMLTextAreaElement
  if (composing || (event as InputEvent).isComposing || readOnly.value || disabled.value) return
  const next = limit.value === undefined || props.allowInputOverMax
    ? input.value : measureText(input.value, weighted.value, limit.value).text
  const previous = text.value
  show(input, next)
  if (next !== previous) {
    emit('update:modelValue', next)
    emit('change', next, { e: event })
  }
  if (controlled.value !== undefined) {
    await nextTick()
    if (field.value === input && !composing && controlled.value !== undefined) show(input, controlled.value)
  }
}

function finishComposition(event: Event) {
  if (!composing) return
  composing = false
  commit(event)
}

defineExpose({ focus: () => field.value?.focus(), blur: () => field.value?.blur() })
</script>

<template>
  <div class="ym-textarea" :class="props.class" :data-size="props.size" :data-status="status" :data-over="over || undefined"
    :data-disabled="disabled || undefined" :data-autosize="bounds ? 'bounded' : props.autosize ? 'auto' : undefined"
    :style="{ '--ym-textarea-min-rows': bounds?.minRows, '--ym-textarea-max-rows': bounds?.maxRows }">
    <div class="ym-textarea__field" :style="countText ? { '--ym-textarea-count-width': countText.length + 'ch' } : undefined">
      <textarea ref="field" v-bind="$attrs" class="ym-textarea__control" :style="[props.style, { textAlign: props.align }]"
        :rows="props.rows" :placeholder="props.placeholder" :name="props.name" :form="props.form"
        :disabled="disabled" :readonly="readOnly" :autofocus="props.autofocus"
        :maxlength="!weighted && !props.allowInputOverMax ? limit : undefined"
        :aria-invalid="status === 'error' ? true : $attrs['aria-invalid'] as AriaAttributes['aria-invalid']"
        :aria-describedby="[$attrs['aria-describedby'], hasTips && infoId, countText && infoId + '-count', over && infoId + '-excess'].filter(Boolean).join(' ') || undefined"
        @input="commit" @compositionstart="composing = true" @compositionend="finishComposition" @change="finishComposition" />
      <span v-if="countText" class="ym-textarea__count-anchor">
        <span :id="infoId + '-count'" class="ym-textarea__count">{{ countText }}</span>
      </span>
    </div>
    <div v-if="hasTips" :id="infoId" class="ym-textarea__tips"><slot name="tips">{{ props.tips }}</slot></div>
    <div v-if="over || (props.allowInputOverMax && countText)" :id="infoId + '-excess'" role="status" class="ym-textarea__excess">
      <template v-if="over">
        超出 {{ excess }} 个计数单位，{{ weighted ? '汉字计 2，英文字母和数字计 1' : '按 UTF-16 计数，汉字计 1，部分表情计 2' }}
      </template>
    </div>
  </div>
</template>
