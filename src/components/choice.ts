import { computed, type PropType, type Ref } from 'vue'

type ChoiceValue = string | number | boolean

// String 排在 Boolean 前，显式空字符串不能被转换为 true。
export const choiceValueProp = { type: [String, Number, Boolean] as PropType<ChoiceValue>, default: undefined }

export function choiceOption<T extends { value: ChoiceValue }>(option: T | ChoiceValue) {
  return typeof option === 'object' ? option : { value: option }
}

export function useGroupOption<G extends { disabled: boolean }>(
  group: G | undefined, props: { value?: ChoiceValue }, nativeDisabled: Readonly<Ref<boolean>>,
) {
  const option = computed(() => {
    const value = props.value
    return group && value !== undefined ? { group, value } : undefined
  })
  const disabled = computed(() => nativeDisabled.value || !!group && (group.disabled || !option.value))
  return { option, disabled }
}
