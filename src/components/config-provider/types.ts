import type { HTMLAttributes } from 'vue'
import type { ControlSize } from './size'

export type { ControlSize } from './size'

export type ThemeMode = 'light' | 'dark' | 'auto'

export interface ThemeColors {
  primary?: string
  success?: string
  warning?: string
  danger?: string
  surface?: string
  text?: string
  border?: string
  onAccent?: string
}

export interface ConfigProviderProps extends /* @vue-ignore */ HTMLAttributes {
  mode?: ThemeMode
  theme?: { light?: ThemeColors; dark?: ThemeColors }
  size?: ControlSize
  radius?: number | string
}
