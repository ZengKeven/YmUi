---
category: 基础组件
---

# YmDescriptions 描述列表

将字段名称和值成对排列，适合展示采购订单、收货信息等只读详情。

## 交互示例

<ComponentDemo name="descriptions" />

## 属性

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| YmDescriptions.column | `number` | `2` | 每行可容纳的描述项数。标签和内容合为一列。 |
| YmDescriptions.labelWidth | `number` 或 `string` | 标签与内容按 1∶2 分配 | 统一设置标签宽度。数值按像素计算，字符串可传 CSS 长度，如 `6rem`。跨列项的标签与其他标签同宽，内容占满剩余空间。 |
| YmDescriptions.size | `extra-small / small / medium / large` | 继承，初始为 `medium` | 设置文字大小和单元格内边距。 |
| YmDescriptionsItem.label | `string` 或 `number` | — | 左侧的字段名称，可通过 `#label` 插槽自定义。 |
| YmDescriptionsItem.content | `string` 或 `number` | — | 右侧的字段值，支持数字 `0`。也可通过插槽传入内容。 |
| YmDescriptionsItem.colSpan | `number` | `1` | 占用的列数。大于父组件的 `column` 时占满一行。 |
| YmDescriptionsItem.rowSpan | `number` | `1` | 占用的行数。标签和内容一起跨行。 |

列数与跨行、跨列数均使用正整数。描述列表继承最近的 `ConfigProvider`，嵌套配置逐项覆盖。局部 `size` 优先于全局尺寸。`mode` 和 `theme` 控制文字、标签底色、内容背景及分隔线的配色。`radius` 控制列表外边框的圆角，设为 `0` 可显示直角。

## 事件

无自定义事件。

## 插槽

| 名称 | 说明 |
| --- | --- |
| YmDescriptions.default | 按展示顺序放入 `YmDescriptionsItem`。 |
| YmDescriptionsItem.label | 自定义左侧标签，优先于 `label` 属性。 |
| YmDescriptionsItem.default | 自定义右侧内容，可传入文本、链接或其他组件，优先于 `content` 属性。 |
| YmDescriptionsItem.content | 命名内容插槽，同时提供默认插槽时优先显示此插槽。 |

## 使用指南

多行单元格默认居中。明细页并排展示供应商、长地址和送货记录时，可以在列表或单个 `YmDescriptionsItem` 上设置 `style="--ym-descriptions-align: start"`，让标签与内容从顶部对齐。示例中选择三列、供应商占两列两行，再打开「地址与送货次数」和「顶部对齐」即可对照。

给详情区域设置 `container-type: inline-size`，按可用宽度限制列数。示例每个字段预留 15 rem，容器小于 45 rem 时最多两列，小于 30 rem 时改为一列。标签宽度设为 6 rem 时仍能放下完整日期。机构名按内容换行，日期用 `white-space: nowrap` 保持完整。

```css
.order-details { container: order / inline-size; }
@container order (width < 45rem) {
  .order-details .ym-descriptions { --ym-descriptions-limit: 2; }
}
@container order (width < 30rem) {
  .order-details .ym-descriptions { --ym-descriptions-limit: 1; }
}
@container order (width < 15rem) {
  .order-details .ym-descriptions__item { display: block; }
}
```

列数上限与 `column` 取较小值，`colSpan` 跟随实际列数。容器变宽时恢复请求的列数与跨度。

下例将标签宽度统一设为 80 像素。收货仓库跨两行显示，右侧排列交货日期和采购员。最后一项用两列展示收货说明。

```vue
<script setup lang="ts" vapor>
import { YmDescriptions, YmDescriptionsItem } from 'ym-ui-vapor'
import 'ym-ui-vapor/style.css'
</script>

<template>
  <YmDescriptions :column="2" :label-width="80">
    <YmDescriptionsItem label="收货仓库" content="杭州一号仓" :row-span="2" />
    <YmDescriptionsItem label="交货日期">
      <time datetime="2026-11-30">2026-11-30</time>
    </YmDescriptionsItem>
    <YmDescriptionsItem label="采购员" content="林悦" />
    <YmDescriptionsItem label="收货说明" :col-span="2">到仓前请电话联系采购员。</YmDescriptionsItem>
  </YmDescriptions>
</template>
```
