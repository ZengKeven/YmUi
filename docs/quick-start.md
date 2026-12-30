# ym-ui-vapor 0.3.0 快速上手

项目中多数页面都用到组件库时，选**全局注册**。只用到少数组件时，选**按需导入**。两种方式都可以在一处设置全局主题、控件大小和圆角。

## 1. 安装

请使用 Node.js 26 或更高版本。在业务项目根目录安装组件库及配套的 Vue 版本。

```sh
npm install --save-exact ym-ui-vapor@0.3.0 vue@3.6.0-rc.21
```

如果项目直接依赖 `@vue/compiler-sfc` 或 `@vue/compiler-core`，请固定到与 `vue` 完全相同的版本。仍使用 Vue `3.6.0-rc.20` 的项目请固定使用 `ym-ui-vapor@0.2.0`。以下示例使用普通 Vue 项目，样式在 `main.ts` 中引入一次即可。

## 2. 全局注册

在 `main.ts` 中通过 `app.use(YmUI, options)` 注册所有组件并设置全局样式，无需再包裹 `ConfigProvider`。

```ts
import { createApp, vaporInteropPlugin } from 'vue'
import YmUI from 'ym-ui-vapor'
import 'ym-ui-vapor/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(vaporInteropPlugin)
app.use(YmUI, {
  mode: 'auto',
  size: 'medium',
  radius: 6,
  theme: {
    light: { primary: '#28664c', onAccent: '#ffffff' },
    dark: { primary: '#83d3ac', onAccent: '#112b20' },
  },
})
app.mount('#app')
```

任意页面可以直接使用组件。

```vue
<template>
  <YmInput placeholder="请输入名称" />
  <YmButton>保存</YmButton>
</template>
```

已有项目如果在 `App.vue` 根节点使用了 `ConfigProvider`，调用 `app.use(YmUI)` 只注册组件，继续在根节点配置样式即可。

## 3. 按需导入

在 `main.ts` 中保留样式和 Vue 的 Vapor 兼容插件，省去 `YmUI` 的全局注册。

```ts
import { createApp, vaporInteropPlugin } from 'vue'
import 'ym-ui-vapor/style.css'
import App from './App.vue'

createApp(App).use(vaporInteropPlugin).mount('#app')
```

在使用组件的页面中按名称导入。需要统一样式时，在 `App.vue` 根节点用一个 `ConfigProvider` 包住应用内容。

```vue
<script setup lang="ts">
import { ConfigProvider, YmButton, YmInput } from 'ym-ui-vapor'

const theme = {
  light: { primary: '#28664c', onAccent: '#ffffff' },
  dark: { primary: '#83d3ac', onAccent: '#112b20' },
}
</script>

<template>
  <ConfigProvider mode="auto" size="medium" :radius="6" :theme="theme">
    <YmInput placeholder="请输入名称" />
    <YmButton>保存</YmButton>
  </ConfigProvider>
</template>
```

**纯 Vapor 项目**可在以上两种方式中改用 `createVaporApp(App)`，从 `vue` 导入 `createVaporApp`，省去 `vaporInteropPlugin`，并在单文件组件中使用 `<script setup lang="ts" vapor>`。

## 4. 全局配置速查

插件和根节点 `ConfigProvider` 使用相同的四项配置，均可省略。

| 配置 | 默认值 | 设置方式 |
| --- | --- | --- |
| `mode` 配色模式 | `light` | `light` 浅色、`dark` 深色、`auto` 跟随系统 |
| `theme` 主题颜色 | 内置配色 | 在 `light` 和 `dark` 中分别指定需要修改的颜色 |
| `size` 控件大小 | `medium` | `extra-small`、`small`、`medium`、`large`。根字号为 16px 时，按钮高度依次为 20、24、32、40px |
| `radius` 圆角 | `0.375rem` | 数字按像素计算，`6` 表示 6px，`0` 表示直角，也可传 `'0.5rem'` |

主题颜色可设置 `primary` 主色、`onAccent` 主色背景上的文字色、`success` 成功色、`warning` 警告色、`danger` 危险色、`surface` 控件背景色、`text` 文字色和 `border` 边框色。
