<!-- @fallthroughAttributes true -->
<script setup lang="ts" vapor>
import { YmButton } from '../button'
import { useFeedback } from '../feedback/use-feedback'
import { YmIcon } from '../icon'
import notificationProps from './props'
import type { NotificationCloseContext } from './types'

defineOptions({ name: 'YmNotification' })
const props = defineProps(notificationProps)
const emit = defineEmits<{
  close: [context: NotificationCloseContext]
  'close-btn-click': [context: { e: MouseEvent }]
  'duration-end': []
}>()
const slots = defineSlots<{
  title?: () => unknown
  default?: () => unknown
  content?: () => unknown
  footer?: () => unknown
  icon?: () => unknown
  closeBtn?: () => unknown
}>()

const { visible, hovered, focused, iconOnly, close, focusOut } = useFeedback(props, slots, emit)
</script>

<template>
  <div v-if="visible" class="ym-notification ym-theme" :data-size="props.size" :data-notification-theme="props.theme"
    :role="props.theme === 'error' || props.theme === 'warning' ? 'alert' : 'status'" aria-atomic="true"
    @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="focusOut">
    <span v-if="props.icon" class="ym-notification__icon" aria-hidden="true">
      <slot name="icon"><YmIcon :name="props.theme" /></slot>
    </span>
    <div class="ym-notification__body">
      <div v-if="$slots.title || props.title" class="ym-notification__title"><slot name="title">{{ props.title }}</slot></div>
      <div v-if="$slots.default || $slots.content || props.content" class="ym-notification__content">
        <slot><slot name="content">{{ props.content }}</slot></slot>
      </div>
      <div v-if="$slots.footer || props.footer" class="ym-notification__footer"><slot name="footer">{{ props.footer }}</slot></div>
    </div>
    <YmButton v-if="props.closeBtn || $slots.closeBtn" class="ym-notification__close" variant="text"
      :shape="iconOnly ? 'square' : 'rectangle'" :disabled="false"
      :aria-label="iconOnly ? '关闭通知' : undefined"
      @click="close($event)">
      <slot name="closeBtn">
        <template v-if="typeof props.closeBtn === 'string'">{{ props.closeBtn }}</template>
        <YmIcon v-else name="close" />
      </slot>
    </YmButton>
  </div>
</template>
