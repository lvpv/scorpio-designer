<script setup>
import { onMounted, provide, reactive, ref } from 'vue'
import { dateZhCN, zhCN } from 'naive-ui'
import FormDesigner from '@/designer/FormDesigner.vue'
import FlowDesigner from '@/flow/FlowDesigner.vue'
import { dataSource } from '@/data'
import { studioKey, themeOverrides } from '@/ui/studio'

const error = ref('')
const initialSurface = new URLSearchParams(window.location.search).get('surface') === 'flow' ? 'flow' : 'form'
const studio = reactive({
  surface: initialSurface,
  show(next) { this.surface = next },
})
provide(studioKey, studio)

onMounted(async () => {
  try {
    await dataSource.listFormAssets()
  }
  catch (cause) {
    error.value = cause instanceof Error ? cause.message : '数据源不可用'
  }
})
</script>

<template>
  <n-config-provider :locale="zhCN" :date-locale="dateZhCN" :theme-overrides="themeOverrides">
    <p v-if="error" class="status">{{ error }}</p>
    <div v-else class="root">
      <FormDesigner v-if="studio.surface === 'form'" />
      <FlowDesigner v-else />
    </div>
  </n-config-provider>
</template>

<style>
.status {
  margin: 0;
  padding: 16px 20px;
  color: var(--text-secondary);
}
.root {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
</style>
