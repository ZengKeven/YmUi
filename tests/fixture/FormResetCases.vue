<script setup lang="ts" vapor>
import { reactive, ref, useTemplateRef } from 'vue'
import {
  YmCalendar, YmCheckbox, YmCheckboxGroup, YmDatePicker, YmForm, YmFormItem, YmImageUpload,
  YmRadio, YmRadioGroup, YmSelect, YmTimePicker, YmTreeSelect, YmUpload, type FormInstance,
} from 'ym-ui-vapor'

const form = useTemplateRef<FormInstance>('form')
const fields = reactive({ accepted: 'A' })
const options = ['A', 'B', 'C'].map(value => ({ label: value, value }))
const date = ref('2026-01-10')
const time = ref('09:00')
const files = ref([{ name: '原文件.png' }])
const choices = ref(['A'])
const updates = ref<string[]>([])
const cancel = ref(true)

function replaceDefaults() {
  date.value = '2026-01-11'
  time.value = '10:00'
  files.value = [{ name: '新文件.png' }]
  choices.value = ['C']
}
</script>

<template>
  <button @click="choices.push('B')">追加选项</button>
  <button @click="replaceDefaults">替换默认值</button>
  <button @click="form?.reset({ type: 'initial' })">恢复初始值</button>
  <button @click="form?.reset({ type: 'empty' })">清空已注册项</button>
  <YmForm ref="form" id="fields" :data="fields" :column="1">
    <YmFormItem name="calendar"><YmCalendar :default-value="date" /></YmFormItem>
    <YmFormItem name="date"><YmDatePicker name="date" :default-value="date" /></YmFormItem>
    <YmFormItem name="time"><YmTimePicker name="time" format="HH:mm" :default-value="time" /></YmFormItem>
    <YmFormItem name="upload"><YmUpload :default-value="files" /></YmFormItem>
    <YmFormItem name="images"><YmImageUpload :default-value="files" /></YmFormItem>
    <YmFormItem name="checks"><YmCheckboxGroup name="checks" :default-value="choices" :options="options" /></YmFormItem>
    <YmFormItem name="list"><YmSelect name="list" multiple :default-value="choices" :options="options" /></YmFormItem>
    <YmFormItem name="tree"><YmTreeSelect name="tree" multiple :default-value="choices" :options="options" /></YmFormItem>
    <YmFormItem name="accepted"><YmRadioGroup v-model="fields.accepted" name="accepted" :options="options" /></YmFormItem>
    <YmFormItem name="rejected"><YmRadioGroup model-value="A" name="rejected" :options="options" /></YmFormItem>
    <YmFormItem name="unconfirmed">
      <YmRadioGroup :model-value="undefined" name="unconfirmed" :options="options"
        @update:model-value="updates.push('requested-' + $event)" />
    </YmFormItem>
    <YmFormItem name="local">
      <YmRadioGroup name="local" :options="options" @update:model-value="updates.push('update-' + $event)"
        @change="(value, context) => updates.push(context.name + '-' + value)" />
    </YmFormItem>
    <YmFormItem name="standalone">
      <YmRadio label="省略" /><YmRadio label="未定义" :default-checked="undefined" /><YmRadio label="关闭" :default-checked="false" />
      <YmCheckbox label="省略" /><YmCheckbox label="未定义" :default-checked="undefined" /><YmCheckbox label="关闭" :default-checked="false" />
    </YmFormItem>
    <output id="updates">{{ updates.join(',') }}</output>
  </YmForm>
  <form id="native" @reset="cancel && $event.preventDefault()">
    <YmRadio name="rejected" label="同名外部单选" default-checked />
    <YmSelect name="nativeList" default-value="A" :options="options" aria-label="原生列表" />
    <YmTreeSelect name="nativeTree" default-value="A" :options="options" aria-label="原生树" />
    <YmDatePicker name="nativeDate" default-value="2026-01-10" allow-input aria-label="原生日期" />
    <YmTimePicker name="nativeTime" format="HH:mm" default-value="09:00" allow-input aria-label="原生时间" />
    <button type="reset">原生重置</button>
  </form>
  <label><input v-model="cancel" type="checkbox">拦截原生重置</label>
</template>
