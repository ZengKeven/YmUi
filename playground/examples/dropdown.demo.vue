<script setup lang="ts" vapor>
import { computed, ref } from 'vue'
import { YmButton, YmDropdown, YmIcon, YmSwitch, type DropdownOption, type DropdownProps } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const trigger = ref<DropdownProps['trigger']>('hover')
const placement = ref<DropdownProps['placement']>('bottom-left')
const size = ref<DropdownProps['size']>()
const disabled = ref(false)
const hideAfterItemClick = ref(true)

const pinned = ref(false)
const othersOpen = ref(true)
const otherTabs = ['入库单', '库存查询']
const feedback = ref('')
const options = computed<DropdownOption[]>(() => [
  { value: 'pin', content: pinned.value ? '取消固定当前页签' : '固定当前页签', active: pinned.value, divider: true },
  { value: 'close', content: othersOpen.value ? `关闭其他页签（${otherTabs.length}）` : '关闭其他页签（仅剩当前页）', prefixIcon: 'close', theme: 'error', disabled: !othersOpen.value },
  { value: 'restore', content: othersOpen.value ? '恢复其他页签（无已关闭页签）' : `恢复其他页签（${otherTabs.length}）`, prefixIcon: 'undo', disabled: othersOpen.value },
])

function handleAction(option: DropdownOption) {
  if (option.value === 'pin') {
    pinned.value = !pinned.value
    feedback.value = pinned.value ? '已固定采购订单' : '已取消固定采购订单'
  } else {
    othersOpen.value = option.value === 'restore'
    feedback.value = `已${othersOpen.value ? '恢复' : '关闭'} ${otherTabs.length} 个页签`
  }
}
</script>

<template>
  <PreviewFrame name="YmDropdown">
    <template #preview>
      <div class="dropdown-demo">
        <div class="dropdown-demo__tabs">
          <strong>采购订单{{ pinned ? '（已固定）' : '' }}</strong>
          <span v-for="tab in (othersOpen ? otherTabs : [])" :key="tab">{{ tab }}</span>
        </div>
        <YmDropdown :options="options" :trigger="trigger" :placement="placement" :size="size"
          :hide-after-item-click="hideAfterItemClick" :disabled="disabled" @click="handleAction">
          <YmButton variant="outline" :size="size" :disabled="disabled">
            页签操作 <YmIcon name="chevron-down" />
          </YmButton>
        </YmDropdown>
        <span class="dropdown-demo__feedback" role="status">{{ feedback }}</span>
      </div>
    </template>
    <template #controls>
      <label>触发方式
        <select v-model="trigger">
          <option value="hover">悬停</option><option value="click">点击</option>
          <option value="focus">聚焦</option><option value="context-menu">右键</option>
        </select>
      </label>
      <label>菜单位置
        <select v-model="placement">
          <option value="bottom-left">下方靠左</option><option value="bottom-right">下方靠右</option>
          <option value="top-left">上方靠左</option><option value="top-right">上方靠右</option>
        </select>
      </label>
      <label>菜单尺寸
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value, label] in sizes" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
      <label>执行后收起 <YmSwitch v-model="hideAfterItemClick" /></label>
      <label>禁用菜单 <YmSwitch v-model="disabled" /></label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.dropdown-demo {
  container: dropdown-example / inline-size;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: .375rem .75rem;
  width: 100%;
}
.dropdown-demo__tabs {
  display: flex;
  flex-wrap: wrap;
  align-content: center;
  gap: .25rem .75rem;
  white-space: nowrap;
  color: var(--ym-color-text);
}
.dropdown-demo__feedback { grid-column: 1 / -1; min-height: 1.5em; font-size: .8125rem; }
.dropdown-demo__tabs strong { color: var(--ym-color-primary); }
@container dropdown-example (width < 26rem) {
  .dropdown-demo__tabs { grid-column: 1 / -1; gap: .25rem .5rem; font-size: .875rem; }
  .dropdown-demo__feedback { grid-area: 2 / 1; }
}
@container dropdown-example (width < 16rem) {
  .dropdown-demo__tabs { min-height: calc(2lh + .25rem); }
  .dropdown-demo__feedback { min-height: 2lh; display: flex; align-items: center; text-wrap: balance; }
}
</style>
