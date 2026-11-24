<script setup lang="ts">
/**
 * 内置组织树（可被宿主 OrgTree 组件覆盖）
 * 支持勾选（部门参与者）/ 单选（人员 Tab 左侧筛选）
 */
import { computed, ref, watch } from 'vue'
import type { OrgTreeNode } from './orgUtils'

defineOptions({ name: 'OrgTreeView' })

const props = withDefaults(
  defineProps<{
    data?: OrgTreeNode[]
    checkable?: boolean
    checkedKeys?: string[]
    selectedKeys?: string[]
    expandedKeys?: string[]
  }>(),
  {
    data: () => [],
    checkable: false,
    checkedKeys: () => [],
    selectedKeys: () => [],
    expandedKeys: () => [],
  },
)

const emit = defineEmits<{
  'update:checkedKeys': [keys: string[]]
  'update:selectedKeys': [keys: string[]]
  'update:expandedKeys': [keys: string[]]
}>()

const localExpanded = ref<string[]>([...props.expandedKeys])

watch(
  () => props.expandedKeys,
  (keys) => {
    localExpanded.value = [...(keys || [])]
  },
)

const checkedSet = computed(() => new Set(props.checkedKeys || []))
const selectedSet = computed(() => new Set(props.selectedKeys || []))

function isExpanded(key: string) {
  return localExpanded.value.includes(key)
}

function toggleExpand(key: string) {
  const set = new Set(localExpanded.value)
  if (set.has(key)) set.delete(key)
  else set.add(key)
  localExpanded.value = [...set]
  emit('update:expandedKeys', localExpanded.value)
}

function toggleCheck(key: string) {
  const set = new Set(props.checkedKeys || [])
  if (set.has(key)) set.delete(key)
  else set.add(key)
  emit('update:checkedKeys', [...set])
}

function selectNode(key: string) {
  emit('update:selectedKeys', [key])
}
</script>

<template>
  <ul class="ot" role="tree">
    <li
      v-for="node in data"
      :key="node.key"
      class="ot-item"
      role="treeitem"
      :aria-expanded="node.children?.length ? isExpanded(node.key) : undefined"
    >
      <div
        class="ot-row"
        :class="{
          'is-checked': checkedSet.has(node.key),
          'is-selected': selectedSet.has(node.key),
        }"
      >
        <button
          v-if="node.children?.length"
          type="button"
          class="ot-caret"
          :aria-label="isExpanded(node.key) ? '折叠' : '展开'"
          @click.stop="toggleExpand(node.key)"
        >
          {{ isExpanded(node.key) ? '▾' : '▸' }}
        </button>
        <span v-else class="ot-caret ot-caret--leaf" />
        <button
          v-if="checkable"
          type="button"
          class="ot-box"
          :class="{ on: checkedSet.has(node.key) }"
          @click.stop="toggleCheck(node.key)"
        />
        <button
          type="button"
          class="ot-label"
          @click="checkable ? toggleCheck(node.key) : selectNode(node.key)"
        >
          {{ node.label }}
        </button>
      </div>
      <OrgTreeView
        v-if="node.children?.length && isExpanded(node.key)"
        :data="node.children"
        :checkable="checkable"
        :checked-keys="checkedKeys"
        :selected-keys="selectedKeys"
        :expanded-keys="localExpanded"
        @update:checked-keys="emit('update:checkedKeys', $event)"
        @update:selected-keys="emit('update:selectedKeys', $event)"
        @update:expanded-keys="
          localExpanded = $event;
          emit('update:expandedKeys', $event)
        "
      />
    </li>
  </ul>
</template>

<style scoped>
.ot {
  list-style: none;
  margin: 0;
  padding: 4px 0 4px 8px;
}
.ot-item > .ot {
  padding-left: 16px;
}
.ot-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 28px;
  padding: 0 6px;
  border-radius: 4px;
}
.ot-row:hover {
  background: #f5f6f7;
}
.ot-row.is-selected,
.ot-row.is-checked {
  background: #e8f1ff;
}
.ot-caret {
  flex: none;
  width: 16px;
  height: 20px;
  border: 0;
  padding: 0;
  background: transparent;
  color: #8f959e;
  font-size: 10px;
  line-height: 20px;
  cursor: pointer;
}
.ot-caret--leaf {
  display: inline-block;
}
.ot-box {
  flex: none;
  width: 14px;
  height: 14px;
  border: 1px solid #c9cdd4;
  border-radius: 2px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
  padding: 0;
}
.ot-box.on {
  border-color: #2d7bff;
  background: #2d7bff;
  box-shadow: inset 0 0 0 2px #fff;
}
.ot-label {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  text-align: left;
  font: 13px/1.3 inherit;
  color: #1f2329;
  cursor: pointer;
  padding: 4px 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
