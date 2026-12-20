<script setup lang="ts" vapor>
import { ref } from 'vue'
import { YmRadio, YmRadioGroup, YmSwitch, type ControlSize, type RadioGroupProps, type RadioValue } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const delivery = ref<RadioValue>('courier')
const theme = ref<RadioGroupProps['theme']>('primary')
const size = ref<ControlSize>()
const direction = ref<RadioGroupProps['direction']>('horizontal')
const disabled = ref(false)
</script>

<template>
  <PreviewFrame name="YmRadio">
    <template #preview>
      <div class="delivery-choice">
        <YmRadioGroup v-model="delivery" name="delivery" aria-label="配送方式"
          :theme="theme" :direction="direction" :size="size" :disabled="disabled" aria-describedby="delivery-note">
          <YmRadio value="courier">快递配送</YmRadio>
          <YmRadio value="pickup">门店自提</YmRadio>
          <YmRadio value="express" disabled>当日达</YmRadio>
        </YmRadioGroup>
        <small id="delivery-note" role="status">{{ disabled ? '订单已锁定，无法修改配送方式' : '当前地址暂不支持当日达' }}</small>
      </div>
    </template>
    <template #controls>
      <label>单选框主题
        <select v-model="theme">
          <option value="primary">主要</option><option value="default">中性</option><option value="success">成功</option>
          <option value="warning">警告</option><option value="danger">危险</option>
        </select>
      </label>
      <label>排列方向
        <select v-model="direction">
          <option value="horizontal">横向</option><option value="vertical">纵向</option>
        </select>
      </label>
      <label>单选框尺寸
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value, label] in sizes" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
      <label>整组禁用 <YmSwitch v-model="disabled" /></label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.delivery-choice { width: 100%; min-width: 0; container: delivery / inline-size; }
.delivery-choice :deep(.ym-radio-group) { row-gap: .625rem; }
#delivery-note { display: block; margin-block-start: .75rem; color: var(--demo-muted); }
@container delivery (width < 19rem) {
  .delivery-choice :deep(.ym-radio-group) { flex-direction: column; align-items: flex-start; }
}
</style>
