<script setup>
import { inject } from 'vue'
import { designerKey } from './designerContext'

const designer = inject(designerKey)

function addTable() {
  designer.commitBefore()
  designer.schema.subTables.push({ objectCode: '', title: '', fields: '' })
}
</script>

<template>
  <div>
    <div class="head"><span>子表</span><button type="button" @click="addTable">添加</button></div>
    <n-form v-for="(table, index) in designer.schema.subTables" :key="index" label-placement="top" size="small" :show-feedback="false" class="card">
      <n-form-item label="对象编码">
        <n-input v-model:value="table.objectCode" />
      </n-form-item>
      <n-form-item label="标题">
        <n-input v-model:value="table.title" />
      </n-form-item>
      <n-form-item label="展示字段">
        <n-input v-model:value="table.fields" placeholder="用逗号分隔" />
      </n-form-item>
      <button type="button" @click="designer.schema.subTables.splice(index, 1)">删除子表</button>
    </n-form>
  </div>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; color: #6b7280; font-size: 12px; }
.card { margin-top: 10px; padding-top: 8px; border-top: 1px solid #e6e8eb; }
button { border: 0; background: transparent; color: #1677ff; cursor: pointer; }
</style>
