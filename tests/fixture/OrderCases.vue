<script setup lang="ts" vapor>
import { computed, reactive, ref, useTemplateRef } from 'vue'
import {
  ConfigProvider, YmButton, YmDialog, YmForm, YmFormItem, YmInput, YmPagination, YmSelect, YmTextarea, YmUpload,
  type FormInstance, type UploadFile,
} from 'ym-ui-vapor'

type Receipt = { contact: string; note: string; files: UploadFile[] }
type Order = Receipt & { number: string; warehouse: string }
const options = ['全部', '杭州仓', '上海仓', '成都仓'].map(label => ({ label, value: label }))
const orders = reactive<Order[]>(Array.from({ length: 36 }, (_, i) => ({
  number: 'PO-' + (260001 + i), warehouse: options[(i % 3) + 1].label,
  contact: '采购员' + (i + 1), note: '', files: [],
})))

const query = reactive({ text: '', warehouse: '全部' })
const applied = ref({ ...query })
const current = ref(1)
const size = ref(5)
const filtered = computed(() => orders.filter(order =>
  (applied.value.warehouse === '全部' || order.warehouse === applied.value.warehouse)
  && order.number.includes(applied.value.text)))
const rows = computed(() => filtered.value.slice((current.value - 1) * size.value, current.value * size.value))

const editor = useTemplateRef<FormInstance>('editor')
const open = ref(false)
const selected = ref<Order>()
const draft = reactive<Receipt>({ contact: '', note: '', files: [] })
const saved = ref('')
const error = ref('')
let failNext = true

function search(reset = false) {
  if (reset) Object.assign(query, { text: '', warehouse: '全部' })
  applied.value = { ...query }
  current.value = 1
  saved.value = ''
}

function edit(order: Order) {
  selected.value = order
  Object.assign(draft, { contact: order.contact, note: order.note, files: [...order.files] })
  error.value = ''
  open.value = true
}

async function save() {
  error.value = ''
  if (await editor.value?.validate() !== true || !selected.value) return false
  if (failNext) {
    failNext = false
    error.value = '保存失败，请重试。'
    return false
  }
  Object.assign(selected.value, { ...draft, files: [...draft.files] })
  saved.value = '已保存 ' + selected.value.number + ' · ' + draft.contact + ' · 附件 ' + draft.files.length + ' 份'
}
</script>

<template>
  <ConfigProvider>
    <main>
      <h1>采购订单</h1>
      <section>
        <YmInput v-model="query.text" aria-label="订单搜索" placeholder="输入订单号" />
        <YmSelect v-model="query.warehouse" :options="options" aria-label="仓库筛选" />
        <YmButton @click="search()">查询</YmButton>
        <YmButton variant="outline" @click="search(true)">重置</YmButton>
      </section>
      <p>共 {{ filtered.length }} 条 · 第 {{ current }} 页</p>
      <p v-if="saved" role="status">{{ saved }}</p>
      <article v-for="row in rows" :key="row.number">
        <strong>{{ row.number }}</strong>
        <span>{{ row.warehouse }}</span>
        <span>{{ row.contact }}</span>
        <span>附件 {{ row.files.length }}</span>
        <YmButton :aria-label="'编辑 ' + row.number" variant="text" @click="edit(row)">编辑收货</YmButton>
      </article>
      <p v-if="!rows.length">没有匹配项</p>
      <footer>
        <YmPagination v-model:current="current" v-model:page-size="size" :total="filtered.length" />
      </footer>
      <YmDialog v-model:visible="open" :header="'收货信息 · ' + selected?.number" :width="540"
        confirm-btn="保存" :on-confirm="save">
        <YmForm ref="editor" :column="1" :data="draft" label-align="top"
          :rules="{ contact: [{ required: true, message: '请填写收货人' }] }">
          <YmFormItem v-slot="{ controlProps }" label="收货人" name="contact">
            <YmInput v-bind="controlProps" v-model="draft.contact" />
          </YmFormItem>
          <YmFormItem v-slot="{ controlProps }" label="收货备注" name="note">
            <YmTextarea v-bind="controlProps" v-model="draft.note" :rows="2" />
          </YmFormItem>
          <YmUpload v-model="draft.files" multiple draggable :max="2" :request-method="async () => ({ status: 'success' })" />
        </YmForm>
        <p v-if="error" role="alert">{{ error }}</p>
      </YmDialog>
    </main>
  </ConfigProvider>
</template>

<style scoped>
main { max-width: 1020px; margin: auto; padding: 1rem 4vw; font: 14px/1.5 sans-serif; }
section, article, footer { display: flex; align-items: center; gap: .75rem; flex-wrap: wrap; }
article { border-top: 1px solid var(--ym-color-border); padding-block: .75rem; justify-content: space-between; }
footer { justify-content: flex-end; }
</style>
