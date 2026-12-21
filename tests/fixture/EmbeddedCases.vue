<script setup lang="ts" vapor>
import { ref } from 'vue'
import { YmLoading, YmPopup, YmQRCode } from 'ym-ui-vapor'

const large = ref(false)
const mode = ref<'document' | 'missing' | 'fullscreen'>('document')
const sourceDocument = (source?: HTMLElement) => source?.ownerDocument
</script>

<template>
  <section id="source" :style="{ color: large ? '#234567' : '#123456' }">
    <YmLoading v-if="mode === 'document'" inherit-color :attach="sourceDocument" text="文档挂载" />
    <YmLoading v-else-if="mode === 'missing'" attach="#missing" text="原地显示" />
    <YmLoading v-else fullscreen text="全屏加载" />
    <YmPopup default-visible attach="#target" content="同文档面板"><button>同文档浮层</button></YmPopup>
    <YmQRCode value="YM" :size="large ? 200 : 100" />
    <button @click="large = true">增大尺寸</button>
    <button @click="mode = 'missing'">切为无效目标</button>
    <button @click="mode = 'fullscreen'">切到全屏</button>
  </section>
  <div id="target"></div>
</template>
