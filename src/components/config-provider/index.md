---
category: 全局配置
---

# ConfigProvider 全局配置

在应用根节点统一指定主题、尺寸和圆角。按钮上显式指定的尺寸优先。

## 交互示例

<ComponentDemo name="config-provider" />

## 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| mode | `light / dark / auto` | 继承，初始为 `light` | 设置配色模式。`auto` 随系统切换。 |
| size | `extra-small / small / medium / large` | 继承，初始为 `medium` | 设置后代控件的尺寸。 |
| radius | `number / string` | 继承，初始为 `0.375rem` | 设置圆角。数字按像素计算，字符串接受 CSS 长度。 |
| theme | `{ light?: ThemeColors, dark?: ThemeColors }` | 继承 | 分别覆盖浅色和深色配色。 |

`ThemeColors` 支持 `primary`、`success`、`warning`、`danger`、`surface`、`text`、`border` 和 `onAccent`。

`text` 设置主题区域的默认文字颜色，`onAccent` 设置彩色填充按钮的文字颜色。深色模式下两者默认为 `#ffffff`，可分别覆盖。按钮内的图标和加载指示器默认继承按钮文字颜色。

## 事件

无自定义事件。

## 插槽

| 名称 | 说明 |
| --- | --- |
| default | 放置需要共享主题、尺寸和圆角配置的组件。 |

## 使用指南

从 `0.2.0` 开始，可在应用入口通过 `app.use(YmUI, options)` 设置当前挂载元素及其后代的默认配置。`YmUIOptions` 支持上表中的四项属性，均可省略。只需要全局注册组件时使用 `app.use(YmUI)`。

```ts
import { createVaporApp, reactive } from 'vue'
import YmUI, { type YmUIOptions } from 'ym-ui-vapor'
import 'ym-ui-vapor/style.css'
import App from './App.vue'

const options = reactive<YmUIOptions>({
  mode: 'auto',
  size: 'medium',
  radius: 6,
  theme: { light: { primary: '#28664c' }, dark: { primary: '#83d3ac' } },
})

createVaporApp(App).use(YmUI, options).mount('#app')
```

修改响应式对象的 `options.size` 或 `options.mode` 会更新应用配置。使用插件配置时，无需再包裹 `ConfigProvider`。

以根字号 16 px 为例，特小、小、中、大四档高度分别为 20、24、32、40 px，字号分别为 11、12、14、16 px。特小档适合桌面密集操作。触屏优先中档或大档，紧凑场景也可以在宿主中单独扩大命中范围，并留出相邻操作间距。

常规按钮可用约为控件高度五分之一的圆角，单独的筛选动作可用胶囊形。全局配置保留显式半径，设为 `0` 即为直角。

也可以在 `App.vue` 根节点使用一个 `ConfigProvider`。下面的按需导入示例无需安装插件。如果已调用 `app.use(YmUI)` 全局注册组件，可省略组件导入。

```vue
<script setup lang="ts" vapor>
import { ConfigProvider, YmButton } from 'ym-ui-vapor'
import 'ym-ui-vapor/style.css'
</script>

<template>
  <ConfigProvider mode="auto" size="large" :radius="8">
    <YmButton>保存</YmButton>
    <YmButton variant="outline">取消</YmButton>
  </ConfigProvider>
</template>
```
