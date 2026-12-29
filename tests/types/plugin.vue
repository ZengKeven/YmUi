<script setup lang="ts" vapor>
import { reactive, type App } from 'vue'
import YmUI, { type YmUIOptions } from '../../src'

const options = reactive<YmUIOptions>({ mode: 'auto', theme: { light: { primary: '#28664c' } } })
function install(app: App) {
  app.use(YmUI)
  app.use(YmUI, options)
  app.use(YmUI, { size: 'extra-small', radius: 0 })
  // @ts-expect-error 全局尺寸和单个控件使用相同的四档取值。
  app.use(YmUI, { size: 'mini' })
  // @ts-expect-error 主题配色需要按 light 和 dark 分组。
  app.use(YmUI, { theme: { primary: '#28664c' } })
}
</script>

<template>
  <ConfigProvider :mode="options.mode">
    <YmButton size="large" @click="event => event.preventDefault()">保存</YmButton>
    <!-- @vue-expect-error 全局注册的组件也要检查属性类型。 -->
    <YmButton size="mini" />
  </ConfigProvider>
</template>
