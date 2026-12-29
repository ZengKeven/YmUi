import type { App } from 'vue'
import { version as packageVersion } from '../package.json'
import * as components from './exports'
import { installTheme, type YmUIOptions } from './components/config-provider/app-theme'

// 命名导出和插件共用同一份组件清单。
export * from './exports'
export type { YmUIOptions }
export const version = packageVersion

type ComponentName = Extract<keyof typeof components, `Ym${string}` | 'ConfigProvider'>
type YmComponents = Pick<typeof components, ComponentName>

declare module 'vue' {
  interface GlobalComponents extends YmComponents {}
}

function isComponentName(name: string): name is ComponentName {
  return name.startsWith('Ym') || name === 'ConfigProvider'
}

const YmUI = {
  install(app: App, options?: YmUIOptions) {
    for (const name of Object.keys(components)) {
      if (isComponentName(name)) app.component(name, components[name])
    }
    if (options) installTheme(app, options)
  },
}

export default YmUI
