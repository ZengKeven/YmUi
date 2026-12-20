<script setup lang="ts" vapor>
import { computed, ref } from 'vue'
import { YmButton, YmDescriptions, YmDescriptionsItem, YmSwitch, type DescriptionsProps } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const top = ref(false)
const alignment = computed(() => top.value ? { '--ym-descriptions-align': 'start' } : undefined)
const details = ref(false)
const deliveries = ref(2)
const column = ref(2)
const labelWidth = ref<DescriptionsProps['labelWidth']>()
const colSpan = ref(1)
const rowSpan = ref(1)
const size = ref<DescriptionsProps['size']>()
</script>

<template>
  <PreviewFrame name="YmDescriptions" wide>
    <template #preview>
      <div class="order-details">
        <YmDescriptions :column="column" :label-width="labelWidth" :size="size" :style="alignment">
          <YmDescriptionsItem label="供应商" content="杭州青禾纸业有限公司" :col-span="colSpan" :row-span="rowSpan" />
          <template v-if="details">
            <YmDescriptionsItem label="收货地址">杭州市余杭区<br />文一西路 88 号<br />一号仓 3 号门</YmDescriptionsItem>
            <YmDescriptionsItem label="送货次数">
              <template #content>
                已送 {{ deliveries }} 次
                <YmButton size="small" variant="text" theme="primary" @click="deliveries++">记录一次</YmButton>
              </template>
            </YmDescriptionsItem>
          </template>
          <template v-else>
            <YmDescriptionsItem label="采购机构" content="华东采购中心" />
            <YmDescriptionsItem label="订单日期"><time datetime="2026-11-25">2026-11-25</time></YmDescriptionsItem>
          </template>
          <YmDescriptionsItem label="交货日期"><time datetime="2026-11-30">2026-11-30</time></YmDescriptionsItem>
          <YmDescriptionsItem label="收货仓库" content="杭州一号仓" />
          <YmDescriptionsItem label="采购员" content="林悦" />
        </YmDescriptions>
      </div>
    </template>
    <template #controls>
      <label>每行列数
        <select v-model="column"><option v-for="n in 3" :key="n" :value="n">{{ n }} 列</option></select>
      </label>
      <label>标签宽度
        <select v-model="labelWidth">
          <option :value="undefined">默认比例</option>
          <option :value="80">80 px</option>
          <option value="6rem">6 rem</option>
        </select>
      </label>
      <label>供应商占列
        <select v-model="colSpan"><option v-for="n in 3" :key="n" :value="n">{{ n }} 列</option></select>
      </label>
      <label>供应商占行
        <select v-model="rowSpan"><option v-for="n in 3" :key="n" :value="n">{{ n }} 行</option></select>
      </label>
      <label>地址与送货次数 <YmSwitch v-model="details" /></label>
      <label>顶部对齐 <YmSwitch v-model="top" /></label>
      <label>描述尺寸
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value, label] in sizes" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.order-details { min-width: 0; width: 100%; container: order / inline-size; }
.order-details time { white-space: nowrap; font-variant-numeric: tabular-nums; }
@container order (width < 45rem) {
  .order-details :deep(.ym-descriptions) { --ym-descriptions-limit: 2; }
}
@container order (width < 30rem) {
  .order-details :deep(.ym-descriptions) { --ym-descriptions-limit: 1; }
}
@container order (width < 15rem) {
  .order-details :deep(.ym-descriptions__item) { display: block; }
}
</style>
