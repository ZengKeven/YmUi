<script setup lang="ts" vapor>
import { computed, ref } from 'vue'
import { YmInput, YmLayout, YmSwitch, YmTextarea } from '../../src'
import PreviewFrame from './PreviewFrame.vue'

const organizations = [
  { name: '华东供应链管理中心 · 杭州仓', short: '杭州仓' },
  { name: '华东供应链管理中心 · 宁波仓', short: '宁波仓' },
]
const systemName = ref(organizations[0].name)
const shortName = computed(() => organizations.find(item => item.name === systemName.value)?.short)
const filter = ref('')
const collapsed = ref(false)
const headerHeight = ref(48)
const collapsedWidth = ref(48)
const showWatermark = ref(false)
const watermarkText = ref('仓储管理\n内部资料')
const logo = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
  '<rect width="32" height="32" rx="7" fill="white"/>' +
  '<path d="m7 8 9 10 9-10M16 18v7" fill="none" stroke="#006eff" stroke-width="4"/></svg>',
)
</script>

<template>
  <PreviewFrame name="YmLayout">
    <template #preview>
      <YmLayout v-model:collapsed="collapsed" class="layout-demo" :logo="logo"
        :system-name="systemName" :short-name="shortName" :header-height="headerHeight" :aside-width="128" :collapsed-width="collapsedWidth"
        :show-watermark="showWatermark" :watermark-text="watermarkText">
        <template #header><span class="layout-demo__title">当前组织 · {{ systemName }}</span></template>
        <template #aside="{ collapsed: compact }"><span class="layout-demo__label">{{ compact ? '库存' : '库存管理' }}</span></template>
        <template #content>
          <div class="layout-demo__content">
            <YmInput v-model="filter" aria-label="库存筛选" placeholder="筛选物料编号" size="small" />
            <p>{{ filter ? '筛选物料 · ' + filter : '库存清单' }}</p>
          </div>
        </template>
      </YmLayout>
    </template>
    <template #controls>
      <label>切换组织
        <select v-model="systemName">
          <option v-for="org in organizations" :key="org.name" :value="org.name">{{ org.short }}</option>
          <option v-if="!shortName" :value="systemName">自定义</option>
        </select>
      </label>
      <label>系统名称 <input v-model="systemName" type="text" /></label>
      <label>顶栏高度
        <select v-model="headerHeight">
          <option v-for="value in [40, 48, 64]" :key="value" :value="value">{{ value }} px</option>
        </select>
      </label>
      <label>收起宽度
        <select v-model="collapsedWidth">
          <option v-for="value in [48, 56, 72]" :key="value" :value="value">{{ value }} px</option>
        </select>
      </label>
      <label>收起侧栏 <YmSwitch v-model="collapsed" /></label>
      <label>显示水印 <YmSwitch v-model="showWatermark" /></label>
      <label v-if="showWatermark">水印文字
        <YmTextarea v-model="watermarkText" class="layout-demo__watermark-input" size="small" :rows="2"
          aria-label="水印文字" placeholder="每行一段文字" />
      </label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.layout-demo { width: 100%; height: 200px; }
.layout-demo__watermark-input { width: 6.4rem; }
.layout-demo__title { padding-inline: .75rem; font-size: .875rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.layout-demo__content { padding: .75rem; min-height: 100%; font-size: .875rem; background: var(--ym-color-surface); color: var(--ym-color-text); overflow-wrap: anywhere; }
.layout-demo__label {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  font-size: .875rem;
}
</style>
