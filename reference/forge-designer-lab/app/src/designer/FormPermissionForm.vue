<script setup>
import { inject } from 'vue'
import { designerKey } from './designerContext'

const designer = inject(designerKey)

function addRule() {
  designer.commitBefore()
  designer.schema.permissions.fieldRules.push({ field: '', mode: 'readonly' })
}
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="查看权限码">
      <n-input v-model:value="designer.schema.permissions.viewPermission" />
    </n-form-item>
    <n-form-item label="编辑权限码">
      <n-input v-model:value="designer.schema.permissions.editPermission" />
    </n-form-item>
    <div class="head"><span>字段权限覆盖</span><button type="button" @click="addRule">添加</button></div>
    <div v-for="(rule, index) in designer.schema.permissions.fieldRules" :key="index" class="row">
      <n-input v-model:value="rule.field" placeholder="字段编码" />
      <n-select v-model:value="rule.mode" :options="[{ label: '只读', value: 'readonly' }, { label: '隐藏', value: 'hidden' }]" />
      <button type="button" @click="designer.schema.permissions.fieldRules.splice(index, 1)">删除</button>
    </div>
  </n-form>
</template>

<style scoped>
.head, .row { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.head { justify-content: space-between; color: #6b7280; font-size: 12px; }
button { border: 0; background: transparent; color: #1677ff; cursor: pointer; }
</style>
