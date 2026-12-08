<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FormDesigner } from '@scorpio/form-designer'
import type { FormSchema } from '@scorpio/designer-core'
import { createDemoChunkUpload, type FieldAdapters } from '@scorpio/designer-ui'
import { api, type AppItem } from '../api/client'

const route = useRoute()
const router = useRouter()
const app = shallowRef<AppItem | null>(null)
const designerRef = ref<InstanceType<typeof FormDesigner> | null>(null)
const saving = ref(false)
const message = ref('')

const adapters: FieldAdapters = {
  upload: createDemoChunkUpload({ delayMs: 40 }),
  pickLocation: async () => ({
    lng: 116.397428,
    lat: 39.90923,
    address: '演示坐标',
  }),
}

onMounted(async () => {
  app.value = await api.getApp(String(route.params.id))
})

async function save() {
  if (!app.value || !designerRef.value) return
  saving.value = true
  message.value = ''
  try {
    const schema = designerRef.value.getSchema() as FormSchema
    app.value = await api.saveApp(app.value.id, {
      name: app.value.name,
      subtitle: app.value.subtitle,
      coverTone: app.value.coverTone,
      schema,
    })
    message.value = '已保存到 platform-api'
  } catch (e) {
    message.value = e instanceof Error ? e.message : '保存失败'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="st-studio">
    <header class="st-studio__bar">
      <div style="display: flex; align-items: center; gap: 12px">
        <button class="st-chip" type="button" @click="router.push('/')">返回</button>
        <strong style="font-family: var(--st-display)">{{
          app?.name || '加载中…'
        }}</strong>
        <span style="color: var(--st-muted); font-size: 13px">表单设计</span>
      </div>
      <div style="display: flex; align-items: center; gap: 10px">
        <span v-if="message" style="font-size: 13px; color: var(--st-teal-deep)">{{
          message
        }}</span>
        <button
          class="st-chip"
          type="button"
          @click="app && router.push(`/apps/${app.id}/fill`)"
        >
          预览填报
        </button>
        <button
          class="st-chip st-chip--accent"
          type="button"
          :disabled="saving"
          @click="save"
        >
          {{ saving ? '保存中…' : '保存 Schema' }}
        </button>
      </div>
    </header>
    <div class="st-studio__body">
      <FormDesigner
        v-if="app"
        ref="designerRef"
        :schema="app.schema as FormSchema"
        :field-adapters="adapters"
      />
    </div>
  </div>
</template>
