<script setup lang="ts" vapor>
import { ref, useTemplateRef } from 'vue'
import {
  ConfigProvider, Message, Notification, YmColorPicker, YmDatePicker, YmDialog, YmDropdown,
  YmPopup, YmSelect, YmTimePicker, YmTooltip,
} from 'ym-ui-vapor'

const mode = ref<'auto' | 'light' | 'dark'>('auto')
const dialog = ref(false)
const host = useTemplateRef<HTMLElement>('host')
const popup = { attach: 'body' }
function notify() {
  const options = { source: host.value!, content: '采购单已保存', duration: 0 }
  Message.info(options)
  Notification.info({ ...options, title: '采购订单' })
}
</script>

<template>
  <ConfigProvider :mode="mode" :theme="{ light: { surface: '#f3f5f7' }, dark: { surface: '#232831' } }">
    <main ref="host" id="source" style="background: var(--ym-color-surface)">
      <label>模式 <select v-model="mode"><option>auto</option><option>light</option><option>dark</option></select></label>
      <YmPopup attach="body" content="配送说明"><button>浮层</button></YmPopup>
      <YmTooltip attach="body" trigger="click" theme="light" content="配送时效"><button>提示</button></YmTooltip>
      <YmDropdown attach="body" trigger="click" :options="[{ value: 1, content: '核对' }]"><button>菜单</button></YmDropdown>
      <YmDatePicker :popup-props="popup" />
      <YmTimePicker :popup-props="popup" />
      <YmSelect :popup-props="popup" :options="[{ value: 1, label: '杭州仓' }]" />
      <YmColorPicker :popup-props="popup" />
      <button @click="dialog = true">对话框</button>
      <YmDialog v-model:visible="dialog" header="订单"><input aria-label="备注" /></YmDialog>
      <button @click="notify">常驻提醒</button>
      <button @click="Message.closeAll(); Notification.closeAll()">清空提醒</button>
    </main>
  </ConfigProvider>
</template>

<style>
/* 模拟应用按系统偏好覆盖局部变量，验证面板重新取值。 */
@media (prefers-color-scheme: dark) {
  [data-theme="auto"] #source { --ym-color-surface: #232831; }
}
</style>
