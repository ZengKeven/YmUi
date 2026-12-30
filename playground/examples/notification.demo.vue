<script setup lang="ts" vapor>
import { computed, onScopeDispose, reactive, ref, useTemplateRef } from 'vue'
import { Notification, YmButton, YmNotification, YmSwitch, type ControlSize, type NotificationHandle,
  type NotificationPlacement, type NotificationTheme } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const order = reactive({
  number: 'PO-260016', result: '收货预约已确认', detail: '请在 14:00 前送达收货区。', warehouse: '杭州一号仓',
})
const numberField = useTemplateRef<HTMLInputElement>('numberField')
const title = computed(() => [order.number.trim(), order.result.trim()].filter(Boolean).join(' · '))
const content = computed(() => order.detail.trim())
const footer = computed(() => order.warehouse.trim() ? '来源 · ' + order.warehouse.trim() : '')
const theme = ref<NotificationTheme>('info')
const size = ref<ControlSize>()
const duration = ref(0)
const placement = ref<NotificationPlacement>('top-right')
const icon = ref(true)
const closeBtn = ref(true)
const previewKey = ref(0)
const notifications = new Set<NotificationHandle>()
const themes = [
  ['info', '信息', '仓库已更新收货时间。'],
  ['success', '成功', '收货预约已确认。'],
  ['warning', '警告', '预约即将过期，请及时确认。'],
  ['error', '错误', '预约提交失败，请稍后重试。'],
] as const
const placements = [['top-right', '右上'], ['top-left', '左上'], ['bottom-right', '右下'], ['bottom-left', '左下']] as const

function showNotification(event: MouseEvent) {
  const handle = Notification[theme.value]({
    title: title.value, content: content.value, footer: footer.value, icon: icon.value, closeBtn: closeBtn.value,
    size: size.value, placement: placement.value, duration: duration.value, source: event.currentTarget as HTMLElement,
    onClose: () => notifications.delete(handle),
  })
  notifications.add(handle)
}

function closeNotifications() {
  for (const handle of notifications) handle.close()
}

onScopeDispose(closeNotifications)
</script>

<template>
  <PreviewFrame name="YmNotification">
    <template #preview>
      <div :key="previewKey" style="max-width: 100%">
        <YmNotification :title="title" :content="content" :footer="footer" :theme="theme"
          :size="size" :icon="icon" :close-btn="closeBtn" :duration="duration"
          @close="$event.trigger === 'close-click' && numberField?.focus()" />
      </div>
    </template>
    <template #controls>
      <label>采购单号 <input ref="numberField" v-model="order.number" type="text" /></label>
      <label>通知标题 <input v-model="order.result" type="text" /></label>
      <label>通知正文 <input v-model="order.detail" type="text" /></label>
      <label>来源仓库 <input v-model="order.warehouse" type="text" /></label>
      <label>通知类型
        <select v-model="theme"><option v-for="[value, label] in themes" :key="value" :value="value">{{ label }}</option></select>
      </label>
      <label>通知尺寸
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value, label] in sizes" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
      <label>弹出位置
        <select v-model="placement"><option v-for="[value, label] in placements" :key="value" :value="value">{{ label }}</option></select>
      </label>
      <label>显示时长
        <select v-model="duration"><option :value="0">常驻</option><option :value="3000">3 秒</option><option :value="5000">5 秒</option></select>
      </label>
      <label>状态图标 <YmSwitch v-model="icon" /></label>
      <label>关闭按钮 <YmSwitch v-model="closeBtn" /></label>
      <YmButton size="small" variant="outline" @click="showNotification">弹出通知</YmButton>
      <YmButton size="small" variant="text" @click="closeNotifications">关闭已弹出的通知</YmButton>
      <YmButton size="small" variant="text" @click="previewKey++">重新显示卡片</YmButton>
    </template>
    <section class="example-section">
      <h3>通知类型对比</h3>
      <div class="demo-row">
        <YmNotification v-for="[value, label, detail] in themes" :key="value" :theme="value" style="flex: 1 1 18rem"
          :title="label" :content="detail" :icon="icon" :size="size" :duration="0" :close-btn="false" />
      </div>
    </section>
  </PreviewFrame>
</template>
