<script setup>
import { computed, inject } from 'vue'
import { designerKey, formRuntimeKey } from '@forge/designer-core'
import BuiltinColumnsEditor from '../forms/SubTableColumnsEditor.vue'

const designer = inject(designerKey)
const runtime = inject(formRuntimeKey, null)
const ColumnsEditor = computed(() => runtime?.SubTableColumnsEditor || BuiltinColumnsEditor)
</script>

<template>
  <n-form v-if="designer.selected" label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="控件编码">
      <n-input :value="designer.selected.fieldBinding.fieldCode || designer.selected.id" disabled />
    </n-form-item>
    <n-form-item label="控件名称">
      <n-input v-model:value="designer.selected.label" />
    </n-form-item>
    <n-form-item label="列清单">
      <component :is="ColumnsEditor" />
    </n-form-item>
    <n-form-item label="隐藏条件">
      <n-input
        v-model:value="designer.selected.visibility.when"
        type="textarea"
        :rows="2"
        placeholder="当满足条件时隐藏"
      />
    </n-form-item>
    <div class="switches">
      <label><span>必填</span><n-switch v-model:value="designer.selected.required" size="small" /></label>
      <label><span>只读</span><n-switch v-model:value="designer.selected.readonly" size="small" /></label>
      <label><span>隐藏</span><n-switch v-model:value="designer.selected.visibility.hidden" size="small" /></label>
    </div>
  </n-form>
</template>

<style scoped>
.hint {
  margin: 0;
  color: var(--text-tertiary);
  font-size: 12px;
}
.switches {
  display: grid;
  gap: 8px;
  margin-top: 8px;
}
.switches label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}
</style>
