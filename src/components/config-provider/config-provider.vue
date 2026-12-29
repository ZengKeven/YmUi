<script setup lang="ts" vapor>
import { computed } from 'vue'
import { themeVariables } from './theme'
import type { ConfigProviderProps } from './types'

defineOptions({ name: 'YmConfigProvider' })
const props = defineProps<ConfigProviderProps>()

const variables = computed(() => themeVariables(props))
</script>

<template>
  <div class="ym-theme" data-ym-provider :data-theme="mode" :data-size="size" :data-ym-palette="theme ? '' : undefined" :style="variables">
    <slot />
  </div>
</template>
