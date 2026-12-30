<script setup lang="ts" vapor>
import { ref } from 'vue'
import { YmButton, YmDescriptions, YmDescriptionsItem, YmDrawer, YmSwitch, YmTextarea, type DrawerProps } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const visible = ref(false)
const placement = ref<DrawerProps['placement']>('right')
const mode = ref<DrawerProps['mode']>('overlay')
const size = ref<DrawerProps['size']>('small')
const controlSize = ref<DrawerProps['controlSize']>()
const local = ref(false)
const overlay = ref(true)
const draggable = ref(false)
const note = ref('请从北门进入，停靠 3 号卸货口。')
const draft = ref('')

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
      <div class="drawer-preview" :class="{ 'drawer-preview--local': local }">
        <div class="drawer-summary">
          <YmDescriptions :column="1" label-width="6.5em">
            <YmDescriptionsItem label="配送单号" content="PS-2048" />
            <YmDescriptionsItem label="收货门店" content="杭州城西店" />
            <YmDescriptionsItem label="配送备注"><output>{{ note || '暂无备注' }}</output></YmDescriptionsItem>
          </YmDescriptions>
          <YmButton @click="toggleEditor">{{ visible ? '取消编辑' : '编辑配送备注' }}</YmButton>
        </div>
        <YmDrawer v-model:visible="visible" header="配送备注" close-btn confirm-btn="保存"
          :placement="placement" :mode="mode" :size="size" :control-size="controlSize"
          :show-in-attached-element="local" :show-overlay="overlay" :size-draggable="draggable" @confirm="save">
          <YmTextarea v-model="draft" aria-label="配送备注" :rows="4" :maxlength="80" placeholder="填写入场路线或卸货要求" />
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
          <option value="small">300 px</option><option value="medium">500 px</option>
          <option value="large">760 px</option><option value="50%">50%</option>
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
</style>
