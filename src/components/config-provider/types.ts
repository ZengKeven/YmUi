import type { HTMLAttributes } from 'vue'
import type { ControlSize } from './size'

export type { ControlSize } from './size'

/** 浅色、深色或跟随系统的主题模式。 */
export type ThemeMode = 'light' | 'dark' | 'auto'

/** 单个主题模式下可覆盖的颜色。 */
export interface ThemeColors {
  /** 主操作、选中项和焦点的强调色。 */
  primary?: string
  /** 成功状态色。 */
  success?: string
  /** 警告状态色。 */
  warning?: string
  /** 危险操作与错误状态色。 */
  danger?: string
  /** 面板和控件的背景色。 */
  surface?: string
  /** 主要文字颜色。 */
  text?: string
  /** 边框与分隔线的颜色。 */
  border?: string
  /** 强调色背景上的前景色，显式指定时优先于自动对比色。 */
  onAccent?: string
}

export interface ConfigProviderProps extends /* @vue-ignore */ HTMLAttributes {
  /** 当前主题。auto 跟随系统，省略时继承外层设置，最外层默认为浅色。 */
  mode?: ThemeMode
  /** 按明暗模式分别覆盖色值。内层未配置的颜色沿用外层设置。 */
  theme?: { light?: ThemeColors; dark?: ThemeColors }
  /** 控件的默认尺寸。组件自身配置优先，其次取最近一层指定的尺寸。 */
  size?: ControlSize
  /** 圆角半径。数值按像素处理，字符串使用 CSS 长度，省略时继承外层设置。 */
  radius?: number | string
}
