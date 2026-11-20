<script setup>
import { computed, inject } from 'vue'
import { designerKey } from '@forge/designer-core'
import { createTabKey, normalizeTabs, redistributeChildren } from '../layout/tabsLayout.js'

const designer = inject(designerKey)
const tabList = computed(() => normalizeTabs(designer.selected?.props?.tabs))

function commitTabs(nextTabs) {
  const tabs = normalizeTabs(nextTabs)
  designer.setProp('tabs', tabs)
  if (designer.selected) {
    designer.selected.children = redistributeChildren(designer.selected.children, tabs)
    if (!tabs.some(tab => tab.key === designer.selected.props.activeTabKey))
      designer.selected.props.activeTabKey = tabs[0]?.key || ''
  }
}

function renameTab(index, label) {
  commitTabs(tabList.value.map((tab, i) => (i === index ? { ...tab, label } : tab)))
}

function addTab() {
  commitTabs([...tabList.value, { key: createTabKey(), label: `页签${tabList.value.length + 1}` }])
}

function removeTab(index) {
  if (tabList.value.length <= 1)
    return
  commitTabs(tabList.value.filter((_, i) => i !== index))
}

function moveTab(index, delta) {
  const next = index + delta
  if (next < 0 || next >= tabList.value.length)
    return
  const list = [...tabList.value]
  const tmp = list[index]
  list[index] = list[next]
  list[next] = tmp
  commitTabs(list)
}
</script>

<template>
  <n-form v-if="designer.selected" label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="控件编码">
      <n-input :value="designer.selected.fieldBinding.fieldCode || designer.selected.id" disabled />
    </n-form-item>
    <n-form-item label="控件名称">
      <n-input v-model:value="designer.selected.label" />
    </n-form-item>
    <n-form-item label="页签">
      <div class="tab-editor">
        <div v-for="(tab, index) in tabList" :key="tab.key" class="tab-editor__row">
          <n-input
            :value="tab.label"
            placeholder="页签名称"
            @update:value="renameTab(index, $event)"
          />
          <button type="button" class="tab-editor__move" :disabled="index === 0" title="上移" @click="moveTab(index, -1)">↑</button>
          <button type="button" class="tab-editor__move" :disabled="index === tabList.length - 1" title="下移" @click="moveTab(index, 1)">↓</button>
          <button type="button" class="tab-editor__remove" :disabled="tabList.length <= 1" title="删除页签" @click="removeTab(index)">×</button>
        </div>
        <button type="button" class="tab-editor__add" @click="addTab">+ 添加页签</button>
      </div>
    </n-form-item>
    <n-form-item label="隐藏条件">
      <n-input
        v-model:value="designer.selected.visibility.when"
        type="textarea"
        :rows="2"
        placeholder="当满足条件时隐藏"
      />
    </n-form-item>
  </n-form>
</template>

<style scoped>
.tab-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}
.tab-editor__row {
  display: flex;
  gap: 6px;
  align-items: center;
}
.tab-editor__move,
.tab-editor__remove {
  flex: none;
  width: 28px;
  height: 28px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs, 4px);
  background: #fff;
  color: var(--text-secondary);
  cursor: pointer;
}
.tab-editor__remove { color: var(--danger, #d03050); }
.tab-editor__move:disabled,
.tab-editor__remove:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.tab-editor__add {
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent);
  font-size: 12px;
  cursor: pointer;
}
</style>
