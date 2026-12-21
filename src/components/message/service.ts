import { shallowRef, type CSSProperties, type ShallowRef } from 'vue'
import { createStacks, currentProvider } from '../feedback/stacks'
import { inheritPopupTheme } from '../popup/attachment'
import { restoreStackFocus } from '../popup/stack-focus'
import MessageStack from './message-stack.vue'
import type { MessageCloseContext, MessageHandle, MessageOptions, MessageProps, MessageTheme } from './types'

export interface MessageEntry {
  id: number
  props: MessageProps & Pick<MessageOptions, 'onCloseBtnClick' | 'onDurationEnd'>
  style: ShallowRef<CSSProperties | undefined>
  dismiss: (context: MessageCloseContext) => void
}

const { getStack, release, snapshot } = createStacks<MessageEntry>('ym-message__stack', MessageStack)
let nextId = 0

function open(options: MessageOptions): MessageHandle {
  const doc = options.source?.ownerDocument ?? (typeof document === 'undefined' ? undefined : document)
  if (!doc?.body) return { close() {} }
  const { source = currentProvider(doc), placement = 'top', onClose, ...props } = options
  const origin = options.source ?? (doc.activeElement instanceof HTMLElement ? doc.activeElement : undefined)
  const stack = getStack(doc, placement)
  const style = shallowRef<CSSProperties>()
  const stopTheme = source && inheritPopupTheme(source, next => { style.value = next })
  const entry: MessageEntry = { id: ++nextId, props, style, dismiss }
  stack.entries.push(entry)

  function dismiss(context: MessageCloseContext) {
    const index = stack.entries.indexOf(entry)
    if (index < 0) return
    stack.entries.splice(index, 1)
    if (context.trigger === 'close-click') restoreStackFocus(stack.host, index, '.ym-message__close', origin)
    stopTheme?.()
    release(stack)
    onClose?.(context)
  }
  return { close: () => dismiss({ trigger: 'api' }) }
}

function shortcut(theme: MessageTheme) {
  return (message: string | Omit<MessageOptions, 'theme'>, duration?: number) => {
    const options = typeof message === 'string' ? { content: message } : message
    return open({ ...options, theme, duration: duration ?? options.duration })
  }
}

export const Message = {
  open,
  info: shortcut('info'),
  success: shortcut('success'),
  warning: shortcut('warning'),
  error: shortcut('error'),
  question: shortcut('question'),
  loading: shortcut('loading'),
  closeAll() {
    // 回调中可能发出新提示，本次只关闭调用时已经存在的消息。
    const current = snapshot()
    const errors: unknown[] = []
    for (const entry of current) {
      try {
        entry.dismiss({ trigger: 'api' })
      } catch (error) {
        errors.push(error)
      }
    }
    if (errors.length === 1) throw errors[0]
    if (errors.length > 1) throw new AggregateError(errors, '提示的关闭回调执行失败')
  },
}
