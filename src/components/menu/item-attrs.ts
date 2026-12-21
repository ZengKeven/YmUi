const active = { theme: 'primary', variant: 'base', 'aria-current': 'page' } as const
const inactive = { theme: 'default', variant: 'text', 'aria-current': undefined } as const

export function itemAttrs(current: boolean) {
  return current ? active : inactive
}
