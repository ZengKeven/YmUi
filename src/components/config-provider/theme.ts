import type { ConfigProviderProps } from './types'

export function themeVariables({ theme, radius }: Pick<ConfigProviderProps, 'theme' | 'radius'>) {
  const style: Record<string, string> = {}
  for (const mode of ['light', 'dark'] as const) {
    for (const [name, color] of Object.entries(theme?.[mode] ?? {})) {
      if (color == null) continue
      const token = name === 'onAccent' ? 'on-accent' : name
      style[`--ym-${mode}-${token}`] = color
      // 明确配置的前景色优先于实心标记的自动对比色。
      if (name === 'onAccent') style[`--ym-${mode}-on-solid`] = color
    }
  }
  if (radius != null) style['--ym-radius'] = typeof radius === 'number' ? `${radius}px` : radius
  return style
}
