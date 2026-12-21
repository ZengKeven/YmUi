<script setup lang="ts" vapor>
import { YmButton } from '../button'
import { YmIcon } from '../icon'
import { itemAttrs } from './item-attrs'
import type { MenuLeaf, MenuValue } from './types'

defineOptions({ name: 'YmMenuChildren' })
const props = defineProps<{ items: readonly MenuLeaf[]; selected?: MenuValue }>()
const emit = defineEmits<{ select: [value: MenuValue] }>()
</script>

<template>
  <ul class="ym-menu__list">
    <li v-for="item in props.items" :key="item.value">
      <YmButton class="ym-menu__item" :href="item.href" :content="item.label"
        v-bind="itemAttrs(props.selected === item.value)" @click="emit('select', item.value)">
        <template v-if="item.icon" #icon><YmIcon :name="item.icon" /></template>
      </YmButton>
    </li>
  </ul>
</template>
