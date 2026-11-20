<script setup>
import { inject } from 'vue'
import { studioKey } from '@/ui/studio'
import { designerKey } from './designerContext'

const designer = inject(designerKey)
const studio = inject(studioKey)

function askClear() {
  if (window.confirm('清空画布上的全部字段？'))
    designer.clearForm()
}
</script>

<template>
  <header class="toolbar">
    <div class="identity">
      <div class="segment">
        <button type="button" :class="{ on: studio.surface === 'form' }" @click="studio.show('form')">表单</button>
        <button type="button" :class="{ on: studio.surface === 'flow' }" @click="studio.show('flow')">流程</button>
      </div>
      <button type="button" class="rail-button" title="组件库" @click="designer.state.leftOpen = !designer.state.leftOpen">组件</button>
      <input
        v-model="designer.schema.formName"
        class="name"
        aria-label="表单名称"
        @focus="designer.commitBefore()"
      >
      <input
        v-model="designer.schema.formKey"
        class="key"
        aria-label="表单编码"
        @focus="designer.commitBefore()"
      >
    </div>

    <div class="center">
      <div class="segment" role="group" aria-label="编辑模式">
        <button type="button" :class="{ on: designer.state.mode === 'design' }" @click="designer.state.mode = 'design'">设计</button>
        <button type="button" :class="{ on: designer.state.mode === 'preview' }" @click="designer.state.mode = 'preview'">预览</button>
      </div>
      <div class="segment" role="group" aria-label="画布宽度">
        <button
          v-for="item in designer.devices"
          :key="item.id"
          type="button"
          :class="{ on: designer.state.device === item.id }"
          @click="designer.state.device = item.id"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <div class="actions">
      <button type="button" :disabled="!designer.state.canUndo" @click="designer.undo()">撤销</button>
      <button type="button" :disabled="!designer.state.canRedo" @click="designer.redo()">重做</button>
      <button type="button" @click="designer.loadSample()">样例</button>
      <button type="button" @click="askClear">清空</button>
      <button type="button" title="查看将发送给服务端的表单 Schema" @click="designer.state.showJson = true">获取 Schema</button>
      <button type="button" class="rail-button" title="属性" @click="designer.state.rightOpen = !designer.state.rightOpen">属性</button>
    </div>
  </header>
</template>

<style scoped>
.toolbar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  height: 48px;
  padding: 0 12px;
  background: #fff;
  border-bottom: 1px solid var(--line);
}
.identity, .actions, .center, .segment {
  display: flex;
  align-items: center;
  gap: 6px;
}
.actions { justify-content: flex-end; }
.name, .key, button {
  height: 28px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #1c1f23;
  font: 13px/28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.name { width: 148px; padding: 0 8px; font-weight: 650; }
.key { width: 128px; padding: 0 8px; color: #6b7280; }
.name:focus, .key:focus, button:hover { border-color: #e6e8eb; background: #f6f8fb; }
.segment {
  padding: 2px;
  background: #f3f5f7;
  border-radius: 8px;
}
.segment button { padding: 0 10px; color: #6b7280; }
.segment button.on { background: #fff; color: var(--accent); box-shadow: 0 1px 2px rgba(31, 35, 41, 0.06); }
.actions button, .rail-button { padding: 0 8px; }
button:disabled { color: #c0c4cc; }
</style>
