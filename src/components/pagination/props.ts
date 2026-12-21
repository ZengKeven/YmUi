import type { ComponentObjectPropsOptions, PropType } from 'vue'
import { controlSizeProp } from '../config-provider/size'
import type { PaginationProps } from './types'

export const defaultPageSize = 10

export default {
  /** 记录总条数。 */
  total: { type: Number, default: 0 },
  /** 从 1 开始的当前页码。 */
  current: { type: Number, default: 1 },
  /** 每页条数。 */
  pageSize: { type: Number, default: defaultPageSize },
  /** 每页条数下拉框的候选值。 */
  pageSizeOptions: {
    type: Array as PropType<readonly number[]>,
    default: () => [5, defaultPageSize, 20, 50],
  },
  /** 是否禁用分页控件。 */
  disabled: Boolean,
  /** 控件尺寸，默认继承全局配置。 */
  size: controlSizeProp,
} satisfies ComponentObjectPropsOptions<PaginationProps>
