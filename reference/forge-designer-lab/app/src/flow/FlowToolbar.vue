<script setup>
import { inject } from 'vue'
import { studioKey } from '@/ui/studio'
import { flowKey } from './flowContext'

const flow = inject(flowKey)
const studio = inject(studioKey)
const emit = defineEmits(['open-json', 'open-settings'])

function onMore(key) {
  if (key === 'sample')
    flow.loadSample()
  else if (key === 'json')
    emit('open-json')
  else if (key === 'download')
    flow.downloadJson?.()
}
</script>

<template>
  <header class="bar">
    <div class="segment">
      <button type="button" :class="{ on: studio.surface === 'form' }" @click="studio.show('form')">表单</button>
      <button type="button" :class="{ on: studio.surface === 'flow' }" @click="studio.show('flow')">流程</button>
    </div>
    <input :value="flow.model.name" aria-label="流程名称" @focus="flow.commitBefore()" @input="flow.model.name = $event.target.value">
    <div class="segment">
      <button type="button" :class="{ on: flow.state.mode === 'design' }" @click="flow.state.mode = 'design'">设计</button>
      <button type="button" :class="{ on: flow.state.mode === 'preview' }" @click="flow.state.mode = 'preview'">预览</button>
    </div>
    <span class="spacer" />
    <button type="button" title="撤销" :disabled="!flow.state.canUndo" @click="flow.undo()">撤销</button>
    <button type="button" title="重做" :disabled="!flow.state.canRedo" @click="flow.redo()">重做</button>
    <button type="button" @click="emit('open-settings')">流程属性</button>
    <n-dropdown
      trigger="click"
      :options="[
        { label: '工单样例', key: 'sample' },
        { label: '查看 / 应用 JSON', key: 'json' },
        { label: '下载 JSON', key: 'download' },
      ]"
      @select="onMore"
    >
      <button type="button">更多</button>
    </n-dropdown>
  </header>
</template>

<style scoped>
.bar {
  height: 52px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border-bottom: 1px solid var(--line);
  background: var(--chrome);
}
.spacer { flex: 1; }
input {
  width: 200px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  font-size: 15px;
  font-weight: 560;
}
input:hover, input:focus { border-color: var(--line); outline: none; }
.segment {
  display: flex;
  padding: 2px;
  border-radius: 6px;
  background: #f0f2f5;
}
.segment button, .bar > button, :deep(.n-dropdown) + button { height: 30px; }
button {
  border: 0;
  border-radius: 5px;
  padding: 0 10px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}
button.on { background: #fff; color: var(--accent); box-shadow: 0 1px 2px rgba(31, 35, 41, 0.06); }
button:disabled { opacity: 0.35; cursor: not-allowed; }
.bar > button:hover:not(:disabled),
.segment button:hover { color: var(--ink); }
</style>
