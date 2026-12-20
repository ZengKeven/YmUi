<script setup lang="ts" vapor>
import { computed, ref } from 'vue'
import { YmButton, YmIcon, type IconName } from '../../src'
import { iconGroups, iconLabels } from './icon-catalog'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const selectedIcon = ref<{ name: IconName; label: string }>({ name: 'user', label: iconLabels.user })
const name = computed({
  get: () => selectedIcon.value.name,
  set: (value: IconName) => { selectedIcon.value = { name: value, label: iconLabels[value] } },
})
const size = ref<string | undefined>('30px')
const color = ref<string>()
const query = ref('')
const visibleGroups = computed(() => {
  const term = query.value.trim().toLowerCase()
  if (!term) return iconGroups
  return iconGroups.map(({ label, names }) => ({
    label,
    names: names.filter(key => key.includes(term) || iconLabels[key].toLowerCase().includes(term)),
  })).filter(group => group.names.length)
})
</script>

<template>
  <PreviewFrame name="YmIcon">
    <template #preview>
      <YmIcon :name="selectedIcon.name" :size="size" :color="color" :aria-label="selectedIcon.label" />
    </template>
    <template #controls>
      <label>name
        <select v-model="name">
          <optgroup v-for="group in iconGroups" :key="group.label" :label="group.label">
            <option v-for="key in group.names" :key="key" :value="key">{{ key }} · {{ iconLabels[key] }}</option>
          </optgroup>
        </select>
      </label>
      <label>size
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value] in sizes" :key="value">{{ value }}</option>
          <option v-for="value in ['14px', '16px', '20px', '24px', '30px', '32px']" :key="value">{{ value }}</option>
        </select>
      </label>
      <label>color
        <select v-model="color">
          <option :value="undefined">继承</option>
          <option value="var(--ym-color-primary)">主题色</option>
          <option value="var(--ym-color-success)">成功色</option>
        </select>
      </label>
    </template>
    <section class="example-section" aria-label="图标实际尺寸">
      <h3>实际尺寸对照</h3>
      <p>对比文字旁的轮廓和按钮里的加号。点击按钮可将对应尺寸应用到上方预览。</p>
      <div class="icon-samples">
        <div v-for="px in [14, 16, 20, 24]" :key="px" class="icon-sample" role="group" :aria-label="px + ' px'">
          <strong>{{ px }} px</strong>
          <span><YmIcon name="user" :size="px" />用户</span>
          <span><YmIcon name="user-add" :size="px" />新建用户</span>
          <YmButton shape="square" variant="outline" size="medium" :aria-label="'预览 ' + px + ' px 新建用户图标'"
            :aria-pressed="name === 'user-add' && size === px + 'px'" @click="name = 'user-add'; size = px + 'px'">
            <YmIcon name="user-add" :size="px" />
          </YmButton>
        </div>
      </div>
    </section>
    <section class="example-section icon-gallery">
      <div class="icon-gallery-header">
        <h3>内置图标</h3>
        <input v-model="query" type="search" aria-label="查找图标" placeholder="搜索中文或英文名" />
      </div>
      <section v-for="group in visibleGroups" :key="group.label" class="icon-group" :aria-label="group.label">
        <h4>{{ group.label }} <span>{{ group.names.length }}</span></h4>
        <div class="icon-grid">
          <button v-for="key in group.names" :key="key" type="button" class="icon-tile"
            :aria-label="iconLabels[key] + ' · ' + key" :aria-pressed="key === name" @click="name = key">
            <YmIcon :name="key" :size="size" />
            <span>{{ iconLabels[key] }}</span>
            <span class="icon-key">{{ key }}</span>
          </button>
        </div>
      </section>
      <p v-if="!visibleGroups.length" role="status">没有匹配的图标</p>
    </section>
  </PreviewFrame>
</template>

<style scoped>
.icon-samples { display: grid; gap: .75rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); }
.icon-sample {
  display: grid;
  gap: .5rem;
  padding: .75rem;
  justify-items: start;
  border: 1px solid var(--demo-rule);
  border-radius: var(--ym-radius);
  font-size: .875rem;
}
.icon-sample strong { font-variant-numeric: tabular-nums; }
.icon-sample span { display: inline-flex; gap: .5rem; align-items: center; min-height: 24px; }
.icon-sample .ym-button[aria-pressed='true'] { color: var(--ym-color-primary); border-color: currentColor; }
</style>
