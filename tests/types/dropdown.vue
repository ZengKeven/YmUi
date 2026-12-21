<script setup lang="ts" vapor>
import { YmDropdown, YmPopup, type DropdownTrigger, type PopupTrigger } from '../../src'

const triggers: DropdownTrigger[] = ['hover', 'click', 'focus', 'context-menu']
const all: PopupTrigger[] = [...triggers, 'manual', 'mousedown']
</script>

<template>
  <YmPopup v-for="item in all" :key="item" :trigger="item" />
  <YmDropdown v-for="item in triggers" :key="item" :trigger="item" />
  <!-- @vue-expect-error 手动模式仅用于 Popup。 -->
  <YmDropdown trigger="manual" />
  <!-- @vue-expect-error 按下触发不属于下拉菜单。 -->
  <YmDropdown trigger="mousedown" />
</template>
