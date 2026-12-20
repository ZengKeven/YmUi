<script setup lang="ts" vapor>
import { computed, onScopeDispose, ref, shallowRef } from 'vue'
import { uploadFiles, YmButton } from '../../src'

type Row = {
  file: File
  attempts: number
  state: '上传中' | '成功' | '失败' | '未确认'
  error?: string
}
const rows = ref<Row[]>([])
const failed = computed(() => rows.value.filter(row => row.state === '失败'))
const active = shallowRef<AbortController>()
const summary = ref('等待模拟上传')
onScopeDispose(() => active.value?.abort())

// 只有整批返回后才能按输入位置合并结果。重试时保留已经确认的行。
async function send(retry = false) {
  if (active.value) return
  if (!retry) {
    rows.value = ['采购单.csv', '验收单.csv', '入库单.csv'].map(name => ({
      file: new File([name], name, { type: 'text/csv' }), attempts: 0, state: '上传中',
    }))
  }
  const batch = retry ? failed.value : rows.value
  const controller = new AbortController()
  active.value = controller
  summary.value = (retry ? '正在重试 ' : '正在上传 ') + batch.length + ' 个文件'
  for (const row of batch) {
    row.attempts++
    row.state = '上传中'
    row.error = undefined
  }
  try {
    const results = await uploadFiles(batch.map(row => row.file), {
      signal: controller.signal,
      async requestMethod({ name }, { signal }) {
        if (!retry && name === '验收单.csv') return { status: 'fail', error: '服务拒绝接收' }
        if (!retry && name === '入库单.csv') throw new Error('网络中断')
        await waitForReceipt(signal)
        return { status: 'success' }
      },
    })
    results.forEach((result, index) => {
      batch[index].state = result.status === 'success' ? '成功' : '失败'
      batch[index].error = result.response?.error
    })
    const success = rows.value.filter(row => row.state === '成功').length
    summary.value = '成功 ' + success + '，失败 ' + failed.value.length
  } catch {
    for (const row of batch) row.state = '未确认'
    const message = controller.signal.aborted ? '已取消本批' : '未收到批次结果'
    summary.value = message + '，保留 ' + (rows.value.length - batch.length) + ' 个已成功文件，' + batch.length + ' 个结果待核实'
  } finally {
    active.value = undefined
  }
}

function waitForReceipt(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve()
    }, 1600)
    function cancel() {
      window.clearTimeout(timer)
      reject(signal.reason)
    }
    signal.addEventListener('abort', cancel, { once: true })
  })
}

async function checkEmpty() {
  const results = await uploadFiles([])
  summary.value = '空批次返回 ' + results.length + ' 条结果，原记录保持不变'
}
</script>

<template>
  <section class="example-section batch" aria-label="批量上传结果">
    <h3>批量上传与重试</h3>
    <p>本地模拟三个文件并发上传。采购单稍后成功，验收单被拒绝，入库单遇到网络异常。取消后请先核实未确认的结果。</p>
    <div class="demo-row">
      <YmButton theme="primary" @click="active ? active.abort() : send()">{{ active ? '取消本批' : '模拟批量上传' }}</YmButton>
      <YmButton variant="outline" :disabled="!!active || !failed.length" @click="send(true)">仅重试失败项</YmButton>
      <YmButton variant="text" :disabled="!!active" @click="checkEmpty">测试空批次</YmButton>
    </div>
    <p role="status">{{ summary }}</p>
    <ol v-if="rows.length" class="batch__list">
      <li v-for="(row, index) in rows" :key="row.file.name" :data-state="row.state">
        <span>{{ index + 1 }}. {{ row.file.name }}</span>
        <span>第 {{ row.attempts }} 次</span>
        <strong>{{ row.state }}</strong>
        <span v-if="row.error" class="batch__error">{{ row.error }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.batch p { font-size: .875rem; color: var(--demo-muted); }
.batch [role='status'] { font-weight: 600; color: var(--ym-color-text); }
.batch .batch__list { margin: 0; padding: 0; list-style: none; }
.batch__list li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 4em;
  gap: .25rem .5rem;
  align-items: baseline;
  padding-block: .625rem;
  border-top: 1px solid var(--demo-rule);
  font-size: .875rem;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.batch__list li > span:nth-child(2) { color: var(--demo-muted); }
.batch__list strong { text-align: end; }
.batch__list [data-state='成功'] strong { color: color-mix(in srgb, var(--ym-color-success) 55%, var(--ym-color-text)); }
.batch__list [data-state='失败'] strong,
.batch__error { color: color-mix(in srgb, var(--ym-color-danger) 65%, var(--ym-color-text)); }
.batch__error { grid-column: 1 / -1; }
</style>
