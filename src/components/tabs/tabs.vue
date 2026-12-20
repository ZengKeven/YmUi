<script setup lang="ts" vapor>
import { computed, nextTick, provide, ref, shallowReactive, useModel, useTemplateRef, watch } from 'vue'
import { YmButton } from '../button'
import { YmIcon } from '../icon'
import { tabsKey } from './context'
import tabsProps from './props'
import type { TabPanelProps, TabValue } from './types'

defineOptions({ name: 'YmTabs' })
const props = defineProps(tabsProps)
const emit = defineEmits<{ 'update:modelValue': [value: TabValue]; change: [value: TabValue] }>()
defineSlots<{ default?: () => unknown }>()

const model = useModel(props, 'modelValue')
const panels = shallowReactive<TabPanelProps[]>([])
const tablist = useTemplateRef<HTMLDivElement>('tablist')
const actions = useTemplateRef<HTMLDivElement>('actions')
const active = computed(() => panels.find(panel => panel.value === model.value)?.value ?? panels[0]?.value)

provide(tabsKey, {
  tablist,
  actions,
  active,
  register(panel) {
    panels.push(panel)
    return () => panels.splice(panels.indexOf(panel), 1)
  },
  select(value) {
    if (value === active.value) return
    model.value = value
    emit('change', value)
  },
})

const overflow = ref(false)
function currentTab() {
  return tablist.value?.querySelector<HTMLButtonElement>(':scope > [aria-selected="true"]')
}

function revealActive() {
  const tab = currentTab()
  const list = tablist.value
  if (!list || !tab) return
  const area = list.getBoundingClientRect()
  const item = tab.getBoundingClientRect()
  if (item.left < area.left) list.scrollLeft += item.left - area.left
  else if (item.right > area.right) list.scrollLeft += item.right - area.right
}

function focusActive() {
  revealActive()
  currentTab()?.focus({ preventScroll: true })
}
defineExpose({ focusActive })

watch([tablist, () => panels.length], ([list], _, onCleanup) => {
  if (!list) return
  let frame = 0
  // 以整条标签栏为准，避免分页按钮本身改变溢出判断。
  const sync = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      overflow.value = list.scrollWidth > (list.parentElement?.clientWidth ?? list.clientWidth) + 1
      nextTick(revealActive)
    })
  }
  const observer = new ResizeObserver(sync)
  observer.observe(list)
  for (const tab of Array.from(list.children)) observer.observe(tab)
  sync()
  onCleanup(() => {
    cancelAnimationFrame(frame)
    observer.disconnect()
  })
}, { flush: 'post' })
watch(active, () => nextTick(revealActive), { flush: 'post' })

function adjacent(delta: number) {
  const current = currentTab()
  if (!current) return
  const next = delta < 0 ? current.previousElementSibling : current.nextElementSibling
  if (next instanceof HTMLElement) next.click()
  nextTick(focusActive)
}

function moveFocus(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const list = event.currentTarget as HTMLElement
  const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]'))
  const index = tabs.indexOf(event.target as HTMLButtonElement)
  if (index === -1) return
  let next: number
  switch (event.key) {
    case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break
    case 'ArrowRight': next = (index + 1) % tabs.length; break
    case 'Home': next = 0; break
    case 'End': next = tabs.length - 1; break
    default: return
  }
  event.preventDefault()
  tabs[next].focus()
  tabs[next].click()
}
</script>

<template>
  <div class="ym-tabs" :data-size="props.size">
    <div class="ym-tabs__header">
      <div class="ym-tabs__strip">
        <YmButton v-if="overflow" class="ym-tabs__arrow" variant="text" shape="square" aria-label="上一个页签"
          :disabled="active === panels[0]?.value" @click="adjacent(-1)"><YmIcon name="chevron-left" /></YmButton>
        <div ref="tablist" class="ym-tabs__list" role="tablist" aria-label="选项卡" @keydown="moveFocus"></div>
        <YmButton v-if="overflow" class="ym-tabs__arrow" variant="text" shape="square" aria-label="下一个页签"
          :disabled="active === panels.at(-1)?.value" @click="adjacent(1)"><YmIcon name="chevron-right" /></YmButton>
      </div>
      <div ref="actions" class="ym-tabs__actions"></div>
    </div>
    <slot />
  </div>
</template>
