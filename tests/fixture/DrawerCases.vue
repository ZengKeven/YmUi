<script setup lang="ts" vapor>
import { ref } from 'vue'
import { ConfigProvider, YmDrawer, type ControlSize, type DrawerPlacement, type ThemeMode } from 'ym-ui-vapor'

const plain = ref(false)
const closeBtn = ref<boolean>()
const preventDismiss = ref(false)
const events = ref<string[]>([])
const editor = ref(false)
const child = ref(false)
const destroy = ref(false)
const custom = ref(false)
const hasHost = ref(false)
const detail = ref(false)
const themed = ref(false)
const size = ref<ControlSize>('small')
const mode = ref<ThemeMode>('light')
const surface = ref('#e1e8ef')
const local = ref(false)
const square = ref(false)
const attached = ref(false)
const placement = ref<DrawerPlacement>('left')
const push = ref(false)
const drags = ref<string[]>([])
const host = () => document.getElementById('host')

function update(visible: boolean) {
  events.value.push('update-' + visible)
  plain.value = visible
}
</script>

<template>
  <button @click="events = []; plain = true">查看订单</button>
  <label><input v-model="closeBtn" type="checkbox" />显示关闭按钮</label>
  <label><input v-model="preventDismiss" type="checkbox" />禁用遮罩和 Esc 关闭</label>
  <output id="events">{{ events.join(',') }}</output>
  <YmDrawer :visible="plain" header="订单详情" body="待收货" :close-btn="closeBtn"
    :close-on-esc-keydown="preventDismiss ? false : undefined" :close-on-overlay-click="preventDismiss ? false : undefined"
    @before-open="events.push('open')" @before-close="events.push('hide')"
    @confirm="events.push('confirm-' + $event.e.type)" @cancel="events.push('cancel-' + $event.e.type)"
    @esc-keydown="events.push('esc-' + $event.e.key)" @overlay-click="events.push('mask-' + $event.e.type)"
    @close-btn-click="events.push('button-' + $event.e.type)"
    @close="events.push('close-' + $event.trigger + '-' + $event.e.type)" @update:visible="update" />

  <button @click="editor = true">编辑收货信息</button>
  <label><input v-model="destroy" type="checkbox" />关闭后销毁</label>
  <YmDrawer v-model:visible="editor" header="收货信息" lazy :destroy-on-close="destroy"
    :confirm-btn="{ content: '提交记录', disabled: true }" :cancel-btn="null" close-btn>
    <input id="draft" aria-label="收货人" />
    <button @click="child = true">选择地址</button>
    <YmDrawer v-model:visible="child" header="收货地址" placement="bottom" :footer="false">
      <template #body>杭州仓</template>
    </YmDrawer>
  </YmDrawer>

  <button @click="custom = true">打开自定义抽屉</button>
  <YmDrawer v-if="custom" default-visible header="原有标题" body="原有正文" close-btn :prevent-scroll-through="false"
    @confirm="events.push('save')" @close="events.push($event.trigger)">
    <template #header><strong>盘点</strong></template>
    <template #closeBtn>收起</template>
    <template #default>盘点清单</template>
    <template #body>备用正文</template>
    <template #footer="{ confirm, cancel }">
      <button @click="confirm">保存</button>
      <button @click="cancel">放弃</button>
    </template>
  </YmDrawer>

  <label><input type="checkbox" v-model="hasHost" />创建挂载点</label>
  <div v-if="hasHost" id="destination"></div>
  <button @click="detail = true">打开单据</button>
  <YmDrawer v-model:visible="detail" aria-label="查看单据" attach="#destination" drawer-class-name="detail"
    :z-index="1600" class="order" @confirm="events.push('confirm')" @cancel="events.push('cancel')">
    <template #default><input aria-label="单号" @blur="events.push('blur')" /></template>
    <template #confirmBtn="{ confirm }"><button @click="confirm">核对</button></template>
    <template #cancelBtn="{ cancel }"><button @click="cancel">返回</button></template>
  </YmDrawer>

  <ConfigProvider mode="dark" size="large" :radius="24"><div id="external"></div></ConfigProvider>
  <ConfigProvider :size="size" :mode="mode" :radius="14"
    :theme="{ light: { surface, text: '#123456' }, dark: { surface: '#223344', text: '#d9e7f0' } }">
    <ConfigProvider :radius="square ? 0 : 9" :theme="{ light: { primary: '#28664c' } }">
      <button @click="themed = true">查看配置</button>
      <YmDrawer v-model:visible="themed" header="配置" attach="#external" size="medium"
        :control-size="local ? 'medium' : undefined">
        <label>全局尺寸<select v-model="size">
          <option v-for="s in ['extra-small', 'small', 'medium', 'large']" :key="s">{{ s }}</option>
        </select></label>
        <label>明暗模式<select v-model="mode"><option>light</option><option>dark</option><option>auto</option></select></label>
        <label>浅色背景<input type="color" v-model="surface" /></label>
        <label><input type="checkbox" v-model="local" />指定中号</label>
        <label><input type="checkbox" v-model="square" />直角</label>
      </YmDrawer>
    </ConfigProvider>
  </ConfigProvider>

  <label>方向<select v-model="placement">
    <option v-for="p in ['left', 'right', 'top', 'bottom']" :key="p">{{ p }}</option>
  </select></label>
  <label><input v-model="push" type="checkbox" />推开内容</label>
  <button @click="attached = !attached">切换局部抽屉</button>
  <output id="drags">{{ drags.join(',') }}</output>
  <div id="host" style="position: relative; width: 720px; height: 460px; margin: 24px; overflow: hidden">
    <div id="item">到货计划</div>
  </div>
  <YmDrawer v-model:visible="attached" header="局部设置" :attach="host"
    show-in-attached-element :show-overlay="false" :mode="push ? 'push' : 'overlay'" :placement="placement"
    :size="220" :size-draggable="{ min: 140, max: 320 }"
    @size-drag-end="drags.push($event.e.type + '-' + $event.size)" />
</template>
