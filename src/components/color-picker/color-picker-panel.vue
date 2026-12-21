<!-- @fallthroughAttributes true -->
<script setup lang="ts" vapor>
import { useFormControlState } from '../form/control-state'
import { computed, nextTick, reactive, ref, shallowRef, useId, watch } from 'vue'
import { YmButton } from '../button'
import { YmIcon } from '../icon'
import { YmRadioGroup } from '../radio'
import { YmSelect, type SelectOption, type SelectValue } from '../select'
import ChannelInput from './channel-input.vue'
import ColorPalette from './color-palette.vue'
import { Color, DEFAULT_COLOR, DEFAULT_LINEAR_GRADIENT, DEFAULT_SYSTEM_SWATCH_COLORS, getColorFormatInputs,
  getColorChannels, getColorFormatOptions, getColorObject, initColorFormat, parseColor } from './color'
import { panelProps } from './props'
import type { ColorFormat, ColorMode, ColorObject, ColorPickerChangeContext, ColorPickerChangeTrigger } from './types'
import { useColorValue, useRecentColors } from './use-color-picker'

defineOptions({ name: 'YmColorPickerPanel' })
const props = defineProps(panelProps)
const { disabled } = useFormControlState(props, 'choice')
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:value': [value: string]
  change: [value: string, context: ColorPickerChangeContext]
  'palette-bar-change': [context: { color: ColorObject }]
  'update:recentColors': [colors: string[]]
  'recent-colors-change': [colors: string[]]
}>()

const modes = computed<readonly ColorMode[]>(() => props.colorModes?.length ? props.colorModes : ['monochrome', 'linear-gradient'])
const modeOptions = computed(() => modes.value.map(value => ({ value, label: value === 'monochrome' ? '单色' : '渐变色' })))
const color = reactive(new Color(DEFAULT_COLOR)) as Color
const mode = computed(() => color.isGradient ? 'linear-gradient' : 'monochrome')
const { external, value, changeValue } = useColorValue(props, (event, next) => {
  if (event === 'update:modelValue') emit('update:modelValue', next)
  else emit('update:value', next)
})

// 比较格式化结果，避免父级回写时重建正在拖动的色标或丢失灰色的色相。
function applyValue(input: string, parsed = parseColor(input)) {
  const gradient = parsed && 'points' in parsed ? parsed : undefined
  const wantsGradient = modes.value.length === 1 ? modes.value[0] === 'linear-gradient' : !!gradient
  if (wantsGradient === color.isGradient && input === color.getFormattedColor(props.format, props.enableAlpha)) return
  if (wantsGradient) {
    color.update(gradient ?? DEFAULT_LINEAR_GRADIENT)
  } else {
    color.isGradient = false
    color.update(gradient?.points[0].color ?? parsed ?? DEFAULT_COLOR)
  }
}
watch([external, modes], () => applyValue(value.value), { immediate: true, deep: true })

function publish(trigger: ColorPickerChangeTrigger) {
  const value = color.getFormattedColor(props.format, props.enableAlpha)
  changeValue(value)
  emit('change', value, { color: getColorObject(color), trigger })
  if (external.value !== undefined) nextTick(() => {
    if (external.value !== undefined && external.value !== value) applyValue(external.value)
  })
}

function changeMode(next: string | number | boolean) {
  if (disabled.value || mode.value === next) return
  if (next === 'linear-gradient') color.update(color.gradientColors.length ? color.linearGradient : DEFAULT_LINEAR_GRADIENT)
  else {
    color.isGradient = false
    color.update(color.rgba)
  }
  publish('palette-saturation-brightness')
}

function setSaturation(saturation: number, brightness: number) {
  const changeS = color.saturation !== saturation
  const changeV = color.value !== brightness
  if (!changeS && !changeV) return
  if (changeS) color.saturation = saturation
  if (changeV) color.value = brightness
  publish(changeS && changeV ? 'palette-saturation-brightness' : changeS ? 'palette-saturation' : 'palette-brightness')
}
function setHue(hue: number) {
  color.hue = hue
  publish('palette-hue-bar')
  emit('palette-bar-change', { color: getColorObject(color) })
}
function setAlpha(alpha: number) {
  color.alpha = alpha
  publish('palette-alpha-bar')
}
function setDegree(degree: number) {
  color.gradientDegree = degree
  publish('input')
}
function selectStop(id: string) {
  color.gradientSelectedId = id
}
function setStops(points: Color['gradientColors'], id: string) {
  color.gradientColors = points
  selectStop(id)
  publish('palette-saturation-brightness')
}

const editFormat = ref<ColorFormat>('RGB')
const formats = computed<SelectOption[]>(() => getColorFormatOptions(props.enableAlpha).map(value => ({ value, label: value })))
watch([() => props.format, () => props.enableAlpha], () => {
  editFormat.value = initColorFormat(props.format, props.enableAlpha)
}, { immediate: true })
const channels = computed(() => getColorFormatInputs(editFormat.value, props.enableAlpha))
const channelValues = computed(() => getColorChannels(color, editFormat.value))
const alphaPercent = computed(() => Math.round(color.alpha * 100))
function changeFormat(value: SelectValue) {
  const format = getColorFormatOptions(props.enableAlpha).find(option => option === value)
  if (format) editFormat.value = format
}
function editChannel(key: string, value: string | number) {
  if (disabled.value) return
  if (key === 'a') color.alpha = Number(value) / 100
  else if (typeof value === 'string') {
    const parsed = parseColor(value)
    if (!parsed || ('points' in parsed && !modes.value.includes('linear-gradient'))) return
    color.update(parsed)
  } else {
    const { numericFormat, values } = channelValues.value
    if (!numericFormat) return
    const alpha = color.alpha
    color.update(Color.object2color({ ...values, [key]: value, a: alpha }, numericFormat))
    color.alpha = alpha
  }
  publish('input')
}

const { recent, changeRecent } = useRecentColors(props, colors => {
  emit('update:recentColors', colors)
  emit('recent-colors-change', colors)
})
function makeSwatch(value: string) {
  const parsed = parseColor(value)
  const sample = parsed && new Color(parsed)
  return { value, parsed, sample, key: sample?.comparisonKey }
}
type Swatch = ReturnType<typeof makeSwatch>
function visibleSwatches(swatches: Swatch[]) {
  return modes.value.length === 1 && modes.value[0] === 'linear-gradient'
    ? swatches.filter(item => item.sample?.isGradient) : swatches
}
const recentItems = computed(() => (recent.value || []).map(makeSwatch))
const recentSwatches = computed(() => visibleSwatches(recentItems.value))
const savedKeys = computed(() => new Set(recentSwatches.value.map(item => item.key)))
const presets = computed(() => {
  const values = props.swatchColors === undefined ? DEFAULT_SYSTEM_SWATCH_COLORS : props.swatchColors ?? []
  return visibleSwatches(values.map(makeSwatch))
})
const currentKey = computed(() => color.comparisonKey)
const readoutId = useId()
const hovered = shallowRef<Swatch>()
const focused = shallowRef<Swatch>()
const inspected = computed(() => hovered.value ?? focused.value ?? { value: color.css, sample: color, key: currentKey.value })
function focusSwatch(swatch: Swatch) {
  // 键盘切换时忽略原地指针，直到指针再次主动移入或移动。
  hovered.value = undefined
  focused.value = swatch
}
function swatchText({ value, sample }: Pick<Swatch, 'value' | 'sample'>) {
  if (!sample || sample.isGradient) return value
  return sample.getFormattedColor(editFormat.value, props.enableAlpha || sample.alpha < 1)
}
function saved({ key }: Pick<Swatch, 'key'>) {
  return key !== undefined && savedKeys.value.has(key)
}
const activeRecent = computed(() => recentItems.value.findIndex(item => item.key === currentKey.value))
function addRecent() {
  if (disabled.value || !recent.value) return
  const other = recentItems.value.filter(item => item.key !== currentKey.value).map(item => item.value)
  changeRecent([color.css, ...other.slice(0, 99)])
}
function removeRecent(event: MouseEvent) {
  if (disabled.value || !recent.value || activeRecent.value < 0) return
  const add = (event.currentTarget as HTMLElement).previousElementSibling
  changeRecent(recent.value.filter((_, index) => index !== activeRecent.value))
  if (add instanceof HTMLElement) add.focus({ preventScroll: true })
}
function chooseSwatch({ value, parsed }: Swatch, trigger: 'recent' | 'preset') {
  if (disabled.value || !parsed) return
  applyValue(value, parsed)
  publish(trigger)
}
</script>

<template>
  <div class="ym-color-picker__panel" :data-size="props.size" :aria-disabled="disabled || undefined">
    <YmRadioGroup v-if="modeOptions.length > 1" class="ym-color-picker__modes" aria-label="颜色模式"
      :model-value="mode" :options="modeOptions" :disabled="disabled" @update:model-value="changeMode" />
    <ColorPalette :color="color" :disabled="disabled" :enable-alpha="props.enableAlpha"
      :enable-multiple-gradient="props.enableMultipleGradient" :show-primary-color-preview="props.showPrimaryColorPreview"
      @saturation="setSaturation" @hue="setHue" @alpha="setAlpha" @degree="setDegree" @select-stop="selectStop" @stops="setStops" />
    <div class="ym-color-picker__format">
      <YmSelect v-bind="props.selectInputProps" class="ym-color-picker__format-select" aria-label="颜色格式"
        :model-value="editFormat" :options="formats" :multiple="false" :disabled="disabled || props.selectInputProps?.disabled"
        @update:model-value="changeFormat" />
      <ChannelInput v-for="field in channels" :key="field.key" :input-props="props.inputProps" :label="field.key.toUpperCase()"
        :value="field.key === 'a' ? alphaPercent : channelValues.values[field.key]" :min="field.min" :max="field.max" :unit="field.key === 'a' ? '%' : undefined"
        :maxlength="editFormat === 'HEX' ? 9 : undefined" :disabled="disabled" @commit="editChannel(field.key, $event)" />
    </div>
    <div v-if="recent !== false || presets.length" :id="readoutId" class="ym-color-picker__readout" role="status">
      <span>{{ swatchText(inspected) }}</span>
      <small v-if="saved(inspected)">已收藏</small>
    </div>
    <section v-if="recent !== false" class="ym-color-picker__swatches" aria-label="最近使用">
      <div class="ym-color-picker__swatch-heading">
        <span>最近使用颜色</span>
        <YmButton shape="square" variant="text" theme="default" aria-label="添加最近使用颜色" title="添加最近使用颜色"
          :disabled="disabled" @click="addRecent"><YmIcon name="add" /></YmButton>
        <YmButton v-if="recentSwatches.length" shape="square" variant="text" theme="default" aria-label="删除最近使用颜色"
          title="删除最近使用颜色" :disabled="disabled || activeRecent < 0" @click="removeRecent"><YmIcon name="delete" /></YmButton>
      </div>
      <div class="ym-color-picker__swatch-list">
        <button v-for="(swatch, i) in recentSwatches" :key="i" type="button" class="ym-color-picker__swatch ym-color-picker__checker"
          :aria-label="swatch.value" :title="swatchText(swatch)" :aria-describedby="focused === swatch && inspected === swatch ? readoutId : undefined"
          :aria-pressed="swatch.key === currentKey" :disabled="disabled"
          @pointermove="hovered = swatch" @pointerleave="hovered = undefined"
          @focus="focusSwatch(swatch)" @blur="focused = undefined"
          @click="chooseSwatch(swatch, 'recent')"><span :style="{ background: swatch.value }" /></button>
      </div>
    </section>
    <section v-if="presets.length" class="ym-color-picker__swatches" aria-label="系统预设">
      <div class="ym-color-picker__swatch-heading">系统预设颜色</div>
      <div class="ym-color-picker__swatch-list">
        <button v-for="(swatch, i) in presets" :key="i" type="button" class="ym-color-picker__swatch ym-color-picker__checker"
          :aria-label="swatch.value" :title="swatchText(swatch)" :aria-describedby="focused === swatch && inspected === swatch ? readoutId : undefined"
          :aria-pressed="swatch.key === currentKey" :data-saved="saved(swatch) || undefined" :disabled="disabled"
          @pointermove="hovered = swatch" @pointerleave="hovered = undefined"
          @focus="focusSwatch(swatch)" @blur="focused = undefined" @click="chooseSwatch(swatch, 'preset')">
          <span :style="{ background: swatch.value }" />
        </button>
      </div>
    </section>
  </div>
</template>
