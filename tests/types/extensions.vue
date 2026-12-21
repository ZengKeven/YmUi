<script setup lang="ts" vapor>
import { YmForm, YmFormItem, YmSelect, type SelectOption, type SelectProps, type UploadResponse } from '../../src'

const warehouses = [{ value: 1, label: '杭州仓', code: 'HZ', remaining: 12 }]
const selection: SelectProps<typeof warehouses[number]> = { options: warehouses }
const legacy: SelectOption = warehouses[0]
const code: string = legacy.code
const response: UploadResponse = { url: '/receipts/1', receiptId: 1 }
if (typeof response.receiptId === 'number') response.receiptId.toFixed()
// @ts-expect-error 业务字段需要先缩窄类型。
const receiptId: number = response.receiptId
// @ts-expect-error 已知选项的库存数量是数值。
const remaining: string | undefined = selection.options?.[0].remaining
</script>

<template>
  <YmForm>
    <template #statusIcon="{ name, status }">{{ name }} {{ status }}</template>
    <YmFormItem name="warehouse">
      <template #statusIcon="{ status }"><span>{{ status }}</span></template>
      <YmSelect :options="warehouses">
        <template #option="{ option }">{{ option.code.toUpperCase() }} {{ option.remaining.toFixed() }}</template>
      </YmSelect>
    </YmFormItem>
    <YmFormItem><template #statusIcon /></YmFormItem>
  </YmForm>
</template>
