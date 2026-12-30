<script setup lang="ts" vapor>
import { computed, ref, useTemplateRef, watch } from 'vue'
import { YmButton, YmDescriptions, YmDescriptionsItem, YmDrawer, YmSwitch, YmTextarea, type DrawerProps } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const visible = ref(false)
const placement = ref<DrawerProps['placement']>('right')
const mode = ref<DrawerProps['mode']>('overlay')
const size = ref<string | number>('small')
const controlSize = ref<DrawerProps['controlSize']>()
const local = ref(false)
const overlay = ref(true)
const draggable = ref(false)
const note = ref('请从北门进入，停靠 3 号卸货口。')
const draft = ref('')
const area = useTemplateRef<HTMLElement>('area')
const bounds = ref({ width: 0, height: 0 })
const horizontal = computed(() => placement.value === 'left' || placement.value === 'right')
const presets: Record<string, number> = { small: 300, medium: 500, large: 760 }

watch([area, local], ([element, enabled], _, onCleanup) => {
  if (!element || !enabled) return
  function measure() {
    if (!element) return
    bounds.value = { width: element.clientWidth, height: element.clientHeight }
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(element)
  onCleanup(() => observer.disconnect())
}, { flush: 'post' })

// 局部推开时为配送单保留空间，窄屏上两边各占一半。
const limits = computed(() => {
  const available = horizontal.value ? bounds.value.width : bounds.value.height
  if (!local.value || !available) return { min: 0, max: Infinity }
  const min = horizontal.value ? Math.min(180, Math.floor(available / 2)) : 192
  if (mode.value !== 'push') return { min, max: available }
  return { min, max: horizontal.value ? Math.max(Math.floor(available / 2), available - 200) : 300 }
})
watch([limits, size], ([{ min, max }, value]) => {
  if (value === '50%') return
  const pixels = typeof value === 'number' ? value : presets[value]
  if (pixels > max || pixels < min) size.value = '50%'
})
const resizeOptions = computed(() => draggable.value && local.value ? limits.value : draggable.value)

function resized(pixels: number) {
  size.value = Object.keys(presets).find(key => presets[key] === pixels) ?? pixels
}

function toggleEditor() {
  if (!visible.value) draft.value = note.value
  visible.value = !visible.value
}

function save() {
  note.value = draft.value.trim()
  visible.value = false
}
</script>

<template>
  <PreviewFrame name="YmDrawer">
    <template #preview>
      <div ref="area" class="drawer-preview" :class="{ 'drawer-preview--local': local }">
        <div class="drawer-summary">
          <YmDescriptions :column="1" label-width="min(6.5em, 48%)">
            <YmDescriptionsItem label="配送单号" content="PS-2048" />
            <YmDescriptionsItem label="收货门店" content="杭州城西店" />
            <YmDescriptionsItem label="配送备注"><output>{{ note || '暂无备注' }}</output></YmDescriptionsItem>
          </YmDescriptions>
          <YmButton @click="toggleEditor">{{ visible ? '取消编辑' : '编辑配送备注' }}</YmButton>
        </div>
        <YmDrawer v-model:visible="visible" header="配送备注" close-btn confirm-btn="保存"
          :placement="placement" :mode="mode" :size="size" :control-size="controlSize"
          :show-in-attached-element="local" :show-overlay="overlay" :size-draggable="resizeOptions"
          @size-drag-end="resized($event.size)" @confirm="save">
          <YmTextarea v-model="draft" aria-label="配送备注" :rows="local && !horizontal ? 2 : 4"
            :maxlength="80" placeholder="填写入场路线或卸货要求" />
        </YmDrawer>
      </div>
    </template>
    <template #controls>
      <label>滑出方向
        <select v-model="placement">
          <option value="right">右侧</option><option value="left">左侧</option>
          <option value="top">顶部</option><option value="bottom">底部</option>
        </select>
      </label>
      <label>展开方式
        <select v-model="mode"><option value="overlay">覆盖</option><option value="push">推开</option></select>
      </label>
      <label>面板尺寸
        <select v-model="size">
          <option v-if="typeof size === 'number'" :value="size">{{ size }} px</option>
          <option v-for="(pixels, key) in presets" :key="key" :value="key" :disabled="pixels > limits.max">{{ pixels }} px</option>
          <option value="50%">50%</option>
        </select>
      </label>
      <label>控件尺寸
        <select v-model="controlSize">
          <option :value="undefined">继承</option>
          <option v-for="[value, label] in sizes" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
      <label>局部显示 <YmSwitch v-model="local" /></label>
      <label>显示遮罩 <YmSwitch v-model="overlay" /></label>
      <label>拖拽调节尺寸 <YmSwitch v-model="draggable" /></label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.drawer-preview { position: relative; width: 100%; min-width: 0; }
.drawer-preview--local { min-height: 24rem; display: grid; align-items: center; overflow: hidden; }
.drawer-summary { display: grid; justify-items: start; gap: 1rem; min-width: 0; }
.drawer-summary output { white-space: pre-wrap; }
@container ym-drawer (width < 16rem) {
  /* 窄面板将字数提示留在最后一行，正文可以用满整行。 */
  .drawer-preview :deep(.ym-textarea__control) {
    padding-inline-end: var(--ym-textarea-padding-x);
    padding-block-end: 1.5em;
  }
}
</style>
