import { nextTick, ref, type Ref } from 'vue'
import { isComposingKey } from './keyboard'
import type { TimePickerFormat } from './time-picker/types'

export type Endpoint = 'start' | 'end'

type InputDraft = [start: string, end: string]

/** 日期或时间在规范化且精度相同后，字典序即为时间顺序。 */
export function orderedRange(start: string, end: string): InputDraft {
  return start <= end ? [start, end] : [end, start]
}

/** 标识只关联起点，描述和键盘次序由两个输入框共享。 */
export function rangeInputAttrs(attrs: Record<string, unknown>, side: number, defaultValue: string) {
  const { id, tabindex, 'aria-describedby': description } = attrs
  return {
    defaultValue,
    id: side === 0 && typeof id === 'string' ? id : undefined,
    tabindex: typeof tabindex === 'number' || typeof tabindex === 'string' ? tabindex : undefined,
    'aria-describedby': typeof description === 'string' ? description : undefined,
  }
}

export async function selectPickerText(event: FocusEvent) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  // Popup 先回焦再通知关闭。等关闭逻辑执行完，再等待 Vue 回填或恢复输入值。
  await Promise.resolve()
  await nextTick()
  if (input.matches(':focus') && !input.readOnly && !input.disabled && input.value) input.select()
}

/** 只在末尾继续输入数字时补分隔符，保留手动输入的分隔符和中间编辑的光标位置。 */
export function pickerInputText(event: Event, format: 'YYYY-MM-DD' | TimePickerFormat) {
  const input = event.target as HTMLInputElement
  const text = input.value
  if (input.selectionStart !== text.length || (event as InputEvent).isComposing) return text

  if (format === 'YYYY-MM-DD') {
    return text.replace(/^(\d{4})(\d{1,4})$/, '$1-$2').replace(/^(\d{4}-\d{2})(\d{1,2})$/, '$1-$2')
  }
  const time = text.replace(/^(\d{2})(\d{1,4})$/, '$1:$2')
  return format === 'HH:mm' ? time : time.replace(/^(\d{2}:\d{2})(\d{1,2})$/, '$1:$2')
}

/** 单选使用第一项。只有手动编辑才生成文本草稿，面板继续管理自己的选中值。 */
export function usePickerInput(
  field: Readonly<Ref<HTMLElement | null>>,
  dialog: Readonly<Ref<HTMLElement | null>>,
  range: Readonly<Ref<boolean>>,
  validInput: (value: string) => boolean,
  commit: (draft: InputDraft) => void,
) {
  const open = ref(false)
  const typed = ref<InputDraft>()

  function setVisible(visible: boolean) {
    if (!visible && typed.value) {
      commit(typed.value)
      typed.value = undefined
    }
    open.value = visible
  }

  function handleInputKey(event: KeyboardEvent, end: boolean) {
    if (isComposingKey(event)) return undefined
    if (event.key === 'Tab') {
      // 在起止框之间移动时保留草稿，离开最后一个输入框时跳过面板。
      if (typed.value && (!range.value || end !== event.shiftKey)) setVisible(false)
      return undefined
    }
    if (!['ArrowDown', 'Enter', ' '].includes(event.key)) return undefined
    event.preventDefault()
    if (event.key !== 'Enter' || !typed.value) return 'panel'
    if (event.repeat) return undefined
    if (range.value && !end && validInput(typed.value[0])) {
      // 先保留整段草稿，结束框的 focusin 会全选已有内容。
      field.value?.querySelectorAll<HTMLInputElement>('input[role="combobox"]')[1]?.focus()
    } else {
      setVisible(false)
    }
    return undefined
  }

  function escape(event: KeyboardEvent) {
    if (isComposingKey(event)) return
    // 月份和年份下拉框打开时，Esc 只关闭最内层浮层。
    if (event.target instanceof Element && event.target.matches('[aria-haspopup="listbox"][aria-expanded="true"]')) return
    typed.value = undefined
  }

  function dismissOnLeave(event: FocusEvent) {
    const next = event.relatedTarget
    if (next instanceof Node) {
      if (field.value?.contains(next) || dialog.value?.contains(next)) return
    } else if (!typed.value || field.value?.matches(':active') || dialog.value?.matches(':active')) {
      // 点击面板摘要等不可聚焦区域时，浏览器也会报告空的 relatedTarget。
      return
    }
    setVisible(false)
  }

  return { open, typed, setVisible, handleInputKey, escape, dismissOnLeave }
}
