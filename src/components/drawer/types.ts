import type { ButtonProps } from '../button'
import type { ControlSize } from '../config-provider'
import type { PopupProps } from '../popup'

export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom'
export type DrawerMode = 'overlay' | 'push'
export type DrawerFooterButton = boolean | string | ButtonProps | null
export type DrawerEventSource = 'cancel' | 'close-btn' | 'esc' | 'overlay'

export interface DrawerCloseContext {
  /** 请求关闭的来源。 */
  trigger: DrawerEventSource
  /** 本次关闭操作的原始事件。 */
  e: MouseEvent | KeyboardEvent
}

export interface DrawerSizeDragLimit {
  /** 拖拽时允许的最小尺寸，单位为像素。 */
  min?: number
  /** 拖拽时允许的最大尺寸，单位为像素。 */
  max?: number
}

export interface DrawerSizeDragContext {
  /** 完成尺寸调整的指针或键盘事件。 */
  e: PointerEvent | KeyboardEvent
  /** 调整后的宽度或高度，单位为像素。 */
  size: number
}

export interface DrawerProps {
  /** 受控显示状态，支持 v-model:visible。 */
  visible?: boolean
  /** 非受控时是否初始打开。 */
  defaultVisible?: boolean
  /** 抽屉从哪一侧滑入。 */
  placement?: DrawerPlacement
  /** 覆盖或推开挂载容器内的内容。 */
  mode?: DrawerMode
  /** 左右抽屉的宽度或上下抽屉的高度，支持预设尺寸、像素数值和 CSS 长度。 */
  size?: number | string
  /** 字号、内边距和按钮尺寸，默认继承全局配置。 */
  controlSize?: ControlSize
  /** 允许拖动边缘调整尺寸，可指定最小值和最大值。 */
  sizeDraggable?: boolean | DrawerSizeDragLimit
  /** 标题文字，传 false 隐藏标题。 */
  header?: boolean | string
  /** 抽屉正文。 */
  body?: string
  /** 未提供正文或插槽时的后备文字。 */
  default?: string
  /** 是否显示底部操作栏。 */
  footer?: boolean | null
  /** 确认按钮的文字或属性，传 false 或 null 隐藏。 */
  confirmBtn?: DrawerFooterButton
  /** 取消按钮的文字或属性，传 false 或 null 隐藏。 */
  cancelBtn?: DrawerFooterButton
  /** 是否显示关闭按钮，也可指定按钮文字。 */
  closeBtn?: boolean | string
  /** 是否显示遮罩。 */
  showOverlay?: boolean
  /** 点击遮罩时是否请求关闭。 */
  closeOnOverlayClick?: boolean
  /** 按 Esc 时是否请求关闭。 */
  closeOnEscKeydown?: boolean
  /** 是否阻止页面滚动，局部抽屉不锁定页面。 */
  preventScrollThrough?: boolean
  /** 是否延迟到第一次打开时再挂载内容。 */
  lazy?: boolean
  /** 关闭动画结束后是否销毁内容。 */
  destroyOnClose?: boolean
  /** 挂载元素、选择器或解析函数，默认在原位置渲染。 */
  attach?: PopupProps['attach']
  /** 是否仅在定位容器内展示抽屉。 */
  showInAttachedElement?: boolean
  /** 添加到抽屉根元素的类名。 */
  drawerClassName?: string
  /** 抽屉根元素的 CSS 层级。 */
  zIndex?: number
}
