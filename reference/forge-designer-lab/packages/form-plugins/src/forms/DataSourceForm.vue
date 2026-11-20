<script setup>
import { computed, inject } from 'vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)
const kinds = computed(() => {
  const allowed = designer.selectedSpec?.dataSources || []
  const all = [
    { label: '静态', value: 'static' },
    { label: '字典', value: 'dict' },
    { label: '托管', value: 'managed' },
    { label: '远程', value: 'remote' },
    { label: '上下文', value: 'context' },
    { label: '关联', value: 'relation' },
    { label: '内置', value: 'builtin' },
  ]
  return allowed.length ? all.filter(item => allowed.includes(item.sourceType) || allowed.includes(item.value)) : all
})
</script>

<template>
  <n-form v-if="designer.selectedSpec?.dataSources?.length" label-placement="top" size="small" :show-feedback="false">
    <label class="switch"><span>启用数据源</span><n-switch v-model:value="designer.selected.dataSource.enabled" size="small" /></label>
    <template v-if="designer.selected.dataSource.enabled">
      <n-form-item label="类型">
        <n-select v-model:value="designer.selected.dataSource.sourceType" :options="kinds" />
      </n-form-item>
      <n-form-item v-if="designer.selected.dataSource.sourceType === 'dict'" label="字典类型">
        <n-input v-model:value="designer.selected.dataSource.dictType" placeholder="leave_type" />
      </n-form-item>
      <n-form-item v-if="designer.selected.dataSource.sourceType === 'remote'" label="接口">
        <n-input v-model:value="designer.selected.dataSource.api" />
      </n-form-item>
      <n-form-item label="显示字段">
        <n-input v-model:value="designer.selected.dataSource.labelField" />
      </n-form-item>
      <n-form-item label="值字段">
        <n-input v-model:value="designer.selected.dataSource.valueField" />
      </n-form-item>
    </template>
  </n-form>
  <p v-else class="hint">这个组件没有可选数据源。</p>
</template>

<style scoped>
.switch { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 12px; }
.hint { margin: 0; color: #6b7280; font-size: 12px; }
</style>
