<script setup>
import { inject, ref, watch } from 'vue'
import FieldInspector from './FieldInspector.vue'
import FormInspector from './FormInspector.vue'
import { designerKey } from './designerContext'

const designer = inject(designerKey)
const tab = ref(designer.state.selectedId ? 'field' : 'form')

watch(() => designer.state.selectedId, (id) => {
  tab.value = id ? 'field' : 'form'
})
</script>

<template>
  <aside class="panel">
    <div class="tabs" role="tablist" aria-label="属性面板">
      <button
        type="button"
        role="tab"
        :class="{ on: tab === 'field' }"
        :aria-selected="tab === 'field'"
        @click="tab = 'field'"
      >
        控件属性
      </button>
      <button
        type="button"
        role="tab"
        :class="{ on: tab === 'form' }"
        :aria-selected="tab === 'form'"
        @click="tab = 'form'"
      >
        表单属性
      </button>
    </div>
    <div class="body">
      <FieldInspector v-if="tab === 'field'" />
      <FormInspector v-else />
    </div>
  </aside>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--bg-chrome);
  border-left: 1px solid var(--line);
}
.tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  flex: none;
  height: 40px;
  border-bottom: 1px solid var(--line);
}
.tabs button {
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 40px;
  cursor: pointer;
  transition: color 120ms var(--ease), border-color 120ms var(--ease);
}
.tabs button:hover {
  color: var(--text);
}
.tabs button.on {
  color: var(--accent);
  border-bottom-color: var(--accent);
  font-weight: 600;
}
.body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: var(--bg-chrome);
}
</style>
