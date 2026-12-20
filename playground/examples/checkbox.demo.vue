<script setup lang="ts" vapor>
import { computed, ref, watch } from 'vue'
import { YmCheckbox, YmCheckboxGroup, YmSwitch, type CheckboxProps, type CheckboxValue, type ControlSize } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const more = ref(false)
const locked = '系统安全提醒'
const channels = computed(() => more.value
  ? ['站内信', '邮件', '短信', '企业微信', '应用推送', '语音电话', '仓库看板']
  : ['站内信', '邮件', '短信'])
const selected = ref<CheckboxValue[]>(['站内信'])
const theme = ref<CheckboxProps['theme']>('primary')
const size = ref<ControlSize>()
const disabled = ref(false)
watch(more, enabled => {
  selected.value = enabled ? [...selected.value, locked] : selected.value.filter(value => channels.value.includes(String(value)))
})
const count = computed(() => channels.value.filter(channel => selected.value.includes(channel)).length)
const allSelected = computed({
  get: () => count.value === channels.value.length,
  set: (checked: boolean) => {
    const fixed = selected.value.filter(value => value === locked)
    selected.value = checked ? [...channels.value, ...fixed] : fixed
  },
})
</script>

<template>
  <PreviewFrame name="YmCheckbox">
    <template #preview>
      <div class="checkbox-demo">
        <div class="checkbox-demo__summary">
          <YmCheckbox v-model="allSelected" :indeterminate="count > 0 && count < channels.length"
            :theme="theme" :size="size" :disabled="disabled">全选通知方式</YmCheckbox>
          <span role="status">已选 {{ count }} / {{ channels.length }} 项</span>
        </div>
        <YmCheckboxGroup v-model="selected" aria-label="通知方式" :theme="theme" :size="size" :disabled="disabled">
          <YmCheckbox v-for="channel in channels" :key="channel" :value="channel" />
          <YmCheckbox v-if="more" :value="locked" disabled />
        </YmCheckboxGroup>
        <small v-if="more">系统安全提醒始终开启，不计入全选范围。</small>
      </div>
    </template>
    <template #controls>
      <label>复选框主题
        <select v-model="theme">
          <option value="primary">主要</option><option value="default">中性</option><option value="success">成功</option>
          <option value="warning">警告</option><option value="danger">危险</option>
        </select>
      </label>
      <label>复选框尺寸
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value, label] in sizes" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
      <label>更多通知方式 <YmSwitch v-model="more" /></label>
      <label>禁用 <YmSwitch v-model="disabled" /></label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.checkbox-demo { display: grid; justify-items: start; gap: .5rem; min-width: 0; max-width: 100%; }
.checkbox-demo__summary { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem .75rem; }
.checkbox-demo__summary span, .checkbox-demo small { font-size: .8125rem; color: var(--demo-muted); }
.checkbox-demo .ym-checkbox-group, .checkbox-demo small { padding-inline-start: 1.5rem; }
</style>
