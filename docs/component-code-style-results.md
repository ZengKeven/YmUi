# YmUi 组件代码风格与冗余修改结果

2026-12-21 · [原始检查](./component-code-style-review.md) · [修改计划](./component-code-style-plan.md) · [测试清单](./component-test-checklist.md) · [本轮新增的 63 项测试](./component-test-checklist.md#新增自动化回归)

**42 项任务已执行，最终回归 472 项通过。** 按每项的主要结果归类，10 项已修复，31 项已精简，1 项经验证保留兼容行为。范围包括 41 个业务组件目录中的 48 个公开组件，以及 `Message`、`Notification`、`uploadFiles`。共享的内部目录不计入业务组件数。

## 验证摘要

| 阶段 | 任务数 | 整套测试通过数 | 本阶段新增 | 对应版本 |
| --- | ---: | ---: | ---: | --- |
| 原始版本，隔离目录复测 | — | 409 | — | [`a26aed3`](https://github.com/ZengKeven/YmUi/commit/a26aed343ca0f35081d532935667373e5a658320) |
| [P0](#p0) 正确性 | 3 | 413 | 4 | [`6b27a26`](https://github.com/ZengKeven/YmUi/commit/6b27a26bbe2c32741efec8bc0570ce8e72a6ce96) |
| [P1](#p1) 兼容性与异常 | 8 | 433 | 20 | [`b135864`](https://github.com/ZengKeven/YmUi/commit/b13586416a74a2e3fa30f08fef5c347bbbf752ba) |
| [P2](#p2) 精简与共享 | 24 | 465 | 32 | [`c166e31`](https://github.com/ZengKeven/YmUi/commit/c166e31de3e5e34b7ecba006e0be723168e9da62) |
| [P3](#p3) 风格与类型 | 7 | 468 | 3 | [`df2d387`](https://github.com/ZengKeven/YmUi/commit/df2d3870d0486aa9e328da7f8efdf178ef6d7b0b) |
| P1-07 补测合成输入后修复 | 归入 P1-07 | **472** | 4 | [`6fa9bc2`](https://github.com/ZengKeven/YmUi/commit/6fa9bc2bb1c21e02825641ba20f6f66917f44fc0) |

- 按项目、文件、所属分组和测试名称逐条比对，原有 409 项全部保留。最终组件项目 361 项，Playground 项目 111 项。其中 5 项直接运行逻辑断言，其他 467 项使用浏览器。无失败、跳过或重试通过。各阶段和定向测试有重叠，不能相加。
- 每批修改后用 Chrome 操作对应夹具或 Playground，阶段结束后重新构建库、类型声明与文档并回归。最后一次整套测试用时约 1.8 分钟。额外的返回路径检查由 4 处 TS7030 降至 0，项目编译选项未放宽。
- 另做了 102 对截图及计算样式对照、包导出核对、外部项目编译、轮播重排测量和新旧版本复现。这些检查单独计数。
- **验证范围**　测试使用 Chrome。输入法用例覆盖浏览器合成输入和组合键事件，未操作 macOS 中文输入法的候选窗口。触屏、强制颜色、后台可见性和部分像素比场景使用模拟环境。没有据此推断 Safari、Firefox 或真机表现。

## 同一用例在新旧版本上的结果

在独立目录用基线构建产物运行同一批新增测试。确认旧版本的脚本和样式与初始留存文件一致。以下 10 项在旧版均因对应行为断言失败，在最终版全部通过。

| 场景 | 旧版实际结果 | 最终结果 | 用例 |
| --- | --- | --- | --- |
| 组内树选择 | 华东行已选，复选框却未勾选。 | 行、标签、复选框和提交值一致，外组不变。 | [AUTO-57](./component-test-checklist.md#L567) |
| 空值混合规则 | 除首项必填外，忽略项和后置必填也失败。 | 只有首个生效约束为必填的字段失败。 | [AUTO-28](./component-test-checklist.md#L538) |
| 批量关闭 | A 抛错后记录为 `A,original`。 | 记录为 `A,B,original`。新建的 C 留给下一轮。 | [AUTO-38](./component-test-checklist.md#L548) |
| 图片数字字符串 | 宽度 `' 12 '` 实测 300px。 | 宽高按 12px 渲染，清空后移除旧值。 | [AUTO-33](./component-test-checklist.md#L543) |
| 对话框回调 | 显隐监听器异常进入业务错误路径。 | 监听器与业务处理器分别报错，不重复触发。 | [AUTO-19](./component-test-checklist.md#L529) |
| 字段状态插槽 | 表单反馈顶替字段指定的节点。 | 有内容时显示字段节点，空时回退表单反馈。 | [AUTO-27](./component-test-checklist.md#L537) |
| 中文候选输入 | 别名框提前提交一次，备注中多出换行，两类筛选框按 Esc 误关。 | 不提前提交、换行或搜索。确认“仓”只发一次变更。 | [AUTO-06](./component-test-checklist.md#L516)–[AUTO-09](./component-test-checklist.md#L519) |

在 P3 阶段结束后的追加实验中，按键判断已经生效，但 Chrome 仍可能为回车发出 `isComposing=false` 的 `beforeinput`。它会提前触发 `change`，从而把 `cang` 当成查询词。现在只在组件记录的合成区间内阻止 `insertLineBreak`，保留候选文字写入及结束后的正常回车。见 [输入处理](../src/components/form/native-input.ts) 和 [自动化用例](../tests/composition.spec.ts)。

## 采购单流程

[业务夹具](../tests/fixture/orders.html) 和 [端到端测试](../tests/orders.spec.ts) 在 1440 × 900 和 360 × 640 各执行一遍，结果一致。

1. 选择杭州仓后由 36 条变为 12 条，翻到第 2 页编辑 `PO-260016`。
2. 收货人为空时正确拦截。补回收货人、备注及长文件名 CSV，模拟失败后内容和附件都保留，窄屏弹窗不溢出。
3. 按回车重试后焦点回到编辑按钮，筛选与页码保留。重新打开后收货人、备注和附件名一致，后缀完整。
4. 取消编辑，搜索不存在的采购单再重置，恢复全部仓库、第 1 页和 36 条记录。

## 逐项记录

任务号链接到计划中的原始检查范围。AUTO 编号链接到新增测试，已有测试被扩展的任务直接链接到相应套件。每行记录主要结果与实测行为。P1-04 和 P1-05 共用重置夹具和一次提交，跨组件的公共逻辑与调用方按可独立验证的范围分批提交。

## P0

修复选中、规则和清理顺序。

| 任务 | 状态 | 修改与验证结果 | 验证入口 | 提交 |
| --- | --- | --- | --- | --- |
| [P0-01](./component-code-style-plan.md#p0-01-隔离树选择器与外层复选框组) | 已修复 | 树选择器隔离外层复选框组。勾选华南、取消和删标签后，行、复选框、标签与表单值一致。每步只触发一对更新与变更事件，外组保持不变。 | [AUTO-57](./component-test-checklist.md#L567) | [`7624c65`](https://github.com/ZengKeven/YmUi/commit/7624c6560968a8a5772411f20c6ad9e732cbe06a) |
| [P0-02](./component-code-style-plan.md#p0-02-按实际生效的表单规则处理空值) | 已修复 | 原先后置的校验器会改变首条约束对空值的处理。现在空值、星号、必填语义均取首个生效键。组合规则不调用后置回调，拆成独立规则时仅调用一次。 | [AUTO-28](./component-test-checklist.md#L538)、[AUTO-29](./component-test-checklist.md#L539) | [`6b27a26`](https://github.com/ZengKeven/YmUi/commit/6b27a26bbe2c32741efec8bc0570ce8e72a6ce96) |
| [P0-03](./component-code-style-plan.md#p0-03-让批量关闭提示在回调抛错后继续) | 已修复 | 提示 A 抛错后仍关闭 B，仅保留回调中新建的 C。重复关闭不重入，单个错误按原对象抛出，多个错误按执行顺序汇总。 | [AUTO-38](./component-test-checklist.md#L548) | [`e699b6a`](https://github.com/ZengKeven/YmUi/commit/e699b6a84b72cca4f5f24e1ba91b1af1530321a3) |

## P1

核对兼容约定和异常边界，先用测试固定原行为。

| 任务 | 状态 | 修改与验证结果 | 验证入口 | 提交 |
| --- | --- | --- | --- | --- |
| [P1-01](./component-code-style-plan.md#p1-01-规范图片宽高的数字字符串) | 已修复 | 图片宽高传入带空格的数字后实测为 12px。清空、零值、百分比和 CSS 表达式各按原有单位规则处理。 | [AUTO-33](./component-test-checklist.md#L543) | [`cafa8ef`](https://github.com/ZengKeven/YmUi/commit/cafa8ef543a60251514f4a66af70e92091b6ba1d) |
| [P1-02](./component-code-style-plan.md#p1-02-核实对话框捕获异常的范围) | 已修复 | 对话框只捕获确认和取消回调的业务异常。显隐、关闭监听器出错时不再误发业务失败事件。覆盖有无应用错误处理器、重试和旧请求返回。 | [AUTO-19](./component-test-checklist.md#L529) | [`e771814`](https://github.com/ZengKeven/YmUi/commit/e771814c9ef43a217a1cf2b857a402565410e2fd) |
| [P1-03](./component-code-style-plan.md#p1-03-区分二维码容量错误和其他编码错误) | 已修复 | 只把长度超过 7,089 或编码器确认的容量不足转成占位。其他 RangeError 原样上抛。覆盖数字、H 级多字节文本和两种渲染方式，第三方源码未改。 | [AUTO-47](./component-test-checklist.md#L557) | [`91d092c`](https://github.com/ZengKeven/YmUi/commit/91d092c9d1a8c24cde7dc785ea5eb54fe9d9df80) |
| [P1-04](./component-code-style-plan.md#p1-04-明确表单重置时谁提供默认值) | 已验证保留 | 记录挂载值、重置时默认值和父级回写的区别。覆盖 initial、empty、局部重置、原生重置及取消重置。保留不同控件的数组复制与引用语义。 | [AUTO-21](./component-test-checklist.md#L531)、[AUTO-22](./component-test-checklist.md#L532) | [`06f1b7d`](https://github.com/ZengKeven/YmUi/commit/06f1b7d7338973d257681b5ad11628427c118e88) |
| [P1-05](./component-code-style-plan.md#p1-05-验证单选组重置与受控回滚) | 已精简 | 单选组名只派生一次，省略默认勾选、传 undefined 和传 false 均恢复为未选。保留受控拒绝后的回滚与同值再选路径。 | [AUTO-23](./component-test-checklist.md#L533)、[AUTO-24](./component-test-checklist.md#L534) | [`06f1b7d`](https://github.com/ZengKeven/YmUi/commit/06f1b7d7338973d257681b5ad11628427c118e88) |
| [P1-06](./component-code-style-plan.md#p1-06-集中上传前置判断并保留取消行为) | 已精简 | 上传入口确定原件、地址和请求方式，内部 XHR 直接使用已检查参数。取消前不分派请求，完成后忽略迟到进度。保留非 JSON 响应、格式化异常和 HTTP 错误处理。 | [AUTO-59](./component-test-checklist.md#L569)、[AUTO-60](./component-test-checklist.md#L570) | [`ff4f6e4`](https://github.com/ZengKeven/YmUi/commit/ff4f6e42c8a7743869b8337bbcdac4d14af5aec2) |
| [P1-07](./component-code-style-plan.md#p1-07-统一键盘输入法判断的适用范围) | 已修复 | 统一组合键判断，保留对话框 Esc 处理。候选输入中按 Enter 不提交原生表单、不插入多余换行、不提前搜索。确认“仓”只更新一次，结束后正常接收回车与 Esc。 | [AUTO-06](./component-test-checklist.md#L516)–[AUTO-16](./component-test-checklist.md#L526) | [`716e42b`](https://github.com/ZengKeven/YmUi/commit/716e42b078103178f2a75a7da936f5c09c7ea5c7)、[`6fa9bc2`](https://github.com/ZengKeven/YmUi/commit/6fa9bc2bb1c21e02825641ba20f6f66917f44fc0) |
| [P1-08](./component-code-style-plan.md#p1-08-固定通知与提示的关闭回调顺序) | 已修复 | 专用回调抛错后仍调用 onClose。单错保留原对象，双错按发生顺序汇总。提示先执行专用回调再移除，通知先移除。两类服务相互独立。 | [AUTO-39](./component-test-checklist.md#L549)–[AUTO-42](./component-test-checklist.md#L552) | [`b135864`](https://github.com/ZengKeven/YmUi/commit/b13586416a74a2e3fa30f08fef5c347bbbf752ba) |

## P2

统一共享逻辑，保留有行为差异或没有明确性能收益的实现。

| 任务 | 状态 | 修改与验证结果 | 验证入口 | 提交 |
| --- | --- | --- | --- | --- |
| [P2-01](./component-code-style-plan.md#p2-01-统一四档尺寸定义与样式名单) | 已精简 | 配置层统一四档尺寸、属性校验和 CSS 作用范围。核对默认中号、嵌套继承、显式中号覆盖、零圆角与主题对比色。 | [AUTO-54](./component-test-checklist.md#L564) | [`b8a753c`](https://github.com/ZengKeven/YmUi/commit/b8a753c5e6391a6131b905c0b4181b3af1fbf35a) |
| [P2-02](./component-code-style-plan.md#p2-02-统一长度解析并保留各组件的单位规则) | 已精简 | 共用数值像素与 CSS 长度解析。徽标允许负偏移，描述列宽限制非负，标签保留最大宽度。图标的字符串仍是 CSS 值，纯数字请用数值绑定。 | [AUTO-53](./component-test-checklist.md#L563) | [`c1de683`](https://github.com/ZengKeven/YmUi/commit/c1de683cbc0fb7130fa35c331d61b37a654b3d58) |
| [P2-03](./component-code-style-plan.md#p2-03-按取值范围统一整数校验和默认值) | 已精简 | 跨度、列数、页容量按正安全整数回退。评分允许零颗星，上传上限和文本行数保留各自的零值约定。 | [AUTO-44](./component-test-checklist.md#L554) | [`537c36b`](https://github.com/ZengKeven/YmUi/commit/537c36ba2a2dc088b3876bf5621b76a455564875) |
| [P2-04](./component-code-style-plan.md#p2-04-合并精度校验和数字格式化) | 已精简 | 数值输入与统计共用 0–20 位精度判断。显示、颜色和提交读取同一个归一化结果。指定精度下无可用值时取较近边界。 | [AUTO-45](./component-test-checklist.md#L555) | [`be9554f`](https://github.com/ZengKeven/YmUi/commit/be9554f2473e2c9c5eb2524f20f9ef6c78716bfd) |
| [P2-05](./component-code-style-plan.md#p2-05-简化表单提交版本和校验反馈) | 已精简 | 复用失效标记和重置类型。校验失败、卸载或重置使旧提交失效。保留年份位数、月日严格格式和原生提交抛错后的恢复。 | [AUTO-25](./component-test-checklist.md#L535)、[AUTO-26](./component-test-checklist.md#L536)、[AUTO-30](./component-test-checklist.md#L540) | [`7a5ebec`](https://github.com/ZengKeven/YmUi/commit/7a5ebecd5638ba2291a5b42d1f7d7908236f9e00) |
| [P2-06](./component-code-style-plan.md#p2-06-收拢输入框同步和多行文本的长度判断) | 已精简 | 输入框和多行文本共享聚焦与重置订阅。清空后读取同步聚焦监听器留下的值。保留最大长度、字数与描述标识的语义。 | [AUTO-34](./component-test-checklist.md#L544) | [`8ba763b`](https://github.com/ZengKeven/YmUi/commit/8ba763b90d41e16d76b0c08a518a52f7e319d425) |
| [P2-07](./component-code-style-plan.md#p2-07-统一复选单选与开关的基础值声明) | 已精简 | 复用选项和分组值声明，空字符串、数字 0、布尔 false 均可选。开关仍在异步确认后复核状态，拒绝时不变更。 | [checkbox](../tests/checkbox.spec.ts)、[radio](../tests/radio.spec.ts)、[switch](../tests/switch.spec.ts) | [`88b170b`](https://github.com/ZengKeven/YmUi/commit/88b170b72be37c1435006a5c26b7f8a56abcf52e) |
| [P2-08](./component-code-style-plan.md#p2-08-减少两类选择器的重复选中计算) | 已精简 | 两类选择器共用选中值和重置流程。达到上限后仍可移除，过期的搜索成功或失败均不能覆盖当前结果。 | [select](../tests/select.spec.ts)、[tree-select](../tests/tree-select.spec.ts) | [`c7a67f6`](https://github.com/ZengKeven/YmUi/commit/c7a67f674e872275d858d3159df4f21cbad840e4) |
| [P2-09](./component-code-style-plan.md#p2-09-共用树的搜索路径和可见行计算) | 已精简 | 树与树选择共用层级、命中路径和可见行。父节点直接命中时可折叠后代，纯祖先与命中项继续区分。 | [AUTO-58](./component-test-checklist.md#L568) | [`2929918`](https://github.com/ZengKeven/YmUi/commit/2929918b84b213d0cb8f79dbcd2a7e9cdb907797) |
| [P2-10](./component-code-style-plan.md#p2-10-统一日历年份边界与日期时间范围排序) | 已精简 | 统一年份边界与日期、时间范围排序。单月及双月在 0001、9999 年保持有效焦点，倒序输入得到有序范围。 | [AUTO-17](./component-test-checklist.md#L527) | [`2b5ce9e`](https://github.com/ZengKeven/YmUi/commit/2b5ce9efc649104a649eec4ff6be01bffa484a89) |
| [P2-11](./component-code-style-plan.md#p2-11-统一双输入框的草稿校验与重置订阅) | 已精简 | 起止输入共用可访问属性和重置逻辑。标签各自可辨，描述可共享。Tab、Shift+Tab、起点回车及草稿提交均按原顺序执行。 | [AUTO-18](./component-test-checklist.md#L528)、[AUTO-55](./component-test-checklist.md#L565) | [`4d09dc0`](https://github.com/ZengKeven/YmUi/commit/4d09dc04a182b63b508eef3e538d09e611f6d5ae) |
| [P2-12](./component-code-style-plan.md#p2-12-清理颜色通道的未调用分支与重复复制) | 已精简 | 仅计算当前颜色格式需要的通道。覆盖格式与透明度组合、最近颜色替换、数组原地变更和键盘编辑。 | [AUTO-02](./component-test-checklist.md#L512)–[AUTO-04](./component-test-checklist.md#L514) | [`5ad6b82`](https://github.com/ZengKeven/YmUi/commit/5ad6b820762e55d5fe504105071de581bf303265) |
| [P2-13](./component-code-style-plan.md#p2-13-避免单色与渐变重复解析) | 已精简 | 复用单色和渐变解析，缓存色板。无效预览保持为空，灰色色相和受控色标身份保持稳定。 | [AUTO-05](./component-test-checklist.md#L515) | [`d8f3aac`](https://github.com/ZengKeven/YmUi/commit/d8f3aac5d024aed6f77209650b481e0f168af941) |
| [P2-14](./component-code-style-plan.md#p2-14-精简上传组合函数返回值与文件名计算) | 已精简 | 文件名与短后缀一次拆分。同名文件分别移除，图片卡片沿用原标识，重排不串预览和进度。 | [AUTO-63](./component-test-checklist.md#L573) | [`0c0c1a9`](https://github.com/ZengKeven/YmUi/commit/0c0c1a92ab0f647f406794cac778665e96aab559) |
| [P2-15](./component-code-style-plan.md#p2-15-按配置复用上传规则并统一错误读取) | 已精简 | 按配置更新上传规则。验证大小等于上限、多 1 字节、通配符、空 MIME 和错误优先级。图片入口仍拒绝非图片。 | [AUTO-31](./component-test-checklist.md#L541)、[AUTO-61](./component-test-checklist.md#L571)、[AUTO-62](./component-test-checklist.md#L572) | [`66e6fac`](https://github.com/ZengKeven/YmUi/commit/66e6fac289ce53efa863ac35c32ce8c0e9deb1c7) |
| [P2-16](./component-code-style-plan.md#p2-16-合并图片预览条件与内部预览器) | 已精简 | 图片与图片上传共用内部预览器。慢图切换、键盘打开、Esc 回焦、删除和卸载后，旧图片不覆盖新状态，每个不再使用的对象地址只释放一次。 | [AUTO-32](./component-test-checklist.md#L542) | [`05550c6`](https://github.com/ZengKeven/YmUi/commit/05550c6fbfc3df227d40c4c459fe414b045419a1) |
| [P2-17](./component-code-style-plan.md#p2-17-共享提示和通知的挂载与计时逻辑) | 已精简 | 命令式反馈共用宿主与主题查找，内联反馈共用计时、焦点和按钮状态。队列保持分离，禁用表单内可关闭，卸载后无迟到回调。 | [AUTO-43](./component-test-checklist.md#L553) | [`ff5095d`](https://github.com/ZengKeven/YmUi/commit/ff5095df0bced67b1d7bf0f12b5fe4766d37c3d3)、[`6acec7b`](https://github.com/ZengKeven/YmUi/commit/6acec7bbefe29ac292e9e12c18705e62822d1f1c) |
| [P2-18](./component-code-style-plan.md#p2-18-消除浮层重复判断并按打开轮次解绑) | 已精简 | 按每次打开绑定和移除浮层监听，复用事件路径。触屏不误开悬停浮层，嵌套、卸载和再次打开后 Esc 只作用于当前一层。 | [AUTO-46](./component-test-checklist.md#L556) | [`9597919`](https://github.com/ZengKeven/YmUi/commit/959791967ba94f943aee3eb59d4af7fb2587a6bb) |
| [P2-19](./component-code-style-plan.md#p2-19-复用主题监听和挂载点解析) | 已精简 | 加载、浮层与二维码按来源文档解析挂载点和窗口。iframe 内主题可切换，模拟像素比 3 时画布按来源窗口重绘。 | [AUTO-36](./component-test-checklist.md#L546) | [`1289645`](https://github.com/ZengKeven/YmUi/commit/12896456d40e389a927ee74b94f618c0eff85bf6) |
| [P2-20](./component-code-style-plan.md#p2-20-整理提示说明与下拉触发属性) | 已精简 | 提示说明只增删自己的 ID。下拉菜单切换四种触发方式、换目标和卸载时，原宿主的属性恢复。 | [AUTO-20](./component-test-checklist.md#L530)、[AUTO-56](./component-test-checklist.md#L566) | [`8d232bf`](https://github.com/ZengKeven/YmUi/commit/8d232bfe8e95cde0f31a11eb573fd31bb9804008) |
| [P2-21](./component-code-style-plan.md#p2-21-消除间距组件的重复写入与双份映射) | 已精简 | 继承与显式间距共用 CSS 变量，四档实测 4、8、16、24px。缩窄、插入和重排后，分隔符与相邻项匹配，输入框保留焦点。 | [space](../tests/space.spec.ts) | [`b66bf83`](https://github.com/ZengKeven/YmUi/commit/b66bf8397881673ebcab8d736cdcb06e446c8e89) |
| [P2-22](./component-code-style-plan.md#p2-22-减少菜单激活判断和步骤状态重复计算) | 已精简 | 菜单区分空字符串、0 和未展开。步骤条按原始顺序判断激活，反向展示时等于项数的显式值仍可命中。 | [AUTO-37](./component-test-checklist.md#L547)、[AUTO-48](./component-test-checklist.md#L558) | [`bb48a21`](https://github.com/ZengKeven/YmUi/commit/bb48a2104d8d5a4a20ca4553793fb6afdef91814) |
| [P2-23](./component-code-style-plan.md#p2-23-复用分页按钮状态与标签定位结果) | 已精简 | 分页复用前后翻页状态。页签共享滚动与聚焦目标，普通按键不切换。独立挂载页签面板仍提示缺少父级。 | [AUTO-52](./component-test-checklist.md#L562)、[pagination](../tests/pagination.spec.ts)、[tabs](../tests/tabs.spec.ts) | [`7fad815`](https://github.com/ZengKeven/YmUi/commit/7fad81526ef49945b527dde494aca3fa3c1d558d) |
| [P2-24](./component-code-style-plan.md#p2-24-精简轮播下标判断并核对定时器) | 已精简 | 轮播读取已解析的默认属性。受控父级拒绝后每隔完整周期重试，卸载后停止。实测索引表收益不稳定，保留 indexOf。 | [AUTO-49](./component-test-checklist.md#L559)–[AUTO-51](./component-test-checklist.md#L561) | [`c166e31`](https://github.com/ZengKeven/YmUi/commit/c166e31de3e5e34b7ecba006e0be723168e9da62) |

## P3

整理文件、类型和样式，并补齐严格返回检查。

| 任务 | 状态 | 修改与验证结果 | 验证入口 | 提交 |
| --- | --- | --- | --- | --- |
| [P3-01](./component-code-style-plan.md#p3-01-对齐配置组件入口和类型文件名) | 已精简 | 统一配置组件入口和文件名，列举 Form 公开导出。实际加载包、编译打包后的外部样例，导出名称、公开类型和配置组件名保持兼容。 | [theme](../tests/theme.spec.ts)、[button](../tests/button.spec.ts)、[loading](../tests/loading.spec.ts) | [`24dfbcc`](https://github.com/ZengKeven/YmUi/commit/24dfbccd0802e1a9315e89c343fe208b9c75e393) |
| [P3-02](./component-code-style-plan.md#p3-02-统一属性注释导入顺序和私有组件命名约定) | 已精简 | 整理 17 个 Vue 文件的导入，补充调色板、嵌套覆盖与半径说明。给 10 个私有部件补调试名称，减少在嵌套菜单、跨层弹窗和相似字段中定位的歧义。 | [theme](../tests/theme.spec.ts)、[playground](../tests/playground.spec.ts) | [`7c80d93`](https://github.com/ZengKeven/YmUi/commit/7c80d936ac03c08fa1396fbb53b5f2d949f97541) |
| [P3-03](./component-code-style-plan.md#p3-03-规范回调声明并保持公开事件名称) | 已精简 | 按钮正文使用 String。事件声明接收点击和轮播变更，保留独立 Props 和 monthChange。模板、TSX、直接传回调均通过，禁用或加载的链接不跳转、不冒泡。 | [AUTO-01](./component-test-checklist.md#L511) | [`dd5a90f`](https://github.com/ZengKeven/YmUi/commit/dd5a90fed045a93bd487d20e50b9a1aee6ea8b1e) |
| [P3-04](./component-code-style-plan.md#p3-04-统一表单插槽签名并验证扩展字段类型) | 已修复 | 字段名曾覆盖插槽名。通过作用域对象传 name 后字段级节点优先，空内容回退，显式关闭隐藏。三处复用同一签名，选择与上传扩展字段兼容。 | [AUTO-27](./component-test-checklist.md#L537)、[select](../tests/select.spec.ts)、[upload](../tests/upload.spec.ts) | [`ebf3576`](https://github.com/ZengKeven/YmUi/commit/ebf35762359e9988cec78e984384442cce432e7e) |
| [P3-05](./component-code-style-plan.md#p3-05-提取两组控件的共同样式) | 已精简 | 分别提取单选和复选、列表和树选择器的公共 CSS。保留控件形状、半选、焦点环、分组间距、树缩进与清空按钮差异。 | [checkbox](../tests/checkbox.spec.ts)、[radio](../tests/radio.spec.ts)、[select](../tests/select.spec.ts)、[tree-select](../tests/tree-select.spec.ts) | [`bffe136`](https://github.com/ZengKeven/YmUi/commit/bffe1368a1c5954cca2c2971a30536b7ceb25950)、[`dab7371`](https://github.com/ZengKeven/YmUi/commit/dab73711861ab1e8918d540eb018b90a6d4d7968) |
| [P3-06](./component-code-style-plan.md#p3-06-减少布局部件中重复的类型和空包装) | 已精简 | 侧栏复用 LayoutProps 中的共同字段，collapsed 仍必传。顶栏只有一处调用，无独立属性或透传逻辑，已内联。空顶栏、地标、高度、键盘、水印和滚动测试通过。 | [AUTO-35](./component-test-checklist.md#L545) | [`7049067`](https://github.com/ZengKeven/YmUi/commit/70490676ff6fc3791908e15eac3c243d5eaf7e21) |
| [P3-07](./component-code-style-plan.md#p3-07-显式处理四处可选返回检查) | 已修复 | 日期解析、选择器按键、预览设置和配送保存明确返回值。2025-02-29 被拒绝，范围起点回车移焦，预览复制及保存失败后重试通过。额外检查从 4 处 TS7030 降至 0。 | [date-picker](../tests/date-picker.spec.ts)、[time-picker](../tests/time-picker.spec.ts)、[playground](../tests/playground.spec.ts) | [`cfb9ec9`](https://github.com/ZengKeven/YmUi/commit/cfb9ec9a2c4cad9cbdd31aadc69e89a08cd5d244)、[`df2d387`](https://github.com/ZengKeven/YmUi/commit/df2d3870d0486aa9e328da7f8efdf178ef6d7b0b) |

## 兼容性和保留依据

- **公开接口**　对比修改前后的 JS 导出名、Chrome 实际加载结果和声明文件。52 个运行时导出、200 个声明导出保持一致，无根默认导出。148 个公开类型及 17 组具体泛型实例通过双向赋值检查。对实际打包文件解包后在独立目录编译调用样例，通过主题、按钮、加载、表单正例及内部属性、默认导出反例。
- **事件**　新增普通多词事件沿用短横线。保留 `monthChange`、所有现有 `update:*` 事件和既有事件拼写，同一动作不重复发别名。移除会与事件声明重复的运行时回调属性，保留 `ButtonProps.onClick`、`SwiperProps.onChange`。见 [模板](../tests/types/events.vue) 和 [TSX](../tests/types/event-props.tsx)。
- **插槽和扩展字段**　表单、字段和注入上下文复用 `FormStatusIconSlot`，公开返回值保持 `unknown`。直接用它作为 Vapor 渲染函数的返回值会产生 TS2769，仅在适配入口收窄为 `VaporRenderResult`。选择器已有泛型推导，直接把兼容字段从 `any` 改为 `unknown` 会影响旧用法。上传响应仍需自行缩窄。见 [正反类型样例](../tests/types/extensions.vue)。
- **重置**　[重置矩阵](../src/components/form/index.md#重置与默认值)和[用例](../tests/form-reset.spec.ts)保留控件间的区别。替换默认值后，日历恢复 2026-01-11，两个上传控件恢复“新文件.png”。原地追加 B 时，复选组恢复 A，列表和树选择器恢复 A、B，时间选择器恢复 09:00。受控模式以父组件回写为准，未强制所有组件改用同一快照。
- **内部组织**　原有 61 个 Vue 文件。配置组件和图片预览文件迁移，顶栏内联后剩余 60 个，48 个公开组件名称不变。P3-02 处理了 17 处导入顺序，未新增无用框架导入。通知组件在 P2 提取逻辑后也无需直接导入 Vue。
- **异常处理**　保留确实可能失败的分支，尤其是规则执行、文件解析与请求、业务回调及卸载清理。二维码只在适配层匹配第三方容量错误。升级编码器时应复核该错误信号。

## 样式和性能验证

| 范围 | 独立对照 | 结果 |
| --- | ---: | --- |
| 复选、单选 | 34 对 | 分别聚焦，核对选中、未选、半选、禁用、形状和焦点环。 |
| 列表、树选择器 | 51 对 | 关闭、列表展开、三级树展开。核对标签换行、内嵌输入、只读光标、缩进、清空按钮和边框。 |
| 间距与尺寸继承 | 17 对 | 按版本配套加载脚本与样式，核对预设间距、带分隔符换行、嵌套和局部覆盖。 |

每个状态都覆盖 360px、920px 宽度，明暗两种主题及四档尺寸，共 16 个组合，另加一次 360px 深色中号强制颜色检查。用相同内容和视口捕获修改前后截图，同时比较元素位置、尺寸、边框、轮廓、文字、颜色、透明度和光标等计算样式。**102 对 PNG 逐像素一致。** 这组对照只涵盖上表范围。

首次在已聚焦的弹层内替换整份样式表时，窄屏焦点环有 17 个边缘像素不同。改成两次独立加载后再做相同的操作，所有状态均一致，没有放宽像素阈值。间距的初测混用新脚本与旧样式，旧版缺少新增变量，改为按版本配套加载后再比较。

**轮播重排**　Chrome 中关闭自动播放、导航和动效，反转带稳定键的轮播项，等待插槽顺序同步后读取布局并校验首项及偏移。每个版本各跑 6 轮，轮流交换先后顺序，取每轮 15 组的中位数。6 项时每组反转 25 次，320 项时每组反转 2 次。表中为每次反转耗时，单位毫秒。

| 数量 | 数组 indexOf，六轮中位数 | 索引表 Map，六轮中位数 |
| ---: | --- | --- |
| 6 | 0.032、0.032、0.032、0.032、0.032、0.032 | 0.036、0.032、0.032、0.028、0.032、0.032 |
| 320 | 0.90、0.90、0.95、1.30、0.85、0.85 | 1.35、0.90、0.95、0.85、0.90、0.90 |

在这两种规模下索引表没有稳定优势，继续使用数组定位。计时受本机和浏览器调度影响，仅用于这次实现选择。

## 复测方法

环境为 Node.js 26.12.1、npm 11.20.0、Playwright 1.65.1 和本机 Chrome。以下命令在仓库根目录执行。

```sh
npm run typecheck
node_modules/.bin/vue-tsc --noEmit --noUnusedLocals --noUnusedParameters --allowUnreachableCode false --noFallthroughCasesInSwitch --noImplicitReturns
PLAYWRIGHT_CHANNEL=chrome npm run test:browser -- --reporter=dot --workers=4
```

构建时 Vite 对 `playground/.vitepress/config.ts` 的无扩展名导入给出未来原生配置加载器兼容提示。现有加载方式下构建和 Playground 均可用，本轮未切换加载器。刻意触发异常的测试会输出监听器报错、缺少父组件或非法属性警告，判断结果时应结合对应的断言。

新增自动化用例及其具体操作见[测试清单](./component-test-checklist.md#新增自动化回归)。截图对照、轮播基准和外部包编译是本轮独立验证，不包含在上述常规测试命令中。
