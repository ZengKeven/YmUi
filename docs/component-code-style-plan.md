# YmUi 组件代码风格与冗余修改计划（P0–P3）

2026-12-21 · 基线 `a26aed3` · [执行结果与限制](./component-code-style-results.md) · [检查报告](./component-code-style-review.md) · [组件测试清单](./component-test-checklist.md) · [包入口](../src/index.ts)

**先修三处会改变操作结果的问题，再处理图片尺寸与兼容性。** 用户勾选树节点时应看到正确的勾选状态，提交空字段时只执行生效规则，批量关闭提示时一个出错的回调不应留下其他提示。随后再减少重复校验和计算，保持现有组件的外观、键盘操作与公开用法。

本计划包含 **42 项任务**，覆盖 41 个组件目录、48 个公开组件（含 7 个公开子组件），以及 `Message`、`Notification` 和 `uploadFiles`。已按 P0 到 P3 执行，结果和提交见[逐项记录](./component-code-style-results.md#p0)。P0 表示优先修复，未据此认定线上故障等级。

[按组件查找任务](#按组件查找任务) · [回归测试与业务验收](#回归测试与业务验收) · [交付与回退](#交付与回退)

| 优先级 | 任务 | 处理依据 | 完成条件 |
| --- | ---: | --- | --- |
| [P0 正确性](#p0-修复选中校验和批量关闭) | 3 | 选中状态与值矛盾、校验结果错误、回调异常中断清理。 | 三条场景先复现再修复，各有独立测试。重置、表单提交和关闭回调无回归。 |
| [P1 兼容性](#p1-处理图片尺寸与兼容性风险) | 8 | 图片数字字符串失效。另有两处异常分类风险和五组兼容性验证。 | 第 4 个已复现问题修复。其余七项各有验证结论，行为有变动时给出依据和兼容说明。 |
| [P2 精简与复用](#p2-清理重复判断与共享逻辑) | 24 | 消除重复计算、未调用分支和重复校验，提取稳定的公共逻辑。 | 有引用核对和行为对照，所有直接调用组件均通过浏览器验证。行为不同或无明确收益时保留各自实现。 |
| [P3 代码风格](#p3-统一代码风格与内部组织) | 7 | 统一入口、类型、事件约定、样式组织和显式返回。 | 包导出、调用样例、交互与视觉保持兼容。四处额外 TS7030 消失，类型检查和整套浏览器测试通过。 |

## 四个已复现场景

| 任务 | 报告中的操作 | 修改后应观察到的结果 |
| --- | --- | --- |
| [P0-01](#p0-01-隔离树选择器与外层复选框组) · [树选择器](./component-code-style-review.md#L21) | 复选框组里的多选树已选华东，再点华南。 | 两行、两个复选框和两个标签均显示正确的选中结果，外层组保持原值。 |
| [P0-02](#p0-02-按实际生效的表单规则处理空值) · [表单](./component-code-style-review.md#L23) | 空串分别使用 `{ min: 3 }` 和 `{ min: 3, validator }`。 | 两项均跳过可选约束，后置回调执行 0 次。分成两条规则时回调仍执行。 |
| [P0-03](#p0-03-让批量关闭提示在回调抛错后继续) · [全局提示](./component-code-style-review.md#L22) | 关闭常驻 A、B，A 的回调抛错。再测 A 同时创建 C。 | A、B 都移除，C 保留。批次结束后可以捕获原错误。 |
| [P1-01](#p1-01-规范图片宽高的数字字符串) · [图片](./component-code-style-review.md#L24) | 宽高传入 `' 12 '` 和 `'12'`。 | 两者行内样式均为 `12px`，清空能移除旧样式。仅特定尺寸输入受影响，列为 P1。 |

## 执行原则

1. **按证据决定是否改代码。** 先把临时复现写入现有测试。对已复现问题，记录修复前失败与修复后通过的同一断言。风险项先验证错误能否到达该分支。若行为符合现有约定，提交测试或说明并记录保留理由。
2. **先固定行为，再提取公共代码。** 保留生产环境回退、类型缩窄、异步等待后的状态复查和卸载清理。[异常复核](./component-code-style-review.md#L320)涉及 14 个 `try`，其中 10 个含 `catch`，没有已证实能直接删除的捕获。另有 4 个只使用 `finally`。[子组件缺少父级的主动报错](./component-code-style-review.md#L335)继续保留。
3. **每改完一个组件就用浏览器操作。** 任务中的“回归”指现有测试入口，新增场景仍需补用例。共用代码变化时逐一验证受影响的组件与公开子组件，再继续下一组。按[组件索引](#按组件查找任务)查找路由和用例。基线的 [409 项测试](./component-code-style-review.md#L348)已在隔离目录复跑，修改后新增 63 项。
4. **按 P0 → P1 → P2 → P3 执行。** 同阶段按编号推进。列出的前置任务表示直接依赖，完成可指已修复或有充分证据保留原实现。源码和报告行号按上述基线定位，重命名后按符号追踪。勾选代表代码与自动化验收已完成并有记录。P1-07 的系统输入法实机验证单独记录，未计入通过项。

## P0 修复选中、校验和批量关闭

三个修复彼此独立。每项把复现用例与最小实现放在一起，避免同时重构底层控件。

### P0-01 隔离树选择器与外层复选框组

复现时树的值已经包含华东、华南，两个框仍禁用且未勾选。测试入口为 [tests/fixture/TreeSelectCases.vue](../tests/fixture/TreeSelectCases.vue)，地址 `/tests/fixture/`。

- **依据**　报告 [L224](./component-code-style-review.md#L224)
- **位置**　[tree-select/tree-select.vue L16](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-select.vue#L16)、[tree-select/tree-select.vue L225](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-select.vue#L225)、[checkbox/checkbox.vue L18](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/checkbox.vue#L18)、[select/select.vue L21](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/select.vue#L21)
- [x] 在 `TreeSelectCases.vue` 的表单里建一个带 `name` 的 `YmCheckboxGroup`，把多选树与普通多选都嵌入这个组，并为两者设置不同的字段名，树与普通选择器初值同为 `['east']`，外组使用独立值。参照 `YmSelect`，在树选择器内部调用 `provide(checkboxGroupKey, undefined)`，隔离外层组。维持树行、标签和内部框共用 `choose`，不向子框补造 `value`，不改公共复选框的分组规则。
- **验收**　初选华东时行与框均选中。点击华南行加选、点华南框取消、移除华东标签，三个动作各发一次 `update:modelValue` 和一次 `change`，值、勾选、`aria-selected` 一致。核对 `FormData` 中只有树的字段随之变化，外组值和事件计数保持不变。再验禁用层级、单选和重置，普通多选仍正常。
- **回归**　[tree-select L7](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/tree-select.spec.ts#L7)、[select](../tests/select.spec.ts)、[checkbox](../tests/checkbox.spec.ts)、[form L253](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/form.spec.ts#L253)

### P0-02 按实际生效的表单规则处理空值

未执行的后置约束能改变前一个可选规则的结果。按 [form/index.md L61](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/index.md#L61) 的顺序语义修复，不把同一对象里的所有约束改成并行执行。

- **依据**　报告 [L175](./component-code-style-review.md#L175)、[L326](./component-code-style-review.md#L326)
- **位置**　[form/validation.ts L129](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/validation.ts#L129)、[form/form-item.vue L39](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/form-item.vue#L39)、[form/index.md L61](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/index.md#L61)
- [x] 在 [tests/fixture/FormCases.vue](../tests/fixture/FormCases.vue) 加入两组顺序相反的混合规则。用同一个函数按原有键顺序取首个启用的约束，忽略元数据、`null`、`undefined` 和禁用的 `false`，保留 `min: 0`。取得键后再决定空值是否跳过。默认星号和 `aria-required` 读取各条规则的生效键，`requiredMark` 只覆盖星号显示。
- **验收**　空串下 `{ min: 3 }` 和 `{ min: 3, validator }` 都通过，后置回调调用 0 次。改为 `[{ min: 3 }, { validator }]` 时回调收到空串且只执行一次。`{ required: true, min: 3 }` 失败并标必填，`{ min: 3, required: true }` 跳过且不误标。复测 `0`、`false`、无效正则、同步抛错、异步拒绝、错误文案优先级及首错顺序，`validateOnly` 不写提示，真实提交结果一致。
- **回归**　[form L37](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/form.spec.ts#L37)、[orders](../tests/orders.spec.ts)

### P0-03 让批量关闭提示在回调抛错后继续

首条回调抛错时，后续常驻提示会留在页面上。清理完成后再抛错会改变错误出现的时机。单错保留原对象，可兼容现有按类型捕获的调用方。

- **依据**　报告 [L144](./component-code-style-review.md#L144)
- **位置**　[message/service.ts L59](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/message/service.ts#L59)、[message/service.ts L90](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/message/service.ts#L90)、[notification/service.ts L93](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/service.ts#L93)
- [x] 在 [tests/fixture/MessageCases.vue](../tests/fixture/MessageCases.vue) 设置两条常驻提示 A、B，A 关闭时先创建 C 再同步抛错。从调用开始时的快照逐条关闭，记录同步异常。建议单个异常原样重抛，多个异常按顺序放入 `AggregateError`，最后统一上报。不要改变句柄关闭的同步接口或新增对异步回调的等待，补充服务文档。
- **验收**　A、B 各关闭一次，C 留给下一轮，重复关闭旧句柄无副作用。跨位置多条提示都完成清理，空宿主和主题订阅释放。单错校验错误对象身份，多错检查顺序。通知队列不受影响，键盘关闭仍恢复焦点。
- **回归**　[message L50](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/message.spec.ts#L50)、[notification L49](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/notification.spec.ts#L49)、[theme L52](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/theme.spec.ts#L52)

## P1 处理图片尺寸与兼容性风险

**P1-01 是已复现的显示问题。** P1-02、P1-03 先确认异常分类风险。P1-04 至 P1-08 用测试明确已有约定和必要的保护，不把有意的行为差异统一掉。

### P1-01 规范图片宽高的数字字符串

已复现。带空格的数值字符串导致浏览器忽略尺寸声明，影响范围限于该输入方式。

- **依据**　报告 [L100](./component-code-style-review.md#L100)
- **位置**　[image/image.vue L82](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image/image.vue#L82)、[image/index.md L22](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image/index.md#L22)
- [x] 在 [tests/fixture/ImageCases.vue](../tests/fixture/ImageCases.vue) 为宽、高各加数字、含空格字符串、空值和 CSS 表达式。先排除缺省和纯空白，数字分支复用有限数值输出 `px`，其余合法 CSS 长度原样传递。先局部修复，再由 P2-02 提取可复用部分。
- **验收**　`12`、`"12"`、`" 12 "` 都得到 `12px`，`0` 有效。由数值改为空串或纯空白时旧样式清除。百分比、`rem`、`calc()`、`var()` 保留。检查行内宽高与实际布局、加载失败和切换图源。
- **回归**　[image L130](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/image.spec.ts#L130)

### P1-02 核实对话框捕获异常的范围

待核实。Vue 的错误处理配置会影响监听器异常是否能传到外层，先按实际传播路径决定改动。

- **依据**　报告 [L132](./component-code-style-review.md#L132)、[L134](./component-code-style-review.md#L134)、[L324](./component-code-style-review.md#L324)
- **位置**　[dialog/dialog.vue L78](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/dialog/dialog.vue#L78)、[dialog/mount.ts L20](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/dialog/mount.ts#L20)、[dialog/index.md L45](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/dialog/index.md#L45)
- [x] 先在 [tests/fixture/DialogCases.vue](../tests/fixture/DialogCases.vue) 分别让确认、取消、显隐更新和关闭监听器抛错，记录安装与未安装应用错误处理器时的结果。若发现误报或错误丢失，只用内层捕获包住业务处理函数，外层 `finally` 按打开轮次释放 `pending`。若框架已隔离监听器错误，保留现有行为并记录证据。
- **验收**　确认或取消回调抛错、拒绝只产生一次 `action-error`，输入保留且允许重试。返回 `false` 只阻止关闭。监听器异常不会被算作业务失败。复测受控与非受控、嵌套弹窗、旧请求在重开后返回、卸载与回焦。
- **回归**　[dialog L105](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/dialog.spec.ts#L105)、[orders](../tests/orders.spec.ts)

### P1-03 区分二维码容量错误和其他编码错误

待核实。已证实两类容量错误均会抛出异常，尚未发现合法输入触发非容量错误却显示容量不足的案例。模拟异常只用来检验分类逻辑。

- **依据**　报告 [L110–111](./component-code-style-review.md#L110-L111)、[L329](./component-code-style-review.md#L329)
- **位置**　[qrcode/encode.ts L5](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/qrcode/encode.ts#L5)、[qrcode/qrcode.vue L24](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/qrcode/qrcode.vue#L24)、[qrcode/qrcodegen.ts L357](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/qrcode/qrcodegen.ts#L357)
- [x] 在 [tests/fixture/QRCodeCases.vue](../tests/fixture/QRCodeCases.vue) 分别输入 7,090 个数字、1,800 个汉字并设置 H 级。另用隔离测试向适配器传入模拟的非容量 `RangeError`。若验证确认误分类，在 `encode.ts` 层处理已知容量失败，组件只识别明确的容量结果。若库仅提供消息字符串，将匹配和对应测试限制在适配层。保留 7,089 位上限和编码器的实际容量判定，第三方实现保持原样。
- **验收**　两种超量内容均清掉旧码并提示容量不足。空值仍显示占位，合法输入可恢复且能扫码。模拟参数错误保留原异常。Canvas 和 SVG 两条渲染路径都检查可访问名称、状态和图标。
- **回归**　[qrcode L116](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/qrcode.spec.ts#L116)

### P1-04 明确表单重置时谁提供默认值

兼容性验证。日历和上传读取当前默认值，日期选择器和复选组保留初始引用或副本，原地修改时结果可能不同。强行统一会改变部分表单重置的结果。

- **依据**　报告 [L69](./component-code-style-review.md#L69)、[L241](./component-code-style-review.md#L241)　·　**前置**　[P0-01](#p0-01-隔离树选择器与外层复选框组)、[P0-02](#p0-02-按实际生效的表单规则处理空值)
- **位置**　[form/form.vue L125](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/form.vue#L125)、[form/field-reset.ts](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/field-reset.ts)、[calendar/calendar.vue L30](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/calendar/calendar.vue#L30)、[upload/use-upload.ts L66](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/use-upload.ts#L66)、[checkbox/checkbox-group.vue L20](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/checkbox-group.vue#L20)、[tree-select/tree-select.vue L38](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-select.vue#L38)
- [x] 在同一组测试中记录挂载时的默认值、挂载后替换默认值、原地改数组、父组件接受或拒绝更新四类结果。分别触发 `YmForm` 的 `initial`、`empty`、局部重置、普通原生表单的重置和取消原生重置。区分字段数据、组件本地值和输入草稿三层。先把当前差异写入测试和文档。
- **验收**　`initial` 恢复已注册字段的初始值，`empty` 清空所选字段，未选字段不受影响，受控值以父级为准，草稿、搜索、临时选择和上传任务按现有职责清理。原生重置被取消时不重复恢复。每类控件列出预期来源和实际值。若统一来源会改变已有调用，保留现状并列明兼容差异。
- **回归**　[form L65](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/form.spec.ts#L65)、[calendar](../tests/calendar.spec.ts)、[date-picker](../tests/date-picker.spec.ts)、[time-picker](../tests/time-picker.spec.ts)、[upload](../tests/upload.spec.ts)、[image-upload](../tests/image-upload.spec.ts)、[checkbox](../tests/checkbox.spec.ts)、[select](../tests/select.spec.ts)、[tree-select](../tests/tree-select.spec.ts)

### P1-05 验证单选组重置与受控回滚

- **依据**　报告 [L201](./component-code-style-review.md#L201)、[L208–209](./component-code-style-review.md#L208-L209)　·　**前置**　[P1-04](#p1-04-明确表单重置时谁提供默认值)
- **位置**　[radio/radio-group.vue L20](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/radio/radio-group.vue#L20)、[radio/radio.vue L30](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/radio/radio.vue#L30)、[checkbox/checkbox.vue L19](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/checkbox.vue#L19)
- [x] 对比省略 `defaultChecked`、显式传 `undefined` 与 `false`。补上“选 A、重置、再选 A”以及父级拒绝切换的用例。组名只派生一次。仅在完整事件序列等价时，将 `useModel` 和本地后备值精简为单一写入路径，否则保留同值补发逻辑。
- **验收**　重置后重选只产生一次更新。父级拒绝时，同名同表单的旧项恢复选中，其他表单不受影响。单选组名优先、复选单项名优先，匿名组互不串值。禁用与只读对原生提交的影响保持不变。
- **回归**　[radio L50](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/radio.spec.ts#L50)、[checkbox](../tests/checkbox.spec.ts)、[form L159](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/form.spec.ts#L159)

### P1-06 集中上传前置判断并保留取消行为

- **依据**　报告 [L265–266](./component-code-style-review.md#L265-L266)、[L332–333](./component-code-style-review.md#L332-L333)
- **位置**　[upload/request.ts L25](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/request.ts#L25)、[upload/request.ts L82](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/request.ts#L82)、[upload/request.ts L103](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/request.ts#L103)、[upload/use-upload.ts L94](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/use-upload.ts#L94)
- [x] 先覆盖 `uploadFiles`、组件自动上传、重试和自定义请求四条路径。保持组件上传必须有原件，在分派到 XHR 时把已检查的地址和原件作为必需参数传入。内部参数能保证非空且无剩余入口时，才移除 `postFile` 二次判断。保留公开入口的无效参数处理、JSON 失败回退、异步回调拒绝、进度停发和各个取消点。
- **验收**　空列表返回空数组，缺上传方式时非空批次拒绝。自定义请求无需地址。纯文本响应交给格式化函数，格式化异常、HTTP 502 与单文件失败按输入顺序返回。发起前、微任务间或进行中取消都按批次拒绝，移除后迟到响应及进度不得写回。
- **回归**　[upload L108](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/upload.spec.ts#L108)、[image-upload L94](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/image-upload.spec.ts#L94)、[orders](../tests/orders.spec.ts)

### P1-07 统一键盘输入法判断的适用范围

- **依据**　报告 [L68](./component-code-style-review.md#L68)、[L133](./component-code-style-review.md#L133)　·　**前置**　[P0-01](#p0-01-隔离树选择器与外层复选框组)、[P1-02](#p1-02-核实对话框捕获异常的范围)
- **位置**　[picker-input.ts L47](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/picker-input.ts#L47)、[dialog/dialog.vue L99](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/dialog/dialog.vue#L99)、[color-picker/color-picker.vue L58](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-picker.vue#L58)、[color-picker/channel-input.vue L35](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/channel-input.vue#L35)、[select/select.vue L186](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/select.vue#L186)、[tree-select/tree-select.vue L138](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-select.vue#L138)、[input-number/input-number.vue L77](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input-number/input-number.vue#L77)
- [x] 先分别覆盖 `isComposing` 与仅有 `keyCode === 229` 的按键。仅在按键用途相同的入口复用判断，合并对话框内的重复表达式。保留合成中 Esc 阻止默认关闭的单独行为。文本输入自身的合成起止和去重逻辑不移入键盘判断。
- **验收**　中文选词期间按 Enter、Esc、方向键不误提交、不误开关面板、不误选项。结束合成后正常动作一次。自动事件用例与能使用真实输入法的浏览器操作分开记录，不能用合成事件代替实机结论。**本次限制**　已验证 Chrome 合成输入和键盘事件，未操作系统输入法的候选窗口。
- **回归**　[dialog](../tests/dialog.spec.ts)、[color-picker](../tests/color-picker.spec.ts)、[select](../tests/select.spec.ts)、[tree-select](../tests/tree-select.spec.ts)、[input-number](../tests/input-number.spec.ts)、[date-picker](../tests/date-picker.spec.ts)、[time-picker](../tests/time-picker.spec.ts)

### P1-08 固定通知与提示的关闭回调顺序

保留通知在专用回调失败时仍执行 `onClose` 的保证。两个回调同时抛错时，需验证能否追踪到两次失败。

- **依据**　报告 [L151–152](./component-code-style-review.md#L151-L152)、[L328](./component-code-style-review.md#L328)　·　**前置**　[P0-03](#p0-03-让批量关闭提示在回调抛错后继续)
- **位置**　[notification/service.ts L51](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/service.ts#L51)、[notification/service.ts L70](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/service.ts#L70)、[notification/service.ts L93](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/service.ts#L93)、[message/service.ts L51](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/message/service.ts#L51)
- [x] 记录点击关闭、超时、句柄关闭、批量关闭的回调顺序及宿主状态。在 [tests/fixture/NotificationCases.vue](../tests/fixture/NotificationCases.vue) 增加专用回调抛错、`onClose` 抛错和两者都抛错的测试。优先保留现有单错类型和通知批量聚合行为。若双错丢失前一个错误，单独在该路径按发生顺序聚合，保留通用回调一定执行的语义。
- **验收**　每个约定回调只触发一次，API 关闭不执行按钮或超时回调。专用回调失败后通用回调仍触发。通知与提示互不清理。重复关闭不抢焦点，最后一条移除后无宿主和主题订阅残留。
- **回归**　[notification L94](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/notification.spec.ts#L94)、[message L109](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/message.spec.ts#L109)、[theme L52](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/theme.spec.ts#L52)

## P2 清理重复判断与共享逻辑

先整理公共定义，再按组件迁移使用方。一个任务可拆为多个小改动，公共函数只承担调用方真正相同的部分。

[数值与尺寸](#p2-01-至-p2-04-数值与尺寸) · [表单与基础控件](#p2-05-至-p2-07-表单与基础控件) · [选择、树与日期时间](#p2-08-至-p2-11-选择树与日期时间) · [颜色输入](#p2-12-至-p2-13-颜色输入) · [上传与预览](#p2-14-至-p2-16-上传与预览) · [反馈、浮层与主题](#p2-17-至-p2-20-反馈浮层与主题) · [布局与导航](#p2-21-至-p2-24-布局与导航)

### P2-01 至 P2-04 数值与尺寸

#### P2-01 统一四档尺寸定义与样式名单

- **依据**　报告 [L57](./component-code-style-review.md#L57)、[L63–64](./component-code-style-review.md#L63-L64)
- **位置**　[config-provider/types.ts L4](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/config-provider/types.ts#L4)、[config-provider/ConfigProvider.vue L12](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/config-provider/ConfigProvider.vue#L12)、[button/props.ts L40](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/props.ts#L40)、[src/style.css L118](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/style.css#L118)
- [x] 在配置层用只读列表推导 `ControlSize` 与判断函数。逐一替换 Button、Checkbox、Input、Menu、Pagination、Popup、Radio、Steps、Tabs 的重复枚举。Icon、Rate、QRCode 只共用预设判断。先比对 CSS 四组各 22 个类名的集合，能保持选择器权重才合并规则。
- **验收**　依次切换 `extra-small`、`small`、`medium`、`large`，对比字号、控件高度与间距。根默认中号、局部显式中号和嵌套继承均生效。保留 `:where()` 权重、零圆角、`on-accent` 与 `on-solid` 的自动对比色和显式覆盖。
- **回归**　[theme](../tests/theme.spec.ts)、[button](../tests/button.spec.ts)、[checkbox](../tests/checkbox.spec.ts)、[input](../tests/input.spec.ts)、[menu](../tests/menu.spec.ts)、[pagination](../tests/pagination.spec.ts)、[popup](../tests/popup.spec.ts)、[radio](../tests/radio.spec.ts)、[steps](../tests/steps.spec.ts)、[tabs](../tests/tabs.spec.ts)、[icon](../tests/icon.spec.ts)、[rate](../tests/rate.spec.ts)、[qrcode](../tests/qrcode.spec.ts)

#### P2-02 统一长度解析并保留各组件的单位规则

- **依据**　报告 [L65](./component-code-style-review.md#L65)、[L79–80](./component-code-style-review.md#L79-L80)、[L95–96](./component-code-style-review.md#L95-L96)、[L125–126](./component-code-style-review.md#L125-L126)、[L163–164](./component-code-style-review.md#L163-L164)、[L258](./component-code-style-review.md#L258)　·　**前置**　[P1-01](#p1-01-规范图片宽高的数字字符串)、[P2-01](#p2-01-统一四档尺寸定义与样式名单)
- **位置**　[badge/badge.vue L16](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/badge/badge.vue#L16)、[descriptions/descriptions.vue L11](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/descriptions/descriptions.vue#L11)、[image/image.vue L82](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image/image.vue#L82)、[tag/tag.vue L14](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tag/tag.vue#L14)、[icon/icon.vue L14](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/icon/icon.vue#L14)、[rate/rate.vue L35](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/rate/rate.vue#L35)、[progress/progress.vue L19](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/progress/progress.vue#L19)
- [x] 先列各组件对缺省、空白、有限数字和 CSS 字符串的期望。只共享一次数值解析，输出单位、上下限由各组件决定。徽标保留负偏移，描述列限制非负，标签保留 `min(100%, …)`，进度条直径保留预设、线宽保留单位。记录 Icon 传 `'20'` 与 Rate 的差异，默认保留现有字号行为，若要让纯数字字符串一律表示像素，单列文档与兼容性变更。
- **验收**　对照 `0`、`' 12 '`、`''`、`-8`、`'2rem'`、`'1em'` 和百分比。核对徽标 `NEW`、`'0'` 与封顶，标签禁用和关闭名称，图标原型键拒绝，评分两层星形及半星，进度负值归零、自动完成、隐藏标签时的异常提示和多色渐变。
- **回归**　[badge](../tests/badge.spec.ts)、[descriptions](../tests/descriptions.spec.ts)、[image](../tests/image.spec.ts)、[tag](../tests/tag.spec.ts)、[icon](../tests/icon.spec.ts)、[rate](../tests/rate.spec.ts)、[progress](../tests/progress.spec.ts)

#### P2-03 按取值范围统一整数校验和默认值

- **依据**　报告 [L72](./component-code-style-review.md#L72)、[L90–91](./component-code-style-review.md#L90-L91)、[L257](./component-code-style-review.md#L257)、[L291](./component-code-style-review.md#L291)
- **位置**　[grid.ts L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/grid.ts#L1)、[descriptions/props.ts L8](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/descriptions/props.ts#L8)、[descriptions/descriptions-item.vue L16](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/descriptions/descriptions-item.vue#L16)、[form/form-item.vue L144](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/form-item.vue#L144)、[pagination/pagination.vue L41](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/pagination/pagination.vue#L41)、[pagination/props.ts L10](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/pagination/props.ts#L10)、[rate/props.ts L18](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/rate/props.ts#L18)、[upload/props.ts L13](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/props.ts#L13)、[textarea/props.ts L5](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/textarea/props.ts#L5)
- [x] 让正安全整数判断接收 `unknown` 并缩窄类型，给跨度和列数提供显式回退。描述列表默认 2 列、无效跨度回退 1、分页默认容量 10、评分默认 5 各只定义一次。评分用非负安全整数，上传和文本行数按自己的范围处理。保留开发期警告和生产期回退。
- **验收**　分别传缺省、0、负数、小数、字符串、`NaN`、超出安全整数范围的值。核对描述项和表单项跨度、分页候选过滤与手动改容量。0 颗星可展示，上传上限 0 仍不限，文本框行数与自适应范围保持原规则。
- **回归**　[descriptions](../tests/descriptions.spec.ts)、[form](../tests/form.spec.ts)、[pagination](../tests/pagination.spec.ts)、[rate](../tests/rate.spec.ts)、[upload](../tests/upload.spec.ts)、[textarea](../tests/textarea.spec.ts)

#### P2-04 合并精度校验和数字格式化

- **依据**　报告 [L120–121](./component-code-style-review.md#L120-L121)、[L189–190](./component-code-style-review.md#L189-L190)
- **位置**　[input-number/number.ts L19](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input-number/number.ts#L19)、[input-number/input-number.vue L27](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input-number/input-number.vue#L27)、[input-number/props.ts L15](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input-number/props.ts#L15)、[statistic/props.ts L19](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/statistic/props.ts#L19)、[statistic/statistic.vue L22](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/statistic/statistic.vue#L22)
- [x] 提取 0 到 20 的整数精度判断，供两处属性和实际格式化复用。显示、颜色及隐藏字段消费同一个归一化数值，格式化函数接收 `number | null`。仅把固定格式器和颜色表移到模块级，动态分隔符、格式回调和动画保留实例状态。
- **验收**　覆盖精度 0、20、越界和小数，不能把无效精度交给 `Intl`。输入负号、小数草稿、清空、失焦、更改边界。展示横线时表单仍提交 0，越界只纠正一次。区间没有可表示值时取较近边界，两个统计实例互不改色或串格式。
- **回归**　[input-number](../tests/input-number.spec.ts)、[statistic](../tests/statistic.spec.ts)

### P2-05 至 P2-07 表单与基础控件

#### P2-05 简化表单提交版本和校验反馈

- **依据**　报告 [L176–179](./component-code-style-review.md#L176-L179)、[L325](./component-code-style-review.md#L325)、[L327](./component-code-style-review.md#L327)　·　**前置**　[P0-02](#p0-02-按实际生效的表单规则处理空值)、[P1-04](#p1-04-明确表单重置时谁提供默认值)
- **位置**　[form/form.vue L55](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/form.vue#L55)、[form/form-item.vue L81](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/form-item.vue#L81)、[form/formats.ts L16](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/formats.ts#L16)、[form/validation.ts L8](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/validation.ts#L8)、[form/types.ts L6](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/types.ts#L6)
- [x] 复用 `invalidateSubmission()` 处理重置和卸载导致的提交失效，保留提交时生成并捕获版本。字段失败时跳过成功提示查找，复用 `FormResetType`。年份令牌位数只判断一次，月日规则单独处理。保留响应式路径的 `in` 和 `Object.hasOwn`、重置后整批清理及三处 `finally`。
- **验收**　严格和宽松模式都检查 `YY` 与 `YYYY` 位数。试单字符月日前导零、闰日、`http://`、`http://[`、父子字段、继承属性、异步结果迟到、仅失焦规则与静默校验。模拟提交或重置抛错后再操作，临时选项不残留，首错优先且能重新提交。
- **回归**　[form](../tests/form.spec.ts)、[orders](../tests/orders.spec.ts)、[calendar](../tests/calendar.spec.ts)

#### P2-06 收拢输入框同步和多行文本的长度判断

- **依据**　报告 [L183–185](./component-code-style-review.md#L183-L185)、[L195–197](./component-code-style-review.md#L195-L197)　·　**前置**　[P1-04](#p1-04-明确表单重置时谁提供默认值)、[P1-07](#p1-07-统一键盘输入法判断的适用范围)、[P2-03](#p2-03-按取值范围统一整数校验和默认值)
- **位置**　[input/input.vue L42](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input/input.vue#L42)、[input/input.vue L104](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input/input.vue#L104)、[textarea/textarea.vue L27](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/textarea/textarea.vue#L27)、[textarea/props.ts L45](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/textarea/props.ts#L45)、[textarea/autosize.ts L9](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/textarea/autosize.ts#L9)
- [x] 先共享自动聚焦全选和原生重置的订阅与清理，保留原生重置完成后的同步时机。清空时只同步一次文本状态，聚焦回调结束再读 DOM。文本上限解析供属性校验和渲染使用，四类描述 ID 移出模板。
- **验收**　清空时让聚焦监听器改值，核对显示、清空按钮和事件。复测合成结束后的同值输入、换行、密码回退、受控拒绝、卸载与原生重置。`maxcharacter` 优先且 0 有效，说明按外部、提示、字数、超限排列。保留 `nextTick` 前后检查及高度回退。
- **回归**　[input](../tests/input.spec.ts)、[textarea](../tests/textarea.spec.ts)、[form](../tests/form.spec.ts)

#### P2-07 统一复选、单选与开关的基础值声明

- **依据**　报告 [L202–203](./component-code-style-review.md#L202-L203)、[L213–214](./component-code-style-review.md#L213-L214)、[L331](./component-code-style-review.md#L331)　·　**前置**　[P1-05](#p1-05-验证单选组重置与受控回滚)
- **位置**　[checkbox/checkbox.vue L22](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/checkbox.vue#L22)、[checkbox/checkbox-group.vue L24](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/checkbox-group.vue#L24)、[radio/radio-group.vue L26](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/radio/radio-group.vue#L26)、[radio/radio.vue L22](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/radio/radio.vue#L22)、[switch/props.ts L5](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/switch/props.ts#L5)、[switch/switch.vue L36](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/switch/switch.vue#L36)
- [x] 提取相同的 `[String, Number, Boolean]` 和 `default: undefined`，复用基础选项转对象的映射。把组内有效值判断与读取放在一起，让类型自然缩窄。复选组在创建 `Set` 前先检查禁用，保留同状态不重复发事件及开关异步检查。
- **验收**　分别选取 `false`、`0`、空串和值缺失的项，检查事件次数、上下文和原生提交。开关的 `beforeChange` 返回假或拒绝后可以重试，等待期间禁用、重置、外部改值都不会被旧结果覆盖，忙状态仅释放本轮。
- **回归**　[checkbox](../tests/checkbox.spec.ts)、[radio](../tests/radio.spec.ts)、[switch](../tests/switch.spec.ts)、[form](../tests/form.spec.ts)

### P2-08 至 P2-11 选择、树与日期时间

#### P2-08 减少两类选择器的重复选中计算

- **依据**　报告 [L218–220](./component-code-style-review.md#L218-L220)、[L330](./component-code-style-review.md#L330)　·　**前置**　[P0-01](#p0-01-隔离树选择器与外层复选框组)、[P1-04](#p1-04-明确表单重置时谁提供默认值)、[P1-07](#p1-07-统一键盘输入法判断的适用范围)
- **位置**　[select/select.vue L43](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/select.vue#L43)、[select/select.vue L239](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/select.vue#L239)、[select/options.ts L7](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/options.ts#L7)、[tree-select/tree-select.vue L38](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-select.vue#L38)
- [x] 共用标量和数组的归一化、选中集合及原生重置订阅。列表选择器按选项派生选中、受限、原因，点击时重新检查最新上限和锁定项。远程搜索按分支直接写 `loading` 或 `ready`，保留选项缓存、错误反馈与成功失败两侧的取消检查。
- **验收**　切换单多选、筛选、触及上限、移除标签、清空并重置。比对复选框、插槽、禁用说明和键盘选择。先慢后快搜索，分别让旧请求成功与失败，均不覆盖新列表。当前请求失败可重试。
- **回归**　[select L198](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/select.spec.ts#L198)、[tree-select](../tests/tree-select.spec.ts)、[checkbox](../tests/checkbox.spec.ts)、[form](../tests/form.spec.ts)

#### P2-09 共用树的搜索路径和可见行计算

- **依据**　报告 [L225](./component-code-style-review.md#L225)、[L314–316](./component-code-style-review.md#L314-L316)　·　**前置**　[P2-08](#p2-08-减少两类选择器的重复选中计算)
- **位置**　[tree-select/tree-data.ts L35](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-data.ts#L35)、[tree-select/tree-select.vue L75](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-select.vue#L75)、[tree/tree.vue L20](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree/tree.vue#L20)、[tree/tree.vue L58](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree/tree.vue#L58)
- [x] 把树数据处理移到共用的内部文件。扫描时分别记录直接命中与祖先路径，即使祖先已进入路径也检查其自身。保留命中路径与临时折叠的两步处理。Tree 共用 `selectedRow` 和展开祖先的代码，跳转时在 `nextTick` 里重新取当前行。
- **验收**　让父子同时命中、仅叶子命中、无命中，逐项搜索、临时折叠、清空再跳到选中项。检查键盘首个命中、禁用层级、树行焦点与树选择器输入框焦点。`null` 清除高亮，`undefined` 仍表示非受控。
- **回归**　[tree](../tests/tree.spec.ts)、[tree-select](../tests/tree-select.spec.ts)

#### P2-10 统一日历年份边界与日期时间范围排序

- **依据**　报告 [L239](./component-code-style-review.md#L239)、[L245–247](./component-code-style-review.md#L245-L247)　·　**前置**　[P1-04](#p1-04-明确表单重置时谁提供默认值)
- **位置**　[calendar/calendar.vue L67](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/calendar/calendar.vue#L67)、[date-picker/range-panel.vue L63](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/range-panel.vue#L63)、[date-picker/date-picker.vue L67](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/date-picker.vue#L67)、[date-picker/range-field.vue L6](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/range-field.vue#L6)、[time-picker/time-picker.vue L39](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/time-picker/time-picker.vue#L39)
- [x] 统一年份 1 到 9999 的范围判断。普通移动只验证一次，双月跳转前仍需拦截越界。端点定位一次查出面板下标，未命中再导航。共享 `Endpoint` 和已规范化字符串二元组排序。日期校验、禁选日、时间精度和同日处理仍由各组件负责。
- **验收**　从 0001 年和 9999 年向外翻页，检查单月、双月和键盘焦点。覆盖闰日、逆序、同日、配置禁选日期、含秒范围。固定快捷项提前禁用，函数型快捷项只在点击时求值，跨零点后按当日重新校验。
- **回归**　[calendar](../tests/calendar.spec.ts)、[date-picker L135](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/date-picker.spec.ts#L135)、[time-picker](../tests/time-picker.spec.ts)

#### P2-11 统一双输入框的草稿校验与重置订阅

- **依据**　报告 [L251–253](./component-code-style-review.md#L251-L253)　·　**前置**　[P1-07](#p1-07-统一键盘输入法判断的适用范围)、[P2-10](#p2-10-统一日历年份边界与日期时间范围排序)
- **位置**　[time-picker/time-picker.vue L56](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/time-picker/time-picker.vue#L56)、[time-picker/time-picker.vue L168](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/time-picker/time-picker.vue#L168)、[date-picker/range-field.vue L20](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/range-field.vue#L20)、[date-picker/date-picker.vue L202](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/date-picker.vue#L202)、[picker-input.ts L29](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/picker-input.ts#L29)
- [x] 为时间两端分别派生格式有效性，供未完成提示和面板预览读取。保留外部值补秒或截秒与手输完整性检查的区别。统一双输入框 `id`、`tabindex` 和说明属性分配，抽取原生重置注册与释放。显式返回值的整理交给 P3-07。
- **验收**　输入不完整时间与完整时间，对照原文、预览和提交值。手输有效起点按 Enter 仅移至终点，终点完成后按 Enter 才提交。覆盖重复按键、Tab、Shift+Tab、Esc、取消原生重置、动态切换模式和卸载。两端名称可区分，ID 不重复。
- **回归**　[time-picker L401](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/time-picker.spec.ts#L401)、[date-picker](../tests/date-picker.spec.ts)、[form](../tests/form.spec.ts)

### P2-12 至 P2-13 颜色输入

#### P2-12 清理颜色通道的未调用分支与重复复制

- **依据**　报告 [L230](./component-code-style-review.md#L230)、[L232](./component-code-style-review.md#L232)、[L234](./component-code-style-review.md#L234)　·　**前置**　[P1-07](#p1-07-统一键盘输入法判断的适用范围)
- **位置**　[color-picker/use-color-picker.ts L24](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/use-color-picker.ts#L24)、[color-picker/color.ts L161](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color.ts#L161)、[color-picker/color.ts L201](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color.ts#L201)、[color-picker/color-picker-panel.vue L107](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-picker-panel.vue#L107)、[color-picker/channel-input.vue L20](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/channel-input.vue#L20)
- [x] 先查内部引用与包导出。移除无调用的 `decode` 重载、实现和 `ChannelInput.type`，仅生成当前格式的通道值。收窄 `object2color` 到数字通道，文本及透明度沿用各自入口。最近色监听只保留追踪原地修改的第一次复制。
- **验收**　逐一覆盖 10 种格式与透明度开关的 20 组组合，核对文本或数字输入、最大值、回写值、`HEX8` 透明度及渐变当前色标。追加、原地修改、替换、清空最近色数组并验证去重。独立面板和弹出面板都能操作。
- **回归**　[color-picker L107](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/color-picker.spec.ts#L107)

#### P2-13 避免单色与渐变重复解析

- **依据**　报告 [L231](./component-code-style-review.md#L231)、[L233](./component-code-style-review.md#L233)、[L235](./component-code-style-review.md#L235)　·　**前置**　[P2-12](#p2-12-清理颜色通道的未调用分支与重复复制)
- **位置**　[color-picker/color-picker.vue L32](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-picker.vue#L32)、[color-picker/color.ts L31](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color.ts#L31)、[color-picker/gradient.ts L38](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/gradient.ts#L38)、[color-picker/color-palette.vue L30](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-palette.vue#L30)、[color-picker/color-picker-panel.vue L39](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-picker-panel.vue#L39)
- [x] 解析函数一次返回单色、渐变或无效结果，供按钮预览、面板与选色复用。角度只解析一次，保留去掉方向后至少两个色标的检查。上下界函数复用时保留滑板默认上限 1。继续用 `false` 区分未传值和显式绑定 `undefined`。
- **验收**　试未绑定、绑定 `undefined`、空串、非法色、灰色、合法和缺色标的渐变。无效值不显示默认黑色。拖动、添加、交叉和删除色标，父级回写同值后保留色相、色标 ID 和当前焦点。检查面板与触发按钮的预览一致。
- **回归**　[color-picker L157](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/color-picker.spec.ts#L157)、[color-picker L296](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/color-picker.spec.ts#L296)

### P2-14 至 P2-16 上传与预览

#### P2-14 精简上传组合函数返回值与文件名计算

- **依据**　报告 [L262–263](./component-code-style-review.md#L262-L263)、[L270](./component-code-style-review.md#L270)　·　**前置**　[P1-06](#p1-06-集中上传前置判断并保留取消行为)
- **位置**　[upload/use-upload.ts L183](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/use-upload.ts#L183)、[upload/upload.vue L18](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/upload.vue#L18)、[image-upload/image-upload.vue L65](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image-upload/image-upload.vue#L65)
- [x] 去掉无调用方的返回字段 `limit`，保留内部数量限制。每个文件名一次拆出主名和后缀。图片预览改用卡片已有的 `key`，确认两处模板与脚本无外部读取后，再删返回对象中的 `keyFor`，保留内部任务索引。
- **验收**　测试点开头文件名、无后缀、多点、长后缀、无链接和同名文件。限额拦截与移除补选仍生效。重排或移除后，预览、重试和进度始终对应正确的文件。
- **回归**　[upload L186](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/upload.spec.ts#L186)、[image-upload](../tests/image-upload.spec.ts)

#### P2-15 按配置复用上传规则并统一错误读取

- **依据**　报告 [L264](./component-code-style-review.md#L264)、[L271](./component-code-style-review.md#L271)　·　**前置**　[P1-06](#p1-06-集中上传前置判断并保留取消行为)、[P2-14](#p2-14-精简上传组合函数返回值与文件名计算)
- **位置**　[upload/request.ts L3](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/request.ts#L3)、[upload/request.ts L94](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/request.ts#L94)、[upload/use-upload.ts L133](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/use-upload.ts#L133)、[image-upload/upload.ts L9](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image-upload/upload.ts#L9)
- [x] 对响应式 `accept`、`sizeLimit` 预先切分和换算。每个文件只规范化一次文件名和 MIME，逐项扣减剩余名额。图片先判断类别，再按用户配置筛选，MIME 缺失才按后缀回退。结果只读取一次顶层和响应错误，保留优先级。
- **验收**　试大小恰好达限与超 1 字节、混合大小写、空 MIME、`*/*`、明确错误 MIME、动态换规则、部分批次可选。非图片不能混入。成功状态携带错误按失败展示，顶层错误优先，缺错误文案有回退，成功时 URL 和 100% 进度正确。
- **回归**　[upload](../tests/upload.spec.ts)、[image-upload](../tests/image-upload.spec.ts)、[orders](../tests/orders.spec.ts)

#### P2-16 合并图片预览条件与内部预览器

- **依据**　报告 [L101](./component-code-style-review.md#L101)、[L272–273](./component-code-style-review.md#L272-L273)　·　**前置**　[P1-01](#p1-01-规范图片宽高的数字字符串)、[P2-14](#p2-14-精简上传组合函数返回值与文件名计算)
- **位置**　[image/image.vue L76](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image/image.vue#L76)、[image/image.vue L108](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image/image.vue#L108)、[image-upload/image-preview.vue L21](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image-upload/image-preview.vue#L21)、[image-upload/image-upload.vue L32](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image-upload/image-upload.vue#L32)
- [x] 让样式、触发按钮和点击入口共享 `canPreview`，打开时仍取最新状态。把公共预览器移到内部目录，同时迁移样式依赖并核对按包入口加载。保留旧请求隔离、重复加载过滤、移除和卸载两处对象 URL 回收。
- **验收**　慢图切快图、原图失败切备用图、加载中点击、加载后键盘打开、Esc 返回原触发器。图片上传并发完成、重试途中移除或卸载时不误回焦，不显示旧文件。用计数确认仍在用的 URL 不被释放，已移除的各释放一次。
- **回归**　[image](../tests/image.spec.ts)、[image-upload L94](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/image-upload.spec.ts#L94)

### P2-17 至 P2-20 反馈、浮层与主题

#### P2-17 共享提示和通知的挂载与计时逻辑

- **依据**　报告 [L145–147](./component-code-style-review.md#L145-L147)、[L153](./component-code-style-review.md#L153)　·　**前置**　[P0-03](#p0-03-让批量关闭提示在回调抛错后继续)、[P1-08](#p1-08-固定通知与提示的关闭回调顺序)
- **位置**　[message/service.ts L23](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/message/service.ts#L23)、[notification/service.ts L23](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/service.ts#L23)、[message/message.vue L23](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/message/message.vue#L23)、[notification/notification.vue L25](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/notification.vue#L25)
- [x] 分两步提取按文档和位置建宿主、找主题提供者的逻辑及组件计时逻辑。各服务独立保存队列、默认位置和回调顺序。去掉 `flatMap` 内部 `slice`，保留外层快照。以 `iconOnly` 统一按钮形状和可访问名称判断，保留显式 `disabled=false`。
- **验收**　同页混开两类服务、多位置、多主题，关闭一类不影响另一类。覆盖常驻、悬停、焦点移入与移出、动态改时长、禁用表单内点击关闭和自定义按钮。在计时中卸载，确认无迟到回调。复跑批量抛错与回调中新建条目。
- **回归**　[message](../tests/message.spec.ts)、[notification](../tests/notification.spec.ts)、[theme](../tests/theme.spec.ts)

#### P2-18 消除浮层重复判断并按打开轮次解绑

- **依据**　报告 [L157–159](./component-code-style-review.md#L157-L159)　·　**前置**　[P1-02](#p1-02-核实对话框捕获异常的范围)
- **位置**　[popup/popup.vue L73](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/popup/popup.vue#L73)、[popup/popup.vue L115](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/popup/popup.vue#L115)、[popup/popup.vue L144](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/popup/popup.vue#L144)
- [x] 只在唯一调用处限制 `hover`，内部继续检查触摸和面板焦点。每次事件只读一次 `composedPath()`，保留宿主路径与外挂子浮层归属两种判定。核对七个监听的目标和捕获阶段，再按打开轮次用 `AbortController` 清理，观察器和动画帧单独释放。
- **验收**　反复开关、换触发方式、点击内外层、穿过触发器和面板、触屏、Esc、移除锚点和卸载。内层操作不误关父层，外部点击只关一次，回焦正确。旧轮次的监听、观察器、动画帧和归属记录全部失效。
- **回归**　[popup](../tests/popup.spec.ts)、[dialog](../tests/dialog.spec.ts)、[tooltip](../tests/tooltip.spec.ts)、[dropdown](../tests/dropdown.spec.ts)、[select](../tests/select.spec.ts)、[date-picker](../tests/date-picker.spec.ts)、[time-picker](../tests/time-picker.spec.ts)

#### P2-19 复用主题监听和挂载点解析

- **依据**　报告 [L138–140](./component-code-style-review.md#L138-L140)　·　**前置**　[P1-03](#p1-03-区分二维码容量错误和其他编码错误)、[P2-17](#p2-17-共享提示和通知的挂载与计时逻辑)、[P2-18](#p2-18-消除浮层重复判断并按打开轮次解绑)
- **位置**　[loading/loading.vue L14](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/loading/loading.vue#L14)、[loading/loading.vue L22](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/loading/loading.vue#L22)、[popup/attachment.ts L11](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/popup/attachment.ts#L11)、[qrcode/qrcode.vue L48](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/qrcode/qrcode.vue#L48)
- [x] 统一从源节点所在窗口订阅主题和清理。共用选择器、函数及节点解析的相同部分。Loading 继续接受 `Document`，全屏默认挂到 `body`，保留父文字色。Popup 保留同文档与后代检查。延迟显示只计算一次条件，依赖变化即取消旧计时。
- **验收**　测试局部、全屏、失效目标与内嵌文档。切换浅深主题、系统偏好和祖先覆盖，检查文字色、浮层变量与二维码重绘。改像素比和尺寸后码仍清晰。延迟内取消不闪现，快速切换与卸载后无旧计时或订阅。
- **回归**　[loading](../tests/loading.spec.ts)、[popup](../tests/popup.spec.ts)、[qrcode](../tests/qrcode.spec.ts)、[theme](../tests/theme.spec.ts)、[message](../tests/message.spec.ts)、[notification](../tests/notification.spec.ts)

#### P2-20 整理提示说明与下拉触发属性

- **依据**　报告 [L168–169](./component-code-style-review.md#L168-L169)、[L279–281](./component-code-style-review.md#L279-L281)　·　**前置**　[P2-18](#p2-18-消除浮层重复判断并按打开轮次解绑)
- **位置**　[tooltip/tooltip.vue L29](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tooltip/tooltip.vue#L29)、[dropdown/dropdown.vue L62](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/dropdown/dropdown.vue#L62)、[dropdown/props.ts L11](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/dropdown/props.ts#L11)、[dropdown/types.ts L4](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/dropdown/types.ts#L4)、[popup/types.ts L6](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/popup/types.ts#L6)
- [x] Tooltip 共用说明 ID 的读取和过滤，写前判重，只移除自身 ID。目标多时再评估用集合查找。Dropdown 共用宿主判断和写入、恢复属性的函数，先记原值。由四种触发方式推导类型与运行时判断，仅接受 Popup 的对应子集。
- **验收**　多目标切换、外部动态改说明、空内容和插槽覆盖时不丢外部 ID，不发生观察器循环。验证 `hover`、`click`、`focus`、`context-menu`，类型和开发期校验仍排除 `manual`、`mousedown`。面板保持打开时删除或禁用当前项，`nextTick` 后按最新列表回焦，卸载后原属性恢复。
- **回归**　[tooltip](../tests/tooltip.spec.ts)、[dropdown L28](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/dropdown.spec.ts#L28)、[popup](../tests/popup.spec.ts)

### P2-21 至 P2-24 布局与导航

#### P2-21 消除间距组件的重复写入与双份映射

- **依据**　报告 [L115–116](./component-code-style-review.md#L115-L116)　·　**前置**　[P2-01](#p2-01-统一四档尺寸定义与样式名单)
- **位置**　[space/separators.ts L35](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/space/separators.ts#L35)、[space/space.vue L13](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/space/space.vue#L13)、[space/index.css L27](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/space/index.css#L27)
- [x] 新建分隔对象只初始化一次 `before`，仅在复用时更新前邻居。给四档间距建立同一组 CSS 变量，供主题继承和显式设置读取，保留横纵分别指定、数字和 CSS 长度。
- **验收**　逐档量取 4、8、16、24px。分别测试横向换行、纵向、不等行列间距和自定义分隔插槽。用带键项做插入、删除、重排和缩窄，检查相邻关系、行首分隔、节点身份和输入焦点。
- **回归**　[space L65](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/space.spec.ts#L65)、[theme](../tests/theme.spec.ts)

#### P2-22 减少菜单激活判断和步骤状态重复计算

- **依据**　报告 [L285–287](./component-code-style-review.md#L285-L287)、[L297–298](./component-code-style-review.md#L297-L298)　·　**前置**　[P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-18](#p2-18-消除浮层重复判断并按打开轮次解绑)
- **位置**　[menu/menu.vue L17](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/menu/menu.vue#L17)、[menu/menu-children.vue L13](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/menu/menu-children.vue#L13)、[menu/menu-branch.vue L49](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/menu/menu-branch.vue#L49)、[steps/steps.vue L22](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/steps/steps.vue#L22)
- [x] 菜单叶项共用一次激活判断，未打开浮层时按 `undefined` 提前退出。保留页内和外置两个菜单分支。步骤条共用取值、激活状态及说明 ID，以原始下标计算状态后再反转展示顺序。
- **验收**　让菜单选中 `0` 和空字符串，切换折叠，检查标题提示、浮层选后关闭、键盘回焦和 `aria-current`。步骤条覆盖 `FINISH`、纯下标等于数量、显式值等于数量、错误步骤、只读和反排，核对状态说明与变更前后值。
- **回归**　[menu L30](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/menu.spec.ts#L30)、[steps L21](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/steps.spec.ts#L21)

#### P2-23 复用分页按钮状态与标签定位结果

- **依据**　报告 [L292–293](./component-code-style-review.md#L292-L293)、[L308–310](./component-code-style-review.md#L308-L310)　·　**前置**　[P2-03](#p2-03-按取值范围统一整数校验和默认值)
- **位置**　[pagination/pagination.vue L49](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/pagination/pagination.vue#L49)、[pagination/pagination.vue L72](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/pagination/pagination.vue#L72)、[tabs/tabs.vue L36](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tabs/tabs.vue#L36)、[tabs/tabs.vue L86](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tabs/tabs.vue#L86)、[tabs/tab-panel.vue L15](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tabs/tab-panel.vue#L15)
- [x] 分别派生前进和后退能力，保留操作时的边界、类型与同值判断，当前总页数和变更容量后的预估分开计算。标签滚动与聚焦复用一次查询，先筛选按键再枚举标签。面板各保存一对 ID，保留父级缺失错误、卸载注销和 `hidden`。
- **验收**　在首末页、总数缩小和换容量后核对禁用态、页码及事件次数。用方向键、Home、End 和普通字符操作溢出标签，检查可见性、焦点及双向 ARIA 引用。切换和移除面板时保留其他面板输入，操作区挂载正确，单挂面板能定位误用。
- **回归**　[pagination L54](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/pagination.spec.ts#L54)、[tabs L43](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/tabs.spec.ts#L43)、[orders](../tests/orders.spec.ts)

#### P2-24 精简轮播下标判断并核对定时器

- **依据**　报告 [L302–304](./component-code-style-review.md#L302-L304)
- **位置**　[swiper/playback.ts L39](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/swiper/playback.ts#L39)、[swiper/props.ts L9](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/swiper/props.ts#L9)、[swiper/swiper.vue L42](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/swiper/swiper.vue#L42)、[swiper/swiper-item.vue L8](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/swiper/swiper-item.vue#L8)
- [x] 合并初始下标、间隔与开关默认值。`select` 中让少于两项的分支只处理一次，保留取模前检查和定时器触发时的播放判断。只有父级拒绝切换仍能重新计时时才合并调度。对常规和大量子项重排做前后测量，有稳定收益才将 `indexOf` 改为索引表。
- **验收**　覆盖 0、1、多项与非法下标。单项不拦截方向键。测试拒绝受控更新后下次自动翻页、手动暂停、悬停、焦点、页面隐藏、减少动态效果、重排和卸载。每次最多一个生效定时器，单挂 `YmSwiperItem` 仍提示缺少父级。
- **回归**　[swiper L36](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/swiper.spec.ts#L36)、[swiper L218](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/swiper.spec.ts#L218)

## P3 统一代码风格与内部组织

先检查改动前的包导出和类型样例。文件移动、类型调整、样式整理各自独立，避免在批量格式化中混入行为变化。

### P3-01 对齐配置组件入口和类型文件名

- **依据**　报告 [L55](./component-code-style-review.md#L55)、[L66](./component-code-style-review.md#L66)　·　**前置**　[P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-19](#p2-19-复用主题监听和挂载点解析)
- **位置**　[config-provider/ConfigProvider.vue L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/config-provider/ConfigProvider.vue#L1)、[src/index.ts L3](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/index.ts#L3)、[src/index.ts L53](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/index.ts#L53)、[button/type.ts](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/type.ts)、[loading/type.ts](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/loading/type.ts)、[form/index.ts L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/index.ts#L1)
- [x] ConfigProvider 主文件改为 `config-provider.vue`，新增目录入口，保持 `ConfigProvider` 的包导入和 `YmConfigProvider` 的内部名称。不添加空属性文件。Button 和 Loading 的 `type.ts` 改为 `types.ts`，替换全部引用。长导出按组件分行，Form 通配导出仅在具名导出清单完全等价时调整。
- **验收**　比对改前改后的运行时导出、声明文件和外部样例编译。根入口不新增 Form 默认导出，不丢类型，不暴露内部工具。核对区分大小写的路径、Playground、组件文档及包构建。
- **回归**　[theme](../tests/theme.spec.ts)、[button](../tests/button.spec.ts)、[loading](../tests/loading.spec.ts)、[form](../tests/form.spec.ts)、[playground](../tests/playground.spec.ts)

### P3-02 统一属性注释、导入顺序和私有组件命名约定

- **依据**　报告 [L56](./component-code-style-review.md#L56)、[L67](./component-code-style-review.md#L67)、[L73](./component-code-style-review.md#L73)、[L191](./component-code-style-review.md#L191)　·　**前置**　[P3-01](#p3-01-对齐配置组件入口和类型文件名)
- **位置**　[config-provider/types.ts L6](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/config-provider/types.ts#L6)、[button/button.vue L2](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/button.vue#L2)、[image/image.vue L3](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image/image.vue#L3)、[input-number/number.ts L30](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input-number/number.ts#L30)、[menu/menu-branch.vue L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/menu/menu-branch.vue#L1)、[date-picker/range-field.vue L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/range-field.vue#L1)
- [x] 为配置属性与调色板补中文 JSDoc，说明 `auto`、嵌套优先级与圆角单位。精度注释保留取最近边界的原因。按框架、跨组件、本目录整理 17 处本地模块在前的导入，保留副作用顺序。5 个未直接使用 Vue 的文件不增加导入。私有组件仅在调试可辨识度有收益时显式命名。
- **验收**　按基线 61 个 Vue 文件核对新增、移动和删除数量，逐个检查调整过的文件。确认 10 个未显式命名的私有组件处理理由、公开名称和副作用顺序。类型提示、嵌套主题和相关示例仍可用。
- **回归**　[theme](../tests/theme.spec.ts)、[button](../tests/button.spec.ts)、[image](../tests/image.spec.ts)、[input-number](../tests/input-number.spec.ts)、[menu](../tests/menu.spec.ts)、[date-picker](../tests/date-picker.spec.ts)、[calendar](../tests/calendar.spec.ts)、[checkbox](../tests/checkbox.spec.ts)、[color-picker](../tests/color-picker.spec.ts)、[input](../tests/input.spec.ts)、[radio](../tests/radio.spec.ts)、[rate](../tests/rate.spec.ts)、[select](../tests/select.spec.ts)、[switch](../tests/switch.spec.ts)、[textarea](../tests/textarea.spec.ts)、[time-picker](../tests/time-picker.spec.ts)、[tree-select](../tests/tree-select.spec.ts)、[image-upload](../tests/image-upload.spec.ts)、[message](../tests/message.spec.ts)、[notification](../tests/notification.spec.ts)、[playground](../tests/playground.spec.ts)

**P3-02 文件核对表**　下列路径对应检查基线。若文件在早期任务中已移动，跟随新位置复核。三类清单存在交叉。

- 项目内模块先于 Vue（17）　[button/button.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/button.vue)、[calendar/calendar.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/calendar/calendar.vue)、[checkbox/checkbox-group.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/checkbox-group.vue)、[checkbox/checkbox.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/checkbox.vue)、[color-picker/color-picker-panel.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-picker-panel.vue)、[color-picker/color-picker.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-picker.vue)、[date-picker/date-picker.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/date-picker.vue)、[input-number/input-number.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input-number/input-number.vue)、[input/input.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/input/input.vue)、[radio/radio-group.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/radio/radio-group.vue)、[radio/radio.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/radio/radio.vue)、[rate/rate.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/rate/rate.vue)、[select/select.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/select.vue)、[switch/switch.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/switch/switch.vue)、[textarea/textarea.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/textarea/textarea.vue)、[time-picker/time-picker.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/time-picker/time-picker.vue)、[tree-select/tree-select.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/tree-select.vue)。
- 未显式命名的私有组件（10）　[color-picker/channel-input.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/channel-input.vue)、[color-picker/color-palette.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/color-picker/color-palette.vue)、[date-picker/range-field.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/range-field.vue)、[date-picker/range-panel.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/date-picker/range-panel.vue)、[image-upload/image-preview.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/image-upload/image-preview.vue)、[menu/menu-branch.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/menu/menu-branch.vue)、[menu/menu-children.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/menu/menu-children.vue)、[message/message-stack.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/message/message-stack.vue)、[notification/notification-stack.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/notification-stack.vue)、[time-picker/time-columns.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/time-picker/time-columns.vue)。
- 无须补 Vue 导入（5）　[descriptions/descriptions-item.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/descriptions/descriptions-item.vue)、[layout/header.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/layout/header.vue)、[menu/menu-children.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/menu/menu-children.vue)、[message/message-stack.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/message/message-stack.vue)、[notification/notification-stack.vue](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/notification/notification-stack.vue)。

### P3-03 规范回调声明并保持公开事件名称

- **依据**　报告 [L70](./component-code-style-review.md#L70)、[L84–86](./component-code-style-review.md#L84-L86)　·　**前置**　[P2-24](#p2-24-精简轮播下标判断并核对定时器)、[P3-01](#p3-01-对齐配置组件入口和类型文件名)
- **位置**　[button/props.ts L7](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/props.ts#L7)、[button/props.ts L67](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/props.ts#L67)、[button/button.vue L22](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/button.vue#L22)、[button/index.ts L7](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/button/index.ts#L7)、[swiper/props.ts L41](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/swiper/props.ts#L41)、[calendar/calendar.vue L21](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/calendar/calendar.vue#L21)、[calendar/index.md L38](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/calendar/index.md#L38)
- [x] 将 `content` 简写为 `String`。核对 Button、Swiper 的独立 Props、`defineEmits` 和生成声明，再决定能否合并回调声明。约定新增普通多词事件使用短横线。保留 `monthChange`、既有短横线事件和所有模型更新事件，不双发兼容别名。
- **验收**　模板、TS 和 JSX 类型样例各验证一次，核对事件参数和次数、原生属性透传、插槽优先和链接跳转。禁用或加载中的键盘激活、点击、辅助键点击均不导航或误冒泡。轮播事件来源、日历翻月和模型回写不变。
- **回归**　[button](../tests/button.spec.ts)、[swiper](../tests/swiper.spec.ts)、[calendar](../tests/calendar.spec.ts)、[tree](../tests/tree.spec.ts)、[popup](../tests/popup.spec.ts)、[playground](../tests/playground.spec.ts)

### P3-04 统一表单插槽签名并验证扩展字段类型

- **依据**　报告 [L71](./component-code-style-review.md#L71)　·　**前置**　[P2-05](#p2-05-简化表单提交版本和校验反馈)、[P2-08](#p2-08-减少两类选择器的重复选中计算)、[P3-01](#p3-01-对齐配置组件入口和类型文件名)
- **位置**　[form/context.ts L17](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/context.ts#L17)、[form/form.vue L19](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/form.vue#L19)、[form/form-item.vue L21](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/form/form-item.vue#L21)、[select/types.ts L17](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/types.ts#L17)、[upload/types.ts L30](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/upload/types.ts#L30)、[tests/tsconfig.fallthrough.json](../tests/tsconfig.fallthrough.json)、[tests/types/select.vue](../tests/types/select.vue)
- [x] 让 `statusIcon` 在表单、表单项和注入上下文复用同一签名，先验证 Vapor 对返回值的要求。用真实调用写出自定义选项字段和上传响应的类型样例。只有带默认值的泛型既保留现有推导又不要求调用方改写时才引入。
- **验收**　编译正反类型用例，并在页面渲染文本、节点及空插槽。已有选择器扩展字段可读，上传响应仍需按原类型缩窄。若直接收窄会破坏现有使用方式，保留公开签名并记录样例。
- **回归**　[form](../tests/form.spec.ts)、[select](../tests/select.spec.ts)、[upload](../tests/upload.spec.ts)

### P3-05 提取两组控件的共同样式

- **依据**　报告 [L204](./component-code-style-review.md#L204)、[L226](./component-code-style-review.md#L226)　·　**前置**　[P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-07](#p2-07-统一复选单选与开关的基础值声明)、[P2-08](#p2-08-减少两类选择器的重复选中计算)、[P2-09](#p2-09-共用树的搜索路径和可见行计算)
- **位置**　[checkbox/index.css L21](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/checkbox/index.css#L21)、[radio/index.css L27](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/radio/index.css#L27)、[select/index.css L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/select/index.css#L1)、[tree-select/index.css L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/tree-select/index.css#L1)、[src/style.css L118](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/style.css#L118)
- [x] 先对比复选与单选十条共同声明，再按控件、边框、内嵌输入和标签提取两类选择器共同规则，统一 `__values` 排版。保持选择器权重与样式加载顺序，不引入全局覆盖。两组分别提交，方便单独回退。
- **验收**　明暗主题、四档尺寸、窄宽容器分别比对前后截图和计算样式。核对焦点环、禁用、半选、圆形与方形、树缩进、标签换行和清空按钮。任何非预期布局或可点击范围变化都需拆回该规则。
- **回归**　[checkbox](../tests/checkbox.spec.ts)、[radio](../tests/radio.spec.ts)、[select](../tests/select.spec.ts)、[tree-select](../tests/tree-select.spec.ts)、[theme](../tests/theme.spec.ts)

### P3-06 减少布局部件中重复的类型和空包装

- **依据**　报告 [L105–106](./component-code-style-review.md#L105-L106)　·　**前置**　[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定)
- **位置**　[layout/header.vue L1](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/layout/header.vue#L1)、[layout/layout.vue L29](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/layout/layout.vue#L29)、[layout/aside.vue L8](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/layout/aside.vue#L8)、[layout/content.vue L6](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/layout/content.vue#L6)
- [x] 用 `Pick<LayoutProps, …>` 引用侧栏共用字段，`collapsed` 仍必传。确认头部只有单一调用且无独立调试或透传依赖，再内联语义化 `header` 和原插槽。侧栏与水印保留独立实现。
- **验收**　对照有无头部、折叠与展开、长内容滚动、水印显示和窗口变化。DOM 层级、地标、插槽内容、类名及键盘焦点不变。若移除调试节点收益不足，仅做类型收敛。
- **回归**　[layout](../tests/layout.spec.ts)、[theme](../tests/theme.spec.ts)

### P3-07 显式处理四处可选返回检查

- **依据**　报告 [L240](./component-code-style-review.md#L240)、[L350](./component-code-style-review.md#L350)　·　**前置**　[P2-10](#p2-10-统一日历年份边界与日期时间范围排序)、[P2-11](#p2-11-统一双输入框的草稿校验与重置订阅)
- **位置**　[calendar/dates.ts L16](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/calendar/dates.ts#L16)、[picker-input.ts L47](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/src/components/picker-input.ts#L47)、[playground/.vitepress/preview-source.ts L21](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/playground/.vitepress/preview-source.ts#L21)、[playground/examples/dialog.demo.vue L35](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/playground/examples/dialog.demo.vue#L35)
- [x] 分开整理组件和 Playground。日期解析失败、无需打开面板的按键、无法识别预览设置名、成功保存配送信息四处明确返回 `undefined`。保留合法日期回写校验、`'panel'`、校验失败的 `false` 及异常传播。暂不变更项目编译选项。
- **验收**　额外启用 `--noImplicitReturns` 后原 4 处 TS7030 清零且无新增。核对 `2025-02-29` 不合法、起点回车移焦、预览代码复制和弹窗保存的校验失败、异步失败、重试成功。
- **回归**　[calendar](../tests/calendar.spec.ts)、[date-picker](../tests/date-picker.spec.ts)、[time-picker](../tests/time-picker.spec.ts)、[dialog](../tests/dialog.spec.ts)、[playground](../tests/playground.spec.ts)、[playground-checklist](../tests/playground-checklist.spec.ts)

## 按组件查找任务

组件名链接到原报告，路由链接到已有的操作清单，末列进入浏览器测试。任务列列出该组件的直接改动、保留项与专项验证。只用于联动回归的组件见各任务的“回归”。操作清单的 **156 条用例** 与浏览器测试的执行条数统计口径不同。

| 组件及子组件、服务 | 关联任务 | Playground 与用例数 | 测试 |
| --- | --- | --- | --- |
| [ConfigProvider 全局配置](./component-code-style-review.md#L53) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P3-01](#p3-01-对齐配置组件入口和类型文件名)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/config-provider/](./component-test-checklist.md#L209) · 4 条 | [theme](../tests/theme.spec.ts)、[playground](../tests/playground.spec.ts) |
| [YmBadge 徽标](./component-code-style-review.md#L77) | [P2-02](#p2-02-统一长度解析并保留各组件的单位规则) | [/badge/](./component-test-checklist.md#L29) · 4 条 | [badge](../tests/badge.spec.ts) |
| [YmButton 按钮](./component-code-style-review.md#L82) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P3-01](#p3-01-对齐配置组件入口和类型文件名)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定)、[P3-03](#p3-03-规范回调声明并保持公开事件名称) | [/button/](./component-test-checklist.md#L40) · 6 条 | [button](../tests/button.spec.ts) |
| [YmDescriptions 描述列表](./component-code-style-review.md#L88)、`YmDescriptionsItem` | [P2-02](#p2-02-统一长度解析并保留各组件的单位规则)、[P2-03](#p2-03-按取值范围统一整数校验和默认值) | [/descriptions/](./component-test-checklist.md#L53) · 4 条 | [descriptions](../tests/descriptions.spec.ts) |
| [YmIcon 图标](./component-code-style-review.md#L93) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-02](#p2-02-统一长度解析并保留各组件的单位规则) | [/icon/](./component-test-checklist.md#L64) · 3 条 | [icon](../tests/icon.spec.ts) |
| [YmImage 图片](./component-code-style-review.md#L98) | [P1-01](#p1-01-规范图片宽高的数字字符串)、[P2-02](#p2-02-统一长度解析并保留各组件的单位规则)、[P2-16](#p2-16-合并图片预览条件与内部预览器)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/image/](./component-test-checklist.md#L74) · 3 条 | [image](../tests/image.spec.ts) |
| [YmLayout 布局](./component-code-style-review.md#L103) | [P3-06](#p3-06-减少布局部件中重复的类型和空包装) | [/layout/](./component-test-checklist.md#L84) · 3 条 | [layout](../tests/layout.spec.ts) |
| [YmQRCode 二维码](./component-code-style-review.md#L108) | [P1-03](#p1-03-区分二维码容量错误和其他编码错误)、[P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-19](#p2-19-复用主题监听和挂载点解析) | [/qrcode/](./component-test-checklist.md#L94) · 3 条 | [qrcode](../tests/qrcode.spec.ts) |
| [YmSpace 间距](./component-code-style-review.md#L113) | [P2-21](#p2-21-消除间距组件的重复写入与双份映射) | [/space/](./component-test-checklist.md#L104) · 3 条 | [space](../tests/space.spec.ts) |
| [YmStatistic 统计数值](./component-code-style-review.md#L118) | [P2-04](#p2-04-合并精度校验和数字格式化) | [/statistic/](./component-test-checklist.md#L114) · 3 条 | [statistic](../tests/statistic.spec.ts) |
| [YmTag 标签](./component-code-style-review.md#L123) | [P2-02](#p2-02-统一长度解析并保留各组件的单位规则) | [/tag/](./component-test-checklist.md#L124) · 4 条 | [tag](../tests/tag.spec.ts) |
| [YmDialog 对话框](./component-code-style-review.md#L130) | [P1-02](#p1-02-核实对话框捕获异常的范围)、[P1-07](#p1-07-统一键盘输入法判断的适用范围) | [/dialog/](./component-test-checklist.md#L137) · 3 条 | [dialog](../tests/dialog.spec.ts) |
| [YmLoading 加载](./component-code-style-review.md#L136) | [P2-19](#p2-19-复用主题监听和挂载点解析)、[P3-01](#p3-01-对齐配置组件入口和类型文件名) | [/loading/](./component-test-checklist.md#L147) · 3 条 | [loading](../tests/loading.spec.ts) |
| [YmMessage 全局提示](./component-code-style-review.md#L142)、`Message` | [P0-03](#p0-03-让批量关闭提示在回调抛错后继续)、[P1-08](#p1-08-固定通知与提示的关闭回调顺序)、[P2-17](#p2-17-共享提示和通知的挂载与计时逻辑)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/message/](./component-test-checklist.md#L157) · 3 条 | [message](../tests/message.spec.ts) |
| [YmNotification 消息通知](./component-code-style-review.md#L149)、`Notification` | [P0-03](#p0-03-让批量关闭提示在回调抛错后继续)、[P1-08](#p1-08-固定通知与提示的关闭回调顺序)、[P2-17](#p2-17-共享提示和通知的挂载与计时逻辑)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/notification/](./component-test-checklist.md#L167) · 3 条 | [notification](../tests/notification.spec.ts) |
| [YmPopup 浮层](./component-code-style-review.md#L155) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-18](#p2-18-消除浮层重复判断并按打开轮次解绑)、[P2-19](#p2-19-复用主题监听和挂载点解析)、[P2-20](#p2-20-整理提示说明与下拉触发属性)、[P3-03](#p3-03-规范回调声明并保持公开事件名称) | [/popup/](./component-test-checklist.md#L177) · 3 条 | [popup](../tests/popup.spec.ts) |
| [YmProgress 进度条](./component-code-style-review.md#L161) | [P2-02](#p2-02-统一长度解析并保留各组件的单位规则) | [/progress/](./component-test-checklist.md#L187) · 3 条 | [progress](../tests/progress.spec.ts) |
| [YmTooltip 文字提示](./component-code-style-review.md#L166) | [P2-20](#p2-20-整理提示说明与下拉触发属性) | [/tooltip/](./component-test-checklist.md#L197) · 3 条 | [tooltip](../tests/tooltip.spec.ts) |
| [YmForm 表单](./component-code-style-review.md#L173)、`YmFormItem` | [P0-02](#p0-02-按实际生效的表单规则处理空值)、[P1-04](#p1-04-明确表单重置时谁提供默认值)、[P2-03](#p2-03-按取值范围统一整数校验和默认值)、[P2-05](#p2-05-简化表单提交版本和校验反馈)、[P3-01](#p3-01-对齐配置组件入口和类型文件名)、[P3-04](#p3-04-统一表单插槽签名并验证扩展字段类型) | [/form/](./component-test-checklist.md#L271) · 4 条 | [form](../tests/form.spec.ts) |
| [YmInput 输入框](./component-code-style-review.md#L181) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-06](#p2-06-收拢输入框同步和多行文本的长度判断)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/input/](./component-test-checklist.md#L293) · 4 条 | [input](../tests/input.spec.ts) |
| [YmInputNumber 数字输入框](./component-code-style-review.md#L187) | [P1-07](#p1-07-统一键盘输入法判断的适用范围)、[P2-04](#p2-04-合并精度校验和数字格式化)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/input-number/](./component-test-checklist.md#L304) · 3 条 | [input-number](../tests/input-number.spec.ts) |
| [YmTextarea 多行文本框](./component-code-style-review.md#L193) | [P2-03](#p2-03-按取值范围统一整数校验和默认值)、[P2-06](#p2-06-收拢输入框同步和多行文本的长度判断)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/textarea/](./component-test-checklist.md#L356) · 3 条 | [textarea](../tests/textarea.spec.ts) |
| [YmCheckbox 复选框](./component-code-style-review.md#L199)、`YmCheckboxGroup` | [P0-01](#p0-01-隔离树选择器与外层复选框组)、[P1-04](#p1-04-明确表单重置时谁提供默认值)、[P1-05](#p1-05-验证单选组重置与受控回滚)、[P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-07](#p2-07-统一复选单选与开关的基础值声明)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定)、[P3-05](#p3-05-提取两组控件的共同样式) | [/checkbox/](./component-test-checklist.md#L233) · 4 条 | [checkbox](../tests/checkbox.spec.ts) |
| [YmRadio 单选框](./component-code-style-review.md#L206)、`YmRadioGroup` | [P1-05](#p1-05-验证单选组重置与受控回滚)、[P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-07](#p2-07-统一复选单选与开关的基础值声明)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定)、[P3-05](#p3-05-提取两组控件的共同样式) | [/radio/](./component-test-checklist.md#L314) · 3 条 | [radio](../tests/radio.spec.ts) |
| [YmSwitch 开关](./component-code-style-review.md#L211) | [P2-07](#p2-07-统一复选单选与开关的基础值声明)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/switch/](./component-test-checklist.md#L346) · 3 条 | [switch](../tests/switch.spec.ts) |
| [YmSelect 选择器](./component-code-style-review.md#L216) | [P0-01](#p0-01-隔离树选择器与外层复选框组)、[P1-04](#p1-04-明确表单重置时谁提供默认值)、[P1-07](#p1-07-统一键盘输入法判断的适用范围)、[P2-08](#p2-08-减少两类选择器的重复选中计算)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定)、[P3-04](#p3-04-统一表单插槽签名并验证扩展字段类型)、[P3-05](#p3-05-提取两组控件的共同样式) | [/select/](./component-test-checklist.md#L334) · 5 条 | [select](../tests/select.spec.ts) |
| [YmTreeSelect 树选择器](./component-code-style-review.md#L222) | [P0-01](#p0-01-隔离树选择器与外层复选框组)、[P1-04](#p1-04-明确表单重置时谁提供默认值)、[P1-07](#p1-07-统一键盘输入法判断的适用范围)、[P2-08](#p2-08-减少两类选择器的重复选中计算)、[P2-09](#p2-09-共用树的搜索路径和可见行计算)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定)、[P3-05](#p3-05-提取两组控件的共同样式) | [/tree-select/](./component-test-checklist.md#L382) · 4 条 | [tree-select](../tests/tree-select.spec.ts) |
| [YmColorPicker 颜色选择器](./component-code-style-review.md#L228)、`YmColorPickerPanel` | [P1-07](#p1-07-统一键盘输入法判断的适用范围)、[P2-12](#p2-12-清理颜色通道的未调用分支与重复复制)、[P2-13](#p2-13-避免单色与渐变重复解析)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/color-picker/](./component-test-checklist.md#L244) · 4 条 | [color-picker](../tests/color-picker.spec.ts) |
| [YmCalendar 日历](./component-code-style-review.md#L237) | [P1-04](#p1-04-明确表单重置时谁提供默认值)、[P2-10](#p2-10-统一日历年份边界与日期时间范围排序)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定)、[P3-03](#p3-03-规范回调声明并保持公开事件名称)、[P3-07](#p3-07-显式处理四处可选返回检查) | [/calendar/](./component-test-checklist.md#L222) · 4 条 | [calendar](../tests/calendar.spec.ts) |
| [YmDatePicker 日期选择器](./component-code-style-review.md#L243) | [P1-04](#p1-04-明确表单重置时谁提供默认值)、[P2-10](#p2-10-统一日历年份边界与日期时间范围排序)、[P2-11](#p2-11-统一双输入框的草稿校验与重置订阅)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/date-picker/](./component-test-checklist.md#L255) · 9 条 | [date-picker](../tests/date-picker.spec.ts) |
| [YmTimePicker 时间选择器](./component-code-style-review.md#L249) | [P1-04](#p1-04-明确表单重置时谁提供默认值)、[P2-10](#p2-10-统一日历年份边界与日期时间范围排序)、[P2-11](#p2-11-统一双输入框的草稿校验与重置订阅)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/time-picker/](./component-test-checklist.md#L366) · 9 条 | [time-picker](../tests/time-picker.spec.ts) |
| [YmRate 评分](./component-code-style-review.md#L255) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-02](#p2-02-统一长度解析并保留各组件的单位规则)、[P2-03](#p2-03-按取值范围统一整数校验和默认值)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/rate/](./component-test-checklist.md#L324) · 3 条 | [rate](../tests/rate.spec.ts) |
| [YmUpload 文件上传](./component-code-style-review.md#L260)、`uploadFiles` | [P1-04](#p1-04-明确表单重置时谁提供默认值)、[P1-06](#p1-06-集中上传前置判断并保留取消行为)、[P2-03](#p2-03-按取值范围统一整数校验和默认值)、[P2-14](#p2-14-精简上传组合函数返回值与文件名计算)、[P2-15](#p2-15-按配置复用上传规则并统一错误读取)、[P3-04](#p3-04-统一表单插槽签名并验证扩展字段类型) | [/upload/](./component-test-checklist.md#L393) · 5 条 | [upload](../tests/upload.spec.ts) |
| [YmImageUpload 图片上传](./component-code-style-review.md#L268) | [P1-04](#p1-04-明确表单重置时谁提供默认值)、[P2-14](#p2-14-精简上传组合函数返回值与文件名计算)、[P2-15](#p2-15-按配置复用上传规则并统一错误读取)、[P2-16](#p2-16-合并图片预览条件与内部预览器)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/image-upload/](./component-test-checklist.md#L282) · 4 条 | [image-upload](../tests/image-upload.spec.ts) |
| [YmDropdown 下拉操作菜单](./component-code-style-review.md#L277) | [P2-20](#p2-20-整理提示说明与下拉触发属性) | [/dropdown/](./component-test-checklist.md#L407) · 4 条 | [dropdown](../tests/dropdown.spec.ts) |
| [YmMenu 导航菜单](./component-code-style-review.md#L283) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-22](#p2-22-减少菜单激活判断和步骤状态重复计算)、[P3-02](#p3-02-统一属性注释导入顺序和私有组件命名约定) | [/menu/](./component-test-checklist.md#L418) · 3 条 | [menu](../tests/menu.spec.ts) |
| [YmPagination 分页](./component-code-style-review.md#L289) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-03](#p2-03-按取值范围统一整数校验和默认值)、[P2-23](#p2-23-复用分页按钮状态与标签定位结果) | [/pagination/](./component-test-checklist.md#L428) · 3 条 | [pagination](../tests/pagination.spec.ts) |
| [YmSteps 步骤条](./component-code-style-review.md#L295) | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-22](#p2-22-减少菜单激活判断和步骤状态重复计算) | [/steps/](./component-test-checklist.md#L438) · 3 条 | [steps](../tests/steps.spec.ts) |
| [YmSwiper 轮播框](./component-code-style-review.md#L300)、`YmSwiperItem` | [P2-24](#p2-24-精简轮播下标判断并核对定时器)、[P3-03](#p3-03-规范回调声明并保持公开事件名称) | [/swiper/](./component-test-checklist.md#L448) · 4 条 | [swiper](../tests/swiper.spec.ts) |
| [YmTabs 选项卡](./component-code-style-review.md#L306)、`YmTabPanel` | [P2-01](#p2-01-统一四档尺寸定义与样式名单)、[P2-23](#p2-23-复用分页按钮状态与标签定位结果) | [/tabs/](./component-test-checklist.md#L459) · 4 条 | [tabs](../tests/tabs.spec.ts) |
| [YmTree 树形控件](./component-code-style-review.md#L312) | [P2-09](#p2-09-共用树的搜索路径和可见行计算)、[P3-03](#p3-03-规范回调声明并保持公开事件名称) | [/tree/](./component-test-checklist.md#L470) · 3 条 | [tree](../tests/tree.spec.ts) |

## 回归测试与业务验收

### 每项修改的验证顺序

1. 找到对应的测试夹具和最接近的现有断言。行为修复先补能失败的用例，重构先保存当前输出。使用仓库 [Node 版本](../.nvmrc)和[脚本](../package.json)，在项目根目录运行。
2. 完成最小修改后运行类型检查和任务列出的测试。下例用于 P0-01，其他任务替换为各自的测试文件。`test:browser` 会先构建组件库和 Playground，再运行 Playwright。

```sh
npm run typecheck
PLAYWRIGHT_CHANNEL=chrome npm run test:browser -- tests/tree-select.spec.ts tests/select.spec.ts tests/checkbox.spec.ts tests/form.spec.ts
```

3. 在浏览器逐个打开索引中的 Playground 页面或测试夹具。除任务里的异常路径，至少走一遍正常操作、恢复或再次操作。对可交互控件核对鼠标和键盘、事件次数、可访问属性、焦点及原生值。涉及样式时保存相同内容与视口的前后截图。涉及异步时用可控的请求顺序或模拟时钟复现，检查卸载后无继续写入。

4. 记录任务号、组件、用例编号、操作、预期、实际、测试结果与证据。若只补测试或保留实现，写清触发路径和保留理由。自动化、人工操作与受环境限制未验证的部分分开记录，未验证场景不能勾选通过。

### 跨组件业务流程

涉及表单、筛选、分页、弹窗、文件上传或共享样式时，复跑[采购单业务测试](https://github.com/ZengKeven/YmUi/blob/a26aed343ca0f35081d532935667373e5a658320/tests/orders.spec.ts#L3)。在 `1440 × 900` 和 `360 × 640` 各执行一遍，操作入口为 `/tests/fixture/orders.html`。

| 步骤 | 操作 | 通过条件 |
| --- | --- | --- |
| 查询与翻页 | 选择杭州仓，查询后进入第 2 页并编辑 `PO-260016`。 | 36 条缩至 12 条，页码正确，编辑弹窗能操作。 |
| 校验与失败恢复 | 清空收货人并提交，补回收货人和备注，拖入长文件名 CSV，再触发保存失败。 | 空值有明确提示。失败后字段和附件仍在，窄屏不横向溢出。 |
| 重试与回读 | 按 Enter 重试，重新打开同一笔采购单。 | 焦点回到编辑按钮，仓库与页码保留。重新打开后能读回内容，附件后缀完整。 |
| 空结果与重置 | 取消编辑，搜索 `PO-999999`，再重置。 | 空状态正常，恢复全部仓库、第 1 页、36 条记录。 |

### 每个优先级完成后

运行以下前两条命令。第三条用于对照额外类型检查，在 P3-07 完成后要求 4 处 TS7030 清零。类型检查包含[透传属性用例](../tests/tsconfig.fallthrough.json)，浏览器执行配置见 [Playwright 配置](../playwright.config.ts)。

```sh
npm run typecheck
PLAYWRIGHT_CHANNEL=chrome npm run test:browser -- --reporter=dot --workers=4
node_modules/.bin/vue-tsc --noEmit --noUnusedLocals --noUnusedParameters --allowUnreachableCode false --noFallthroughCasesInSwitch --noImplicitReturns
```

对照原报告的[验证结果](./component-code-style-review.md#L345)逐套核对。新增测试列出名称与断言，原有用例不得因跳过、移除断言或减少浏览器项目而缺失。若基线已有失败，先在未修改版本复跑同一用例并记录差异。

## 交付与回退

- **提交单位**　P0 三项和 P1 的图片修复分别提交，测试与实现一起审阅。P1 风险验证与后续行为调整分开。P2 将公共逻辑、第一处调用与测试一起提交，再逐个迁移其余调用者。P3 文件移动与功能调整分开。各阶段通过后再合并或推送。
- **停止与回退条件**　出现额外事件、表单提交值改变、旧异步结果覆盖新状态、关闭或卸载后残留、焦点丢失、视觉变化或公开类型不兼容，先停止依赖该改动的迁移。仅回退对应改动，保留复现证据，复跑受影响组件及业务流程。共享实现有问题时先恢复调用者，再撤回公共函数。
- **完成记录**　每项结果标为“已修复”“已精简”“已验证保留”或“待处理”。保留项附复核证据，待处理项说明原因和下一步。同步更新行为有变化的组件文档和测试清单。交付时汇总各阶段改动、测试结果、剩余限制与提交编号。

### 覆盖核对

下表按任务中的“依据”去重统计。同一问题的复现表和精简示例只做索引，不重复计为新问题。每条记录指定一个主任务，其他相关任务通过依赖和回归用例关联。

| 阶段 | 任务数 | 组件记录 | 公共约定 | 异常复核 | 额外类型检查 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [P0](#p0-修复选中校验和批量关闭) | 3 | 3 | 0 | 1 | 0 |
| [P1](#p1-处理图片尺寸与兼容性风险) | 8 | 14 | 2 | 5 | 0 |
| [P2](#p2-清理重复判断与共享逻辑) | 24 | 90 | 4 | 4 | 0 |
| [P3](#p3-统一代码风格与内部组织) | 7 | 11 | 5 | 0 | 1 |
| **合计** | **42** | **118** | **11** | **10** | **1** |

原报告 118 条组件记录中有 4 条已复现、2 条风险、41 条可简化、27 条复用、19 条风格和 25 条保留。[11 条公共约定](./component-code-style-review.md#L63)、[10 条异常复核](./component-code-style-review.md#L324)和[额外类型检查](./component-code-style-review.md#L350)会与组件记录交叉。**140 条出处代表核对范围，不能据此推算缺陷数。**
