<script setup lang="ts" vapor>
import { computed, ref } from 'vue'
import { YmSwitch, type SwitchProps } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const notifications = ref(true)
const theme = ref<SwitchProps['theme']>('primary')
const size = ref<SwitchProps['size']>()
const showLabel = ref(false)
const label = computed<SwitchProps['label']>(() => showLabel.value ? ['开', '关'] : undefined)
const disabled = ref(false)
const loading = ref(false)
const fail = ref(false)
const saving = ref(false)
const feedback = ref('')
const failed = ref(false)

async function save() {
  const reject = fail.value
  saving.value = true
  failed.value = false
  feedback.value = ''
  await new Promise(resolve => setTimeout(resolve, 700))
  saving.value = false
  if (disabled.value || loading.value) return false
  if (reject) {
    failed.value = true
    feedback.value = '网络中断，已保留原设置，请重试'
    return false
  }
  return true
}
</script>

<template>
  <PreviewFrame name="YmSwitch">
    <template #preview>
      <label class="switch-demo">
        邮件通知
        <YmSwitch v-model="notifications" aria-label="邮件通知"
          :theme="theme" :size="size" :label="label" :disabled="disabled" :loading="loading"
          :before-change="save" @change="feedback = $event ? '邮件通知已开启' : '邮件通知已关闭'" />
      </label>
      <span role="status" class="switch-demo-feedback" :data-error="failed || undefined">
        {{ saving || loading ? '保存中…' : feedback }}
      </span>
    </template>
    <template #controls>
      <label>开关主题
        <select v-model="theme">
          <option value="primary">主要</option><option value="default">中性</option><option value="success">成功</option>
          <option value="warning">警告</option><option value="danger">危险</option>
        </select>
      </label>
      <label>开关尺寸
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value, text] in sizes" :key="value" :value="value">{{ text }}</option>
        </select>
      </label>
      <label>显示开关文字 <YmSwitch v-model="showLabel" /></label>
      <label>禁用 <YmSwitch v-model="disabled" /></label>
      <label>模拟保存失败 <YmSwitch v-model="fail" /></label>
      <label>加载中 <YmSwitch v-model="loading" /></label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.switch-demo { display: inline-flex; align-items: center; gap: 0.75rem; }
.switch-demo-feedback { font-size: .8125rem; overflow-wrap: anywhere; }
.switch-demo-feedback[data-error] { color: var(--ym-color-danger); }
</style>
