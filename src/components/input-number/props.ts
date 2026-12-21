import type { ComponentObjectPropsOptions, PropType } from 'vue'
import inputProps from '../input/props'
import { isDecimalPlaces } from '../integer'
import type { InputNumberProps } from './types'

const numericValue = { type: Number as PropType<number | null>, validator: Number.isFinite }

export default {
  /** 双向绑定的数值。 */
  modelValue: numericValue,
  /** 外部控制的数值。 */
  value: numericValue,
  /** 未受控时的初始数值。 */
  defaultValue: numericValue,
  /** 保留的小数位数，支持 0 到 20 位。 */
  decimalPlaces: { type: Number, validator: isDecimalPlaces },
  /** 数值下限。 */
  min: { type: Number, validator: Number.isFinite },
  /** 数值上限。 */
  max: { type: Number, validator: Number.isFinite },
  /** 数字对齐方式，默认靠右。 */
  align: { ...inputProps.align, default: 'right' },
  /** 启用时自动聚焦并全选当前数值。 */
  autofocus: inputProps.autofocus,
  /** 开启无边框模式。 */
  borderless: inputProps.borderless,
  /** 空值时的提示文字。 */
  placeholder: inputProps.placeholder,
  /** 表单字段名。 */
  name: inputProps.name,
  /** 关联表单的 ID。 */
  form: inputProps.form,
  /** 是否禁用。 */
  disabled: inputProps.disabled,
  /** 是否只读。 */
  readonly: inputProps.readonly,
  /** 输入框尺寸，省略时继承。 */
  size: inputProps.size,
  /** 输入框外层的 CSS 类。 */
  class: inputProps.class,
  /** 输入框外层的行内样式。 */
  style: inputProps.style,
} satisfies ComponentObjectPropsOptions<InputNumberProps>
