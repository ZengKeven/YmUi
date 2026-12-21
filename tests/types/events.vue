<script setup lang="ts" vapor>
import { ref } from 'vue'
import { YmButton, YmCalendar, YmSwiper, type SwiperChangeSource } from '../../src'

const current = ref(0)
const month = ref('')
const source = ref<SwiperChangeSource>()
function handleClick(event: MouseEvent) {
  event.preventDefault()
}
</script>

<template>
  <YmButton href="#order" data-id="1" :onClick="handleClick" />
  <YmButton content="保存" @click="handleClick" />
  <YmSwiper v-model:current="current" @change="(index, context) => { current = index; source = context.source }" />
  <YmCalendar @month-change="month = $event" />
  <!-- @vue-expect-error 轮播事件不会返回鼠标事件。 -->
  <YmSwiper @change="handleClick" />
</template>
