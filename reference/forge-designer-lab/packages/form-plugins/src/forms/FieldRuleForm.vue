<script setup>
import { inject } from 'vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)

function addLinkage() {
  designer.commitBefore()
  designer.selected.linkage.push({ when: '', operator: 'eq', value: '', action: 'show' })
}

function addEvent() {
  designer.commitBefore()
  designer.selected.events.push({ trigger: 'change', handler: '' })
}
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="显隐条件">
      <n-input v-model:value="designer.selected.visibility.when" placeholder="days > 3" />
    </n-form-item>
    <n-form-item label="最小长度">
      <n-input-number v-model:value="designer.selected.validation.minLength" style="width: 100%" />
    </n-form-item>
    <n-form-item label="最大长度">
      <n-input-number v-model:value="designer.selected.validation.maxLength" style="width: 100%" />
    </n-form-item>
    <n-form-item label="正则">
      <n-input v-model:value="designer.selected.validation.pattern" />
    </n-form-item>
    <n-form-item label="失败提示">
      <n-input v-model:value="designer.selected.validation.message" />
    </n-form-item>
    <div class="block">
      <div class="head"><span>联动</span><button type="button" @click="addLinkage">添加</button></div>
      <div v-for="(rule, index) in designer.selected.linkage" :key="index" class="row">
        <n-input v-model:value="rule.when" placeholder="字段" />
        <n-input v-model:value="rule.value" placeholder="值" />
        <button type="button" @click="designer.selected.linkage.splice(index, 1)">删除</button>
      </div>
    </div>
    <div class="block">
      <div class="head"><span>事件</span><button type="button" @click="addEvent">添加</button></div>
      <div v-for="(rule, index) in designer.selected.events" :key="index" class="row">
        <n-select v-model:value="rule.trigger" :options="[{ label: '变更', value: 'change' }, { label: '失焦', value: 'blur' }]" />
        <n-input v-model:value="rule.handler" placeholder="处理说明" />
        <button type="button" @click="designer.selected.events.splice(index, 1)">删除</button>
      </div>
    </div>
  </n-form>
</template>

<style scoped>
.block { margin-top: 12px; }
.head, .row { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.head { justify-content: space-between; color: #6b7280; font-size: 12px; }
button { border: 0; background: transparent; color: #1677ff; cursor: pointer; }
</style>
