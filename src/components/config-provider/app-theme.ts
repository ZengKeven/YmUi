import { watchEffect, type App } from 'vue'
import { themeVariables } from './theme'
import type { ConfigProviderProps } from './types'

/** 当前应用的默认设置，传入 reactive 对象可在挂载后修改。 */
export type YmUIOptions = Pick<ConfigProviderProps, 'mode' | 'size' | 'theme' | 'radius'>

function bindTheme(root: HTMLElement, options: YmUIOptions) {
  return watchEffect(onCleanup => {
    const { mode, size, theme, radius } = options
    if (!mode && !size && !theme && radius == null) return

    // 只还原本次写入的属性和变量，保留宿主的其他 class 和内联样式。
    const restore: (() => void)[] = []
    onCleanup(() => restore.forEach(reset => reset()))
    function attribute(name: string, value: string) {
      const previous = root.getAttribute(name)
      root.setAttribute(name, value)
      restore.push(() => {
        if (previous == null) root.removeAttribute(name)
        else root.setAttribute(name, previous)
      })
    }

    if (!root.classList.contains('ym-theme')) {
      root.classList.add('ym-theme')
      restore.push(() => root.classList.remove('ym-theme'))
    }
    attribute('data-ym-provider', '')
    if (mode) attribute('data-theme', mode)
    if (size) attribute('data-size', size)
    if (theme) attribute('data-ym-palette', '')
    for (const [key, value] of Object.entries(themeVariables({ theme, radius }))) {
      const previous = root.style.getPropertyValue(key)
      const priority = root.style.getPropertyPriority(key)
      root.style.setProperty(key, value)
      restore.push(() => root.style.setProperty(key, previous, priority))
    }
  })
}

export function installTheme(app: App<HTMLElement | ShadowRoot>, options: YmUIOptions) {
  // 在根组件 setup 和首个弹层读取样式之前配置挂载点，不增加 DOM 层级。
  const mount = app.mount
  let stop: (() => void) | undefined
  app.mount = (target, ...args) => {
    const container = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
    if (!container || stop) return mount.call(app, target, ...args)
    const root = 'style' in container ? container : container.host
    if (!root || !('style' in root)) return mount.call(app, container, ...args)
    stop = bindTheme(root as HTMLElement, options)
    try {
      return mount.call(app, container, ...args)
    } catch (error) {
      stop()
      stop = undefined
      throw error
    }
  }
  app.onUnmount(() => stop?.())
}
