<script setup lang="ts" vapor>
import { computed, ref } from 'vue'
import { YmLoading, YmSwitch, type ControlSize } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const loading = ref(true)
const indicator = ref(true)
const size = ref<ControlSize>()
const text = ref('正在加载')
const visibleText = computed(() => text.value.trim() || (indicator.value ? '' : '正在查询订单，请稍候'))
const showOverlay = ref(false)
const note = ref('')
</script>

<template>
  <PreviewFrame name="YmLoading">
    <template #preview>
      <YmLoading :loading="loading" :indicator="indicator" :size="size" :text="visibleText" />
    </template>
    <template #controls>
      <label>loading <YmSwitch v-model="loading" /></label>
      <label>indicator <YmSwitch v-model="indicator" /></label>
      <label>size
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value] in sizes" :key="value">{{ value }}</option>
        </select>
      </label>
      <label>text <input v-model="text" type="text" /></label>
    </template>
    <section class="example-section">
      <h3>区域遮罩</h3>
      <div class="demo-row">
        <label><input v-model="showOverlay" type="checkbox" /> 显示遮罩</label>
        <YmLoading :loading="showOverlay" :delay="150" text="正在加载">
          <label class="loading-preview">订单详情
            <input v-model="note" :disabled="showOverlay" placeholder="填写订单备注" />
          </label>
        </YmLoading>
      </div>
    </section>
  </PreviewFrame>
</template>

<style scoped>
.loading-preview { display: grid; min-width: 0; gap: .4rem; padding: 1rem; }
.loading-preview input { box-sizing: border-box; width: 100%; min-width: 0; color: inherit; }
</style>
