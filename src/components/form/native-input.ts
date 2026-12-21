import { nextTick, watch, type Ref, type WatchSource } from 'vue'
import { onFormFieldReset } from './field-reset'
import type { FormResetType } from './types'

type TextField = HTMLInputElement | HTMLTextAreaElement

/** Chrome 在候选输入中按 Enter 可能发出 isComposing 为 false 的换行请求。 */
export function preventCompositionLineBreak(event: InputEvent, composing: boolean) {
  if (composing && event.inputType === 'insertLineBreak') event.preventDefault()
}

/** 文本同步完成后聚焦，外部禁用、隐藏或转移焦点时不改变选区。 */
export function useAutofocus(field: Readonly<Ref<TextField | null>>, enabled: () => boolean) {
  watch([field, enabled], ([input, autofocus]) => {
    if (!autofocus || !input || input.disabled) return
    input.focus()
    if (input.matches(':focus')) input.select()
  }, { flush: 'post' })
}

/** reset 事件先于浏览器恢复默认值。读取原生文本时要等默认操作结束。 */
export function onNativeReset<T extends TextField>(
  field: () => T | null | undefined,
  binding: WatchSource,
  sync: (input: T) => void,
  timing: 'nextTick' | 'afterDefault' = 'nextTick',
) {
  watch([field, binding], ([input], _, onCleanup) => {
    const form = input?.form
    if (!input || !form) return
    let active = true
    const reset = (event: Event) => {
      const apply = () => {
        if (active && !event.defaultPrevented && field() === input && input.form === form) sync(input)
      }
      if (timing === 'afterDefault') setTimeout(apply, 0)
      else nextTick(apply)
    }
    form.addEventListener('reset', reset)
    onCleanup(() => {
      active = false
      form.removeEventListener('reset', reset)
    })
  }, { flush: 'post' })
}

export function onSelectionReset(
  control: Readonly<Ref<HTMLElement | null>>,
  binding: WatchSource,
  reset: (type: FormResetType) => void,
) {
  onFormFieldReset(reset)
  onNativeReset(() => control.value?.querySelector('input'), binding, () => reset('initial'))
}
