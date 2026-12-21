import { computed, shallowRef, type Ref } from 'vue'
import { onFormFieldReset } from '../form/field-reset'
import { onNativeReset } from '../form/native-input'
import type { FormResetType } from '../form/types'
import type { SelectProps, SelectValue } from './types'

export function useSelection(
  props: Readonly<Pick<SelectProps, 'modelValue' | 'defaultValue' | 'multiple' | 'form'>>,
  control: Readonly<Ref<HTMLElement | null>>,
  close: () => void,
) {
  const initial = props.defaultValue ?? null
  const local = shallowRef<SelectValue>(initial)
  const selection = computed(() => {
    const value = props.modelValue === undefined ? local.value : props.modelValue
    if (Array.isArray(value)) return props.multiple ? value : value.slice(0, 1)
    return value == null ? [] : [value]
  })
  const selected = computed(() => new Set(selection.value))

  function reset(type: FormResetType) {
    local.value = type === 'initial' ? initial : null
    close()
  }
  onFormFieldReset(reset)
  onNativeReset(() => control.value?.querySelector('input'), () => props.form, () => reset('initial'))

  function setLocal(value: SelectValue) {
    if (props.modelValue === undefined) local.value = value
  }
  return { selection, selected, setLocal }
}
