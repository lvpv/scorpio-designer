<script setup>
import { computed, inject } from 'vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)

const columns = computed(() => {
  const field = designer.selected
  if (field?.componentKey !== 'subTable')
    return []
  return field.children || []
})

function selectCol(id) {
  designer.selectField(id)
}

function renameCol(col, label) {
  col.label = label
}

function setWidth(col, width) {
  designer.selectField(col.id)
  designer.setProp('columnWidth', width == null || width === '' ? null : Number(width))
}

function removeCol(id) {
  designer.removeField(id)
}

function moveCol(index, delta) {
  const list = [...columns.value]
  const next = index + delta
  if (next < 0 || next >= list.length)
    return
  const tmp = list[index]
  list[index] = list[next]
  list[next] = tmp
  designer.commitSubTableColumns(designer.selected.id, list)
}
</script>

<template>
  <div class="col-editor">
    <div v-if="!columns.length" class="empty">暂无列，从左侧拖入控件</div>
    <div v-for="(col, index) in columns" :key="col.id" class="row" :class="{ on: col.id === designer.state.selectedId }">
      <button type="button" class="name" @click="selectCol(col.id)">{{ col.label || '未命名' }}</button>
      <n-input
        size="tiny"
        :value="col.label"
        placeholder="列名"
        @update:value="renameCol(col, $event)"
        @focus="selectCol(col.id)"
      />
      <n-input-number
        size="tiny"
        :value="col.props?.columnWidth || null"
        :min="80"
        :max="640"
        placeholder="宽"
        style="width: 72px"
        @update:value="setWidth(col, $event)"
        @focus="selectCol(col.id)"
      />
      <button type="button" class="icon" title="上移" :disabled="index === 0" @click="moveCol(index, -1)">↑</button>
      <button type="button" class="icon" title="下移" :disabled="index === columns.length - 1" @click="moveCol(index, 1)">↓</button>
      <button type="button" class="icon danger" title="删除列" @click="removeCol(col.id)">×</button>
    </div>
  </div>
</template>

<style scoped>
.col-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}
.empty {
  font-size: 12px;
  color: var(--text-tertiary);
}
.row {
  display: grid;
  grid-template-columns: 56px 1fr 72px 24px 24px 24px;
  gap: 4px;
  align-items: center;
  padding: 4px;
  border: 1px solid transparent;
  border-radius: var(--radius-xs);
}
.row.on {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.name {
  overflow: hidden;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-size: 11px;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.icon {
  width: 24px;
  height: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #fff;
  color: var(--text-secondary);
  cursor: pointer;
}
.icon:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.icon.danger {
  color: var(--danger);
}
</style>
