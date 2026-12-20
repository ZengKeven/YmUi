<script setup lang="ts" vapor>
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { YmButton, YmIcon, YmSwitch, YmTabPanel as TTabPanel, YmTabs, type ControlSize } from '../../src'
import PreviewFrame from './PreviewFrame.vue'
import { sizes } from './settings'

const active = ref<string | number>('home')
const tabs = useTemplateRef<{ focusActive(): void }>('tabs')
const noteField = useTemplateRef<HTMLInputElement>('noteField')
const note = ref('')
const scheduleNote = ref('')
const cleared = ref(false)
const many = ref(false)
const extraTabs = ['采购', '入库', '出库', '调拨', '库存', '盘点', '结算']
watch(many, enabled => {
  if (!enabled && extraTabs.includes(String(active.value))) active.value = 'home'
})

function openSchedule() {
  active.value = 'schedule'
  nextTick(() => tabs.value?.focusActive())
}

function clearNote() {
  note.value = ''
  cleared.value = true
  nextTick(() => noteField.value?.focus())
}

const size = ref<ControlSize>()
const showIcons = ref(true)
</script>

<template>
  <PreviewFrame name="YmTabs">
    <template #preview>
      <YmTabs v-model="active" ref="tabs" :size="size">
        <t-tab-panel value="home">
          <template #label><YmIcon v-if="showIcons" name="home" />首页</template>
          <template #action>
            <YmButton variant="text" theme="primary" @click="openSchedule">查看日程</YmButton>
          </template>
          今天有 2 项日程。
        </t-tab-panel>
        <t-tab-panel value="schedule">
          <template #label><YmIcon v-if="showIcons" name="calendar" />日程</template>
          <template #action>共 2 项</template>
          <ul class="tabs-demo-agenda">
            <li><time>09:30</time> 采购例会</li>
            <li><time>14:00</time> 库存盘点</li>
          </ul>
          <label class="tabs-demo-note">日程备注
            <input v-model="scheduleNote" type="text" placeholder="记录日程安排" />
          </label>
        </t-tab-panel>
        <t-tab-panel value="tasks">
          <template #label><YmIcon v-if="showIcons" name="list-view" />事项</template>
          <template #action>
            <YmButton variant="text" :disabled="!note" @click="clearNote">清空备注</YmButton>
          </template>
          <label class="tabs-demo-note">事项备注
            <input ref="noteField" v-model="note" type="text" placeholder="记录待办事项" @input="cleared = false" />
          </label>
          <span role="status">{{ cleared ? '备注已清空' : '' }}</span>
        </t-tab-panel>
        <t-tab-panel v-for="name in (many ? extraTabs : [])" :key="name" :value="name" :label="name">
          {{ name }}单据
        </t-tab-panel>
      </YmTabs>
    </template>
    <template #controls>
      <label>选项卡尺寸
        <select v-model="size">
          <option :value="undefined">继承</option>
          <option v-for="[value, label] in sizes" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
      <label>更多页签 <YmSwitch v-model="many" /></label>
      <label>显示图标 <YmSwitch v-model="showIcons" /></label>
    </template>
  </PreviewFrame>
</template>

<style scoped>
.tabs-demo-agenda { display: grid; gap: .4em; margin: 0; padding: 0; list-style: none; }
.tabs-demo-agenda time { margin-inline-end: .5em; font-variant-numeric: tabular-nums; }
.tabs-demo-note { display: flex; flex-wrap: wrap; align-items: center; gap: .5em; }
.tabs-demo-agenda + .tabs-demo-note { margin-top: .75em; }
.tabs-demo-note input {
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  padding: .25em .5em;
  border: 1px solid var(--ym-color-border);
  border-radius: var(--ym-radius);
  background: var(--ym-color-surface);
  color: var(--ym-color-text);
  font: inherit;
}
</style>
