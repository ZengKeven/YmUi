<script setup lang="ts" vapor>
import { ref } from 'vue'
import { sizes } from './settings'
import { ConfigProvider, YmButton } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
const recent = ref('尚未点击')
const heights = [20, 24, 32, 40]
</script>

<template>
  <PreviewFrame name="ConfigProvider" global-only>
    <template #preview>
      <div class="config-demo">
        <YmButton>保存</YmButton>
        <YmButton variant="outline">取消</YmButton>
      </div>
    </template>
    <section class="example-section">
      <h3>桌面密度与点击范围</h3>
      <p>虚线框标出点击范围。特小档适合鼠标密集操作，触屏可选中档或大档。</p>
      <div class="density-row">
        <ConfigProvider v-for="([size, text], i) in sizes" :key="size" :size="size" :radius="heights[i] / 5">
          <YmButton @click="recent = text">{{ text }} · {{ heights[i] }} px</YmButton>
        </ConfigProvider>
      </div>
      <small role="status">最近操作 · {{ recent }}</small>
      <h3>局部覆盖</h3>
      <ConfigProvider class="demo-row" size="small" :radius="0">
        <YmButton>局部小尺寸</YmButton>
        <YmButton variant="outline" size="large">显式大尺寸</YmButton>
        <YmButton theme="default" shape="round">胶囊形状</YmButton>
      </ConfigProvider>
    </section>
  </PreviewFrame>
</template>

<style scoped>
.config-demo, .density-row { display: flex; flex-wrap: wrap; gap: .75rem; align-items: center; }
.density-row { padding: .5rem .25rem; }
.density-row :deep(.ym-button) { position: relative; }
.density-row :deep(.ym-button)::after {
  content: '';
  position: absolute;
  inset: 50% -1px auto;
  height: max(24px, var(--ym-control-height));
  transform: translateY(-50%);
  outline: 1px dashed var(--ym-color-border);
  outline-offset: 1px;
  border-radius: inherit;
}
.density-row :deep(.ym-button:focus-visible)::after { outline: none; }
</style>
