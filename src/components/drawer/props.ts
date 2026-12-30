import type { ComponentObjectPropsOptions, PropType } from 'vue'
import { controlSizeProp } from '../config-provider/size'
import type { DrawerProps } from './types'

export default {
  /** 受控显示状态。 */
  visible: { type: Boolean, default: undefined },
  /** 非受控时的初始显示状态。 */
  defaultVisible: Boolean,
  /** 滑入方向，默认从右侧打开。 */
  placement: {
    type: String as PropType<DrawerProps['placement']>, default: 'right',
    validator: (value: string) => ['left', 'right', 'top', 'bottom'].includes(value),
  },
  /** 覆盖内容或推开同级内容。 */
  mode: {
    type: String as PropType<DrawerProps['mode']>, default: 'overlay',
    validator: (value: string) => ['overlay', 'push'].includes(value),
  },
  /** 面板宽度或高度，默认 300 像素。 */
  size: { type: [Number, String], default: 'small' },
  /** 字号、间距和按钮尺寸，省略时继承。 */
  controlSize: controlSizeProp,
  /** 允许拖动边缘调整尺寸，可指定上下限。 */
  sizeDraggable: [Boolean, Object] as PropType<DrawerProps['sizeDraggable']>,
  /** 标题文字，传 false 隐藏标题。 */
  header: { type: [Boolean, String], default: true },
  /** 抽屉正文。 */
  body: String,
  /** 正文的后备文字。 */
  default: String,
  /** 是否显示底部操作栏。 */
  footer: { type: Boolean as PropType<DrawerProps['footer']>, default: true },
  /** 确认按钮的文字、属性或显示状态。 */
  confirmBtn: { type: [Boolean, String, Object] as PropType<DrawerProps['confirmBtn']>, default: true },
  /** 取消按钮的文字、属性或显示状态。 */
  cancelBtn: { type: [Boolean, String, Object] as PropType<DrawerProps['cancelBtn']>, default: true },
  /** 是否显示关闭按钮，也可指定按钮文字。 */
  closeBtn: [Boolean, String],
  /** 是否显示遮罩。 */
  showOverlay: { type: Boolean, default: true },
  /** 点击遮罩时是否请求关闭。 */
  closeOnOverlayClick: { type: Boolean, default: true },
  /** 按 Esc 时是否请求关闭。 */
  closeOnEscKeydown: { type: Boolean, default: true },
  /** 视口抽屉打开时是否锁定页面滚动。 */
  preventScrollThrough: { type: Boolean, default: true },
  /** 是否等到首次打开才挂载。 */
  lazy: Boolean,
  /** 关闭动画结束后是否销毁内容。 */
  destroyOnClose: Boolean,
  /** 挂载元素、选择器或解析函数。 */
  attach: [String, Object, Function] as PropType<DrawerProps['attach']>,
  /** 是否限制在定位容器内。 */
  showInAttachedElement: Boolean,
  /** 追加到抽屉根元素的类名。 */
  drawerClassName: String,
  /** 抽屉的 CSS 层级。 */
  zIndex: { type: Number, default: 1500 },
} satisfies ComponentObjectPropsOptions<DrawerProps>
