<script lang="ts">
import { defineComponent } from 'vue'

// 保留普通 script，避免项目的 features.vapor 将父组件也编译成 Vapor。
export default defineComponent({
  data() {
    return {
      delivery: 'standard',
      options: [
        { value: 'standard', label: '普通配送', code: 'STD' },
        { value: 'express', label: '次日达', code: 'EXP' },
      ],
    }
  },
})
</script>

<template>
  <YmSelect v-model="delivery" :options="options" aria-label="配送方式">
    <template #option="{ option, selected }">
      {{ option.label }}（{{ option.code }}）{{ selected ? '已选' : '' }}
    </template>
  </YmSelect>
  <output>{{ delivery }}</output>
  <YmButton @click="delivery = 'standard'">恢复普通配送</YmButton>
</template>
