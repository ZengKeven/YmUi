<!-- @fallthroughAttributes true -->
<script setup lang="ts" vapor>
import { computed } from 'vue'
import { YmButton } from '../button'
import { useFeedback } from '../feedback/use-feedback'
import { YmIcon } from '../icon'
import { YmLoading } from '../loading'
import messageProps from './props'
import type { MessageCloseContext } from './types'

defineOptions({ name: 'YmMessage' })
const props = defineProps(messageProps)
const emit = defineEmits<{
  close: [context: MessageCloseContext]
  'close-btn-click': [context: { e: MouseEvent }]
  'duration-end': []
}>()
const slots = defineSlots<{
  default?: () => unknown
  icon?: () => unknown
  closeBtn?: () => unknown
}>()

const { visible, hovered, focused, iconOnly, close, focusOut } = useFeedback(props, slots, emit)
const iconName = computed(() => props.theme === 'question' ? 'help' : props.theme)
</script>

<template>
  <div v-if="visible" class="ym-message ym-theme" :data-size="props.size" :data-message-theme="props.theme"
    :role="props.theme === 'error' || props.theme === 'warning' ? 'alert' : 'status'" aria-atomic="true"
    @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="focusOut">
    <span v-if="props.icon" class="ym-message__icon" aria-hidden="true">
      <slot name="icon">
        <YmLoading v-if="props.theme === 'loading'" inherit-color />
        <YmIcon v-else :name="iconName" />
      </slot>
    </span>
    <span class="ym-message__content"><slot>{{ props.content }}</slot></span>
    <YmButton v-if="props.closeBtn || $slots.closeBtn" class="ym-message__close" variant="text"
      :shape="iconOnly ? 'square' : 'rectangle'" :disabled="false"
      :aria-label="iconOnly ? '关闭提示' : undefined"
      @click="close($event)">
      <slot name="closeBtn">
        <template v-if="typeof props.closeBtn === 'string'">{{ props.closeBtn }}</template>
        <YmIcon v-else name="close" />
      </slot>
    </YmButton>
  </div>
</template>
