<script setup>
/**
 * 氚云风格组织树：实心黑三角展开 + 浅蓝选中行
 */
import { computed } from 'vue'

defineOptions({ name: 'OrgTree' })

const props = defineProps({
  /** buildOrgTree 产物：{ key, label, children? }[] */
  data: { type: Array, default: () => [] },
  selectedKeys: { type: Array, default: () => [] },
  expandedKeys: { type: Array, default: () => [] },
  checkable: { type: Boolean, default: false },
  checkedKeys: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:selectedKeys', 'update:expandedKeys', 'update:checkedKeys'])

const selectedSet = computed(() => new Set((props.selectedKeys || []).map(String)))
const expandedSet = computed(() => new Set((props.expandedKeys || []).map(String)))
const checkedSet = computed(() => new Set((props.checkedKeys || []).map(String)))

function isExpanded(key) {
  return expandedSet.value.has(String(key))
}

function isSelected(key) {
  return selectedSet.value.has(String(key))
}

function isChecked(key) {
  return checkedSet.value.has(String(key))
}

function hasChildren(node) {
  return Array.isArray(node.children) && node.children.length > 0
}

function toggleExpand(node, e) {
  e?.stopPropagation()
  if (!hasChildren(node))
    return
  const key = String(node.key)
  const next = new Set(expandedSet.value)
  if (next.has(key))
    next.delete(key)
  else
    next.add(key)
  emit('update:expandedKeys', [...next])
}

function selectNode(node) {
  if (props.checkable) {
    toggleCheck(node)
    return
  }
  emit('update:selectedKeys', [String(node.key)])
}

function toggleCheck(node) {
  const key = String(node.key)
  const next = new Set(checkedSet.value)
  if (next.has(key))
    next.delete(key)
  else
    next.add(key)
  emit('update:checkedKeys', [...next])
}
</script>

<template>
  <div class="ot">
    <template v-for="node in data" :key="node.key">
      <div
        class="ot-row"
        :class="{
          'is-selected': !checkable && isSelected(node.key),
          'is-checked': checkable && isChecked(node.key),
        }"
        :style="{ paddingLeft: `${(node._depth || 0) * 14 + 10}px` }"
        @click="selectNode(node)"
      >
        <button
          type="button"
          class="ot-sw"
          :class="{
            'is-leaf': !hasChildren(node),
            'is-expanded': isExpanded(node.key),
          }"
          tabindex="-1"
          @click="toggleExpand(node, $event)"
        />
        <n-checkbox
          v-if="checkable"
          :checked="isChecked(node.key)"
          @click.stop
          @update:checked="toggleCheck(node)"
        />
        <span class="ot-label" :title="node.label">{{ node.label }}</span>
      </div>
      <OrgTree
        v-if="hasChildren(node) && isExpanded(node.key)"
        :data="node.children.map(c => ({ ...c, _depth: (node._depth || 0) + 1 }))"
        :selected-keys="selectedKeys"
        :expanded-keys="expandedKeys"
        :checkable="checkable"
        :checked-keys="checkedKeys"
        @update:selected-keys="emit('update:selectedKeys', $event)"
        @update:expanded-keys="emit('update:expandedKeys', $event)"
        @update:checked-keys="emit('update:checkedKeys', $event)"
      />
    </template>
  </div>
</template>

<style scoped>
.ot {
  width: 100%;
}
.ot-row {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 32px;
  min-height: 32px;
  padding-right: 8px;
  cursor: pointer;
  color: #1f1f1f;
  transition: background 100ms ease;
}
.ot-row:hover {
  background: #f7faff;
}
.ot-row.is-selected,
.ot-row.is-checked {
  background: #f0f7ff;
}
.ot-sw {
  flex: none;
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  position: relative;
}
.ot-sw.is-leaf {
  visibility: hidden;
  pointer-events: none;
}
/* 收起：右三角 ▶ */
.ot-sw:not(.is-leaf)::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 4px 0 4px 6px;
  border-color: transparent transparent transparent #1f1f1f;
  transform: translate(-40%, -50%);
}
/* 展开：下三角 ▼ */
.ot-sw.is-expanded:not(.is-leaf)::after {
  border-width: 6px 4px 0 4px;
  border-color: #1f1f1f transparent transparent transparent;
  transform: translate(-50%, -35%);
}
.ot-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 20px;
}
.ot-row :deep(.n-checkbox) {
  --n-size: 16px;
  --n-border-radius: 2px;
  --n-color-checked: #2d7bff;
  --n-border-checked: #2d7bff;
}
</style>
