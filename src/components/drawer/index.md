---
category: 反馈组件
---

# YmDrawer 抽屉

从页面或容器边缘滑出面板，方便用户查看详情、填写表单，并在收起后回到原来的操作位置。

## 交互示例

<ComponentDemo name="drawer" />

点击「编辑配送备注」，修改备注并保存。取消或按 Esc 会放弃本次修改。打开「局部显示」可以把抽屉限制在示例区内，切换到「推开」可观察配送单如何随面板移动。

拖动边缘或用方向键调整后，「面板尺寸」会显示新的像素值。局部示例会禁用放不下的预设尺寸。切换方向或展开方式时，若当前尺寸超出可用范围，示例会自动改用 `50%`。

## 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | — | 受控显示状态，支持 `v-model:visible`。 |
| defaultVisible | `boolean` | `false` | 省略 `visible` 时的初始显示状态。 |
| placement | `left / right / top / bottom` | `right` | 面板滑入的方向。 |
| mode | `overlay / push` | `overlay` | 覆盖内容，或沿打开方向推开挂载容器内的同级元素。 |
| size | `number \| string` | `small` | 左右抽屉的宽度或上下抽屉的高度。`small`、`medium`、`large` 分别为 300、500、760 px。支持数字、数字字符串和 CSS 长度，如 `50%`，最大不超过可用空间。 |
| controlSize | `extra-small / small / medium / large` | 继承，初始为 `medium` | 调整字号、内边距和内置按钮尺寸，独立于面板宽高。 |
| sizeDraggable | `boolean \| DrawerSizeDragLimit` | `false` | 拖动面板内侧边缘调节尺寸。可用 `{ min, max }` 指定像素范围，默认从 8 px 到容器可用宽度或高度。修改 `size` 或 `placement` 时重置拖拽结果。 |
| header | `boolean \| string` | `true` | 标题文字。默认有文字或标题插槽才显示标题，传 `false` 隐藏标题。关闭按钮可单独显示。 |
| body | `string` | — | 抽屉正文，插槽优先。 |
| default | `string` | — | 未提供正文插槽和 `body` 时的后备文字。 |
| footer | `boolean \| null` | `true` | 底部操作栏，设为 `false` 或 `null` 隐藏。 |
| confirmBtn | `DrawerFooterButton` | `true` | 确认按钮。默认显示「确认」。 |
| cancelBtn | `DrawerFooterButton` | `true` | 取消按钮。默认显示「取消」。 |
| closeBtn | `boolean \| string` | `false` | 传 `true` 显示右上角关闭图标，也可指定文字。 |
| showOverlay | `boolean` | `true` | 显示遮罩。关闭后仍可操作面板外的页面。 |
| closeOnOverlayClick | `boolean` | `true` | 点击遮罩时请求关闭。 |
| closeOnEscKeydown | `boolean` | `true` | 按 Esc 时请求关闭，与 `closeBtn` 独立。 |
| preventScrollThrough | `boolean` | `true` | 视口抽屉打开期间锁定页面滚动。局部显示时不锁定页面。 |
| lazy | `boolean` | `false` | 第一次打开时才挂载内容。默认关闭后保留表单等内部状态。 |
| destroyOnClose | `boolean` | `false` | 初始关闭时不挂载，关闭动画结束后销毁内容，下次打开时重新创建。 |
| attach | `string \| HTMLElement \| function` | 原位置 | 可传选择器、元素，或接收来源元素并返回目标元素或选择器的函数。 |
| showInAttachedElement | `boolean` | `false` | 在定位容器内显示。请给容器设置 `position: relative` 和可用高度。 |
| drawerClassName | `string` | — | 添加到抽屉根元素的类名，原生属性也会透传给根元素。 |
| zIndex | `number` | `1500` | 根元素的 CSS 层级。带遮罩的视口抽屉使用浏览器原生模态层，按打开顺序叠放。 |

`DrawerFooterButton` 支持布尔值、文字和 [YmButton 的属性对象](../button/index.md)，例如 `{ content: '保存', loading: saving }`。传 `false` 或 `null` 可隐藏单个按钮。右侧抽屉先显示确认，再显示取消，其他方向的顺序相反。

抽屉继承声明位置最近的 `ConfigProvider`，嵌套时逐项覆盖，挂载到外部元素后也随来源配置更新。局部 `controlSize` 优先于全局 `size`。全局 `mode` 和 `theme` 决定面板、文字、分隔线及按钮配色，支持跟随系统。全局 `radius` 控制面板朝向页面内侧的两个角和操作按钮，设为 `0` 可使用直角。

## 事件

| 名称 | 参数 | 触发时机 |
| --- | --- | --- |
| before-open | 无 | 开始打开，包括初始显示时。 |
| before-close | 无 | 显示状态从打开变为关闭时。 |
| confirm | `{ e: MouseEvent }` | 点击确认按钮。由调用方决定何时关闭。 |
| cancel | `{ e: MouseEvent }` | 点击取消按钮，随后请求关闭。 |
| close-btn-click | `{ e: MouseEvent }` | 点击右上角关闭按钮，随后请求关闭。 |
| overlay-click | `{ e: MouseEvent }` | 点击遮罩，即使禁用了遮罩关闭也会触发。 |
| esc-keydown | `{ e: KeyboardEvent }` | 允许 Esc 关闭时，最上层抽屉收到 Esc。输入法选字期间忽略。 |
| close | `DrawerCloseContext` | 用户请求关闭时触发，包含原始事件 `e` 和来源 `trigger`，来源为 `cancel`、`close-btn`、`overlay` 或 `esc`。 |
| update:visible | `boolean` | 紧随 `close` 发出 `false`，用于同步显示状态。 |
| size-drag-end | `DrawerSizeDragContext` | 松开指针或用键盘调整尺寸后触发，包含原始事件 `e` 和调整后的像素值 `size`。 |

## 插槽

| 名称 | 说明 |
| --- | --- |
| header | 自定义标题，优先于标题文字。 |
| default | 自定义正文，优先于 `#body`。 |
| body | 备用正文，优先于 `body` 和 `default` 属性。 |
| closeBtn | 自定义关闭按钮内部内容，优先于关闭文字或图标。提供插槽即显示按钮。 |
| footer | 替换整个操作栏，接收 `{ confirm, cancel }`，可直接绑定到自定义按钮的点击事件。 |
| confirmBtn | 替换默认确认按钮，接收 `{ confirm }`。 |
| cancelBtn | 替换默认取消按钮，接收 `{ cancel }`。 |

## 使用指南

确认时可以先校验或等待保存完成，再把 `visible` 设为 `false`。开启拖拽后，也可以用 Tab 聚焦调节手柄，按方向键移动 10 px，按 Home 或 End 调到最小或最大尺寸。

```vue
<script setup lang="ts" vapor>
import { ref } from 'vue'
import { YmButton, YmDrawer, YmTextarea } from 'ym-ui-vapor'
import 'ym-ui-vapor/style.css'

const visible = ref(false)
const note = ref('')
const draft = ref('')

function save() {
  note.value = draft.value.trim()
  visible.value = false
}
</script>

<template>
  <p>{{ note || '暂无备注' }}</p>
  <YmButton @click="draft = note; visible = true">编辑备注</YmButton>
  <YmDrawer v-model:visible="visible" header="编辑备注" close-btn confirm-btn="保存" @confirm="save">
    <YmTextarea v-model="draft" aria-label="备注" />
  </YmDrawer>
</template>
```
