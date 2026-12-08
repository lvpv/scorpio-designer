<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FormRenderer } from '@scorpio/form-renderer'
import type { FormSchema } from '@scorpio/designer-core'
import { createDemoChunkUpload, type FieldAdapters } from '@scorpio/designer-ui'
import { api, type AppItem } from '../api/client'

const route = useRoute()
const router = useRouter()
const app = shallowRef<AppItem | null>(null)
const values = ref<Record<string, unknown>>({})
const submitting = ref(false)
const doneId = ref('')

const adapters: FieldAdapters = {
  upload: createDemoChunkUpload({ delayMs: 35 }),
  pickLocation: async () => ({
    lng: 116.397428,
    lat: 39.90923,
    address: '北京市东城区天安门广场（演示）',
  }),
  getCurrentUserContext: async () => ({
    userId: 'u1',
    userName: '演示用户',
    orgId: 'o1',
    orgName: '演示部门',
  }),
}

const schema = computed(() => (app.value?.schema || null) as FormSchema | null)

onMounted(async () => {
  app.value = await api.getApp(String(route.params.id))
})

async function onSubmit(payload: Record<string, unknown>) {
  if (!app.value) return
  submitting.value = true
  try {
    const first = Object.values(payload).find((v) => typeof v === 'string' && v)
    const row = await api.createEntry({
      appId: app.value.id,
      title: String(first || `${app.value.name} · 新记录`),
      status: 'submitted',
      values: payload,
    })
    doneId.value = row.id
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="st-main st-fill">
    <div class="st-fill__head">
      <button class="st-chip" type="button" @click="router.push('/apps')">返回应用库</button>
      <h1>{{ app?.name || '填报' }}</h1>
      <p>{{ app?.subtitle || '使用 FormRenderer 真实渲染已保存 Schema' }}</p>
    </div>

    <div v-if="doneId" class="st-panel" style="padding: 28px; margin-bottom: 18px">
      <h3 style="margin: 0 0 8px; font-family: var(--st-display)">已提交</h3>
      <p style="margin: 0 0 14px; color: var(--st-muted)">
        记录 {{ doneId }} 已写入 platform-api，可在「动态」查看。
      </p>
      <button class="st-chip st-chip--accent" type="button" @click="router.push('/inbox')">
        查看动态
      </button>
    </div>

    <div class="st-panel" style="padding: 22px">
      <FormRenderer
        v-if="schema"
        v-model="values"
        :schema="schema"
        :field-adapters="adapters"
        @submit="onSubmit"
      />
      <p v-else style="color: var(--st-muted)">加载表单中…</p>
      <p v-if="submitting" style="color: var(--st-muted); margin-top: 12px">提交中…</p>
    </div>
  </div>
</template>
