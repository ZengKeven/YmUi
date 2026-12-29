<script setup lang="ts" vapor>
defineProps<{ provider?: boolean }>()
</script>

<template>
  <ConfigProvider v-if="provider" mode="light" size="small" :radius="0" :theme="{ light: { primary: '#446688' } }">
    <YmButton>根配置</YmButton>
  </ConfigProvider>
  <template v-else>
    <YmButton>应用设置</YmButton>
    <YmButton size="medium">显式尺寸</YmButton>
  </template>
</template>
