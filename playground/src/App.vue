<script setup lang="ts">
/**
 * Playground M3：左设计 / 右渲染。
 * 设计器点「保存」后同步 schema 到渲染器（避免编辑属性时打乱填报）。
 */
import { ref, shallowRef } from 'vue'
import { FormDesigner } from '@scorpio/form-designer'
import { FormRenderer } from '@scorpio/form-renderer'
import {
  SCHEMA_VERSION,
  createFormCode,
  type FormSchema,
} from '@scorpio/core'
import '@scorpio/ui/style.css'
import '@scorpio/form-designer/style.css'
import '@scorpio/form-renderer/style.css'

const designerRef = ref<InstanceType<typeof FormDesigner> | null>(null)

const emptyPreview = (): FormSchema => ({
  schemaVersion: SCHEMA_VERSION,
  code: createFormCode(),
  title: '预览表单',
  fieldSeq: 0,
  fields: [],
  rules: [],
})

/** 渲染器消费的 schema；仅在保存/同步时更新 */
const previewSchema = shallowRef<FormSchema>(emptyPreview())
const formData = ref<Record<string, unknown>>({})
const lastSubmit = ref('')

function syncToPreview(schema?: FormSchema) {
  const s = schema ?? designerRef.value?.getSchema()
  if (!s) return
  previewSchema.value = JSON.parse(JSON.stringify(s)) as FormSchema
}

function onSave(schema: FormSchema) {
  syncToPreview(schema)
}

function onSubmit(values: Record<string, unknown>) {
  lastSubmit.value = JSON.stringify(values, null, 2)
}
</script>

<template>
  <div class="page">
    <header class="page__header">
      <div>
        <h1>Scorpio Designer Playground</h1>
        <p>M3：左侧设计 → 保存同步 → 右侧填报 / 显隐 / 校验</p>
      </div>
      <button type="button" class="page__sync" @click="syncToPreview()">
        同步到预览
      </button>
    </header>

    <div class="page__split">
      <section class="page__pane">
        <h2>设计</h2>
        <FormDesigner ref="designerRef" class="page__designer" @save="onSave" />
      </section>
      <section class="page__pane">
        <h2>渲染</h2>
        <p v-if="!previewSchema.fields.length" class="page__hint">
          先在左侧添加控件并点击「保存」或「同步到预览」
        </p>
        <FormRenderer
          v-else
          :schema="previewSchema"
          v-model="formData"
          @submit="onSubmit"
        />
        <details v-if="lastSubmit" class="page__submit">
          <summary>最近一次提交通过的数据</summary>
          <pre>{{ lastSubmit }}</pre>
        </details>
        <details v-if="previewSchema.fields.length" class="page__submit" open>
          <summary>当前预览 schema（含 rules）</summary>
          <pre>{{ JSON.stringify(previewSchema, null, 2) }}</pre>
        </details>
      </section>
    </div>
  </div>
</template>

<style scoped>
.page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px;
  font-family: var(--sd-font-family);
  color: var(--sd-color-fg);
}
.page__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.page__header h1 {
  margin: 0 0 4px;
  font-size: 20px;
}
.page__header p {
  margin: 0;
  color: var(--sd-color-muted);
  font-size: 13px;
}
.page__sync {
  border: 1px solid var(--sd-color-primary);
  background: var(--sd-color-primary);
  color: #fff;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  font: inherit;
}
.page__split {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
  align-items: start;
}
.page__pane h2 {
  margin: 0 0 8px;
  font-size: 14px;
  color: var(--sd-color-muted);
}
.page__designer {
  height: 640px;
}
.page__hint {
  color: var(--sd-color-muted);
  font-size: 13px;
}
.page__submit {
  margin-top: 12px;
}
.page__submit pre {
  background: var(--sd-color-surface);
  border: 1px solid var(--sd-color-border);
  border-radius: var(--sd-radius);
  padding: 12px;
  overflow: auto;
  font-size: 12px;
}
@media (max-width: 960px) {
  .page__split {
    grid-template-columns: 1fr;
  }
}
</style>
