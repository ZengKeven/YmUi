import type { PropType } from 'vue'

const controlSizes = ['extra-small', 'small', 'medium', 'large'] as const
export type ControlSize = typeof controlSizes[number]

export function isControlSize(value: unknown): value is ControlSize {
  return controlSizes.some(size => size === value)
}

export const controlSizeProp = { type: String as PropType<ControlSize>, validator: isControlSize }
