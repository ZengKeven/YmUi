<script setup lang="ts" vapor>
import { computed, ref, shallowRef, useId, useTemplateRef, watch, type CSSProperties } from 'vue'
import { YmButton, type ButtonProps } from '../button'
import { YmIcon } from '../icon'
import { cssLength } from '../length'
import { inheritPopupTheme, resolveAttachment } from '../popup/attachment'
import { pushContent, useDrawerLayer } from './layer'
import drawerProps from './props'
import { useDrawerResize } from './resize'
import type { DrawerCloseContext, DrawerSizeDragContext } from './types'

defineOptions({ name: 'YmDrawer', inheritAttrs: false })
const props = defineProps(drawerProps)
const emit = defineEmits<{
  'update:visible': [visible: boolean]
  'before-open': []
  'before-close': []
  confirm: [context: { e: MouseEvent }]
  cancel: [context: { e: MouseEvent }]
  'close-btn-click': [context: { e: MouseEvent }]
  'overlay-click': [context: { e: MouseEvent }]
  'esc-keydown': [context: { e: KeyboardEvent }]
  close: [context: DrawerCloseContext]
  'size-drag-end': [context: DrawerSizeDragContext]
}>()
type FooterActions = { confirm: (e: MouseEvent) => void; cancel: (e: MouseEvent) => void }
const slots = defineSlots<{
  default?: () => unknown
  body?: () => unknown
  header?: () => unknown
  closeBtn?: () => unknown
  footer?: (scope: FooterActions) => unknown
  confirmBtn?: (scope: Pick<FooterActions, 'confirm'>) => unknown
  cancelBtn?: (scope: Pick<FooterActions, 'cancel'>) => unknown
}>()

const titleId = useId()
const hasTitle = computed(() => props.header !== false && Boolean(slots.header || (typeof props.header === 'string' && props.header)))
const iconOnly = computed(() => props.closeBtn === true && !slots.closeBtn)
const source = useTemplateRef<HTMLElement>('source')
const root = useTemplateRef<HTMLDialogElement>('root')
const panel = useTemplateRef<HTMLElement>('panel')
const localVisible = ref(props.defaultVisible)
const visible = computed(() => props.visible ?? localVisible.value)
const modal = computed(() => props.showOverlay && !props.showInAttachedElement)
const opened = ref(false)
const leaving = ref(false)
const render = computed(() => visible.value || leaving.value || (!props.destroyOnClose && (opened.value || !props.lazy)))

watch(visible, (open, previous) => {
  leaving.value = !open && !!previous
  if (open) {
    opened.value = true
    emit('before-open')
  } else if (previous) emit('before-close')
}, { immediate: true })

const attachment = computed(() => {
  // 缓存正文时也在每次打开时重新查找挂载点，容器可能在关闭期间被替换。
  if (!props.attach || !source.value || (!visible.value && !render.value)) return null
  const target = resolveAttachment(props.attach, source.value)
  return target?.isConnected ? target : null
})
const inherited = shallowRef<CSSProperties>()
watch([attachment, source], ([target, origin], _, onCleanup) => {
  inherited.value = undefined
  if (target && origin) onCleanup(inheritPopupTheme(origin, style => { inherited.value = style }))
}, { flush: 'post' })

function close(context: DrawerCloseContext) {
  if (props.visible === undefined) localVisible.value = false
  emit('close', context)
  emit('update:visible', false)
}
function confirm(e: MouseEvent) {
  if (visible.value) emit('confirm', { e })
}
function cancel(e: MouseEvent) {
  if (!visible.value) return
  emit('cancel', { e })
  close({ trigger: 'cancel', e })
}
function closeButton(e: MouseEvent) {
  if (!visible.value) return
  emit('close-btn-click', { e })
  close({ trigger: 'close-btn', e })
}
function overlay(e: MouseEvent) {
  if (!visible.value) return
  emit('overlay-click', { e })
  if (props.closeOnOverlayClick) close({ trigger: 'overlay', e })
}
function escape(e: KeyboardEvent) {
  if (!props.closeOnEscKeydown) return
  emit('esc-keydown', { e })
  close({ trigger: 'esc', e })
}

useDrawerLayer(root, visible, modal, attachment, () => props.placement, escape, () => { leaving.value = false })
watch([panel, visible, attachment, () => props.mode, () => props.placement, () => props.showInAttachedElement],
  ([element, open, , mode, placement, local], _, onCleanup) => {
    if (open && element && mode === 'push') onCleanup(pushContent(element, placement, local))
  }, { flush: 'post' })

const { draggedSize, dragging, horizontal, range, start, move, end, cancel: cancelDrag, keydown } = useDrawerResize(
  props, visible, panel, context => emit('size-drag-end', context),
)
const dimension = computed(() => {
  const size = draggedSize.value ?? props.size
  if (size === 'small') return '300px'
  if (size === 'medium') return '500px'
  if (size === 'large') return '760px'
  return cssLength(size, 0)
})

const buttons = computed(() => {
  const actions = props.placement === 'right' ? ['confirm', 'cancel'] as const : ['cancel', 'confirm'] as const
  return actions.flatMap(action => {
    const primary = action === 'confirm'
    const option = primary ? props.confirmBtn : props.cancelBtn
    if (option === false || option === null) return []
    const settings: ButtonProps = {
      content: typeof option === 'string' ? option : primary ? '确认' : '取消',
      variant: primary ? 'base' : 'outline',
      disabled: false,
      ...(typeof option === 'object' && option),
    }
    return [{ action, settings }]
  })
})
</script>

<template>
  <span ref="source" class="ym-drawer__source" hidden></span>
  <Teleport v-if="render" :to="attachment ?? 'body'" :disabled="!attachment">
    <div class="ym-drawer__theme" :style="inherited">
      <dialog ref="root" class="ym-drawer ym-theme" :class="props.drawerClassName"
        :aria-labelledby="hasTitle && !$attrs['aria-label'] ? titleId : undefined"
        :aria-label="hasTitle || $attrs['aria-labelledby'] ? undefined : '抽屉'" v-bind="$attrs"
        :data-size="props.controlSize" :data-placement="props.placement" :data-local="props.showInAttachedElement || undefined"
        :data-lock="props.preventScrollThrough && !props.showInAttachedElement || undefined"
        :style="{ zIndex: props.zIndex, '--ym-drawer-size': dimension }" @cancel.prevent>
        <div v-if="props.showOverlay" class="ym-drawer__mask" @click="overlay"></div>
        <div ref="panel" class="ym-drawer__panel" :data-dragging="dragging || undefined">
          <header v-if="hasTitle || props.closeBtn || $slots.closeBtn" class="ym-drawer__header">
            <div v-if="hasTitle" :id="titleId" class="ym-drawer__title">
              <slot name="header">{{ typeof props.header === 'string' ? props.header : '' }}</slot>
            </div>
            <YmButton v-if="props.closeBtn || $slots.closeBtn" class="ym-drawer__close" variant="text"
              :shape="iconOnly ? 'square' : 'rectangle'" :disabled="false" :aria-label="iconOnly ? '关闭抽屉' : undefined"
              @click="closeButton">
              <slot name="closeBtn">
                <template v-if="typeof props.closeBtn === 'string'">{{ props.closeBtn }}</template>
                <YmIcon v-else name="close" />
              </slot>
            </YmButton>
          </header>
          <div class="ym-drawer__body"><slot><slot name="body">{{ props.body ?? props.default }}</slot></slot></div>
          <footer v-if="props.footer && ($slots.footer || buttons.length)" class="ym-drawer__footer">
            <slot name="footer" :confirm="confirm" :cancel="cancel">
              <template v-for="{ action, settings } in buttons" :key="action">
                <slot v-if="action === 'confirm'" name="confirmBtn" :confirm="confirm">
                  <YmButton v-bind="settings" @click="confirm" />
                </slot>
                <slot v-else name="cancelBtn" :cancel="cancel">
                  <YmButton v-bind="settings" @click="cancel" />
                </slot>
              </template>
            </slot>
          </footer>
          <div v-if="props.sizeDraggable" class="ym-drawer__resize" role="separator" tabindex="0"
            :aria-label="horizontal ? '调整抽屉宽度' : '调整抽屉高度'" :aria-orientation="horizontal ? 'vertical' : 'horizontal'"
            :aria-valuenow="range?.size" :aria-valuemin="range?.min" :aria-valuemax="range?.max"
            :aria-valuetext="range && range.size + ' 像素'"
            @pointerdown="start" @pointermove="move" @pointerup="end" @pointercancel="cancelDrag"
            @lostpointercapture="cancelDrag" @keydown="keydown"></div>
        </div>
      </dialog>
    </div>
  </Teleport>
</template>
