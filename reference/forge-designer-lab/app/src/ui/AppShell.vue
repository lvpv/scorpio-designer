<script setup>
import { computed, inject } from 'vue'
import Icon from './Icon.vue'
import { studioKey } from './studio'

defineProps({
  title: { type: String, default: '' },
  saving: { type: Boolean, default: false },
  formPane: { type: String, default: 'graph' },
})

const emit = defineEmits(['update:title', 'update:formPane', 'save', 'style', 'undo', 'redo', 'more'])

const studio = inject(studioKey)

const primaryTabs = [
  { id: 'form', label: '表单设计' },
  { id: 'flow', label: '流程设计' },
  { id: 'list', label: '列表设计', disabled: true },
  { id: 'setting', label: '表单设置', disabled: true },
]

const formPanes = [
  { id: 'graph', label: '图形设计' },
  { id: 'backend', label: '后端代码', disabled: true },
  { id: 'frontend', label: '前端代码', disabled: true },
]

const showFormSub = computed(() => studio.surface === 'form')

function switchPrimary(id) {
  if (id === 'form' || id === 'flow')
    studio.show(id)
}
</script>

<template>
  <div class="shell">
    <header class="top">
      <div class="brand">
        <span class="app-mark" aria-hidden="true">
          <Icon :name="studio.surface === 'flow' ? 'flow' : 'form'" :size="12" />
        </span>
        <input
          class="title"
          :value="title"
          aria-label="应用名称"
          @input="emit('update:title', $event.target.value)"
        >
      </div>

      <nav class="primary" aria-label="应用设计页签">
        <button
          v-for="item in primaryTabs"
          :key="item.id"
          type="button"
          :class="{ on: studio.surface === item.id }"
          :disabled="item.disabled"
          @click="switchPrimary(item.id)"
        >
          {{ item.label }}
        </button>
      </nav>

      <div class="actions">
        <button type="button" class="text" @click="emit('style')">
          <Icon name="style" :size="14" />
          <span>样式设置</span>
        </button>
        <button type="button" class="save" :disabled="saving" @click="emit('save')">
          <Icon name="save" :size="14" />
          <span>保存</span>
        </button>
      </div>
    </header>

    <div v-if="showFormSub || $slots.toolbar" class="sub">
      <nav v-if="showFormSub" class="secondary" aria-label="表单设计子页签">
        <button
          v-for="item in formPanes"
          :key="item.id"
          type="button"
          :class="{ on: formPane === item.id }"
          :disabled="item.disabled"
          @click="!item.disabled && emit('update:formPane', item.id)"
        >
          {{ item.label }}
        </button>
      </nav>
      <div class="toolbar">
        <slot name="toolbar" />
      </div>
      <div class="sub-actions">
        <button type="button" class="icon-btn" title="撤销" @click="emit('undo')">
          <Icon name="undo" :size="14" />
        </button>
        <button type="button" class="icon-btn" title="重做" @click="emit('redo')">
          <Icon name="redo" :size="14" />
        </button>
        <button type="button" class="icon-btn" title="更多" @click="emit('more')">
          <Icon name="more" :size="14" />
        </button>
      </div>
    </div>

    <div class="work">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.shell {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-chrome);
}
.top {
  flex: none;
  height: 48px;
  display: grid;
  grid-template-columns: minmax(140px, 220px) 1fr auto;
  align-items: stretch;
  column-gap: 8px;
  padding: 0 16px 0 12px;
  border-bottom: 1px solid var(--line);
  background: #fff;
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.app-mark {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  color: #fff;
  background: linear-gradient(145deg, #2d7bff 0%, #5b9bff 100%);
  box-shadow: 0 1px 2px rgba(45, 123, 255, 0.35);
}
.title {
  min-width: 0;
  width: 100%;
  height: 30px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--text);
  font-size: 14px;
  font-weight: 560;
}
.title:hover,
.title:focus {
  border-color: var(--line);
  outline: none;
  background: var(--bg-muted);
}
.primary {
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: 2px;
}
.primary button {
  height: 100%;
  padding: 0 16px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 14px;
  transition: color 120ms var(--ease);
}
.primary button.on {
  color: var(--accent);
  border-bottom-color: var(--accent);
  font-weight: 560;
}
.primary button:hover:not(:disabled):not(.on) {
  color: var(--text);
}
.primary button:disabled {
  color: #c0c4cc;
}
.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.text,
.save {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 13px;
}
.text {
  border: 1px solid var(--line);
  background: #fff;
  color: var(--text-secondary);
}
.text:hover {
  border-color: var(--line-strong);
  color: var(--text);
}
.save {
  border: 0;
  min-width: 76px;
  justify-content: center;
  background: var(--accent);
  color: #fff;
  font-weight: 560;
  box-shadow: 0 1px 2px rgba(45, 123, 255, 0.28);
}
.save:hover {
  background: var(--accent-hover);
}
.save:disabled {
  opacity: 0.45;
}
.sub {
  flex: none;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  border-bottom: 1px solid var(--line);
  background: #fff;
}
.secondary {
  display: flex;
  align-items: center;
  gap: 2px;
}
.secondary button {
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
}
.secondary button.on {
  color: var(--accent);
  background: var(--accent-soft);
  font-weight: 560;
}
.secondary button:disabled {
  color: #c0c4cc;
}
.toolbar {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}
.sub-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}
.icon-btn {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
}
.icon-btn:hover {
  background: var(--bg-hover);
  color: var(--text);
}
.work {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
}
/* 只拉高工作台，避免同槽里的 n-modal 等节点抢 flex 高度 */
.work > :deep(.bench) {
  flex: 1;
  min-height: 0;
  height: 100%;
}
</style>
