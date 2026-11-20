<script setup>
/**
 * 一行多列布局：递归字段由 formRuntime.CanvasField 注入，避免与 CanvasField 循环依赖。
 */
import { computed, inject, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import {
  childrenToSlots,
  normalizeColumnCount,
  parseRatio,
} from './columnLayout.js'
import {
  controlSortableBase,
  GROUP_LAYOUT,
  SORTABLE_FILTER,
} from '../dnd/sortablePresets.js'
import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
import {
  fieldIdFromSortableItem,
  hitValidDropZone,
  isShelfCloneEvent,
  isShelfList,
} from '../dnd/shelfDrop.js'
import { resolveAllowInColumn } from '../dnd/placementFromKey.js'
import { designerKey, formRuntimeKey, registryKey } from '@forge/designer-core'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: true },
})

const designer = inject(designerKey)
const registry = inject(registryKey, null)
const formRuntime = inject(formRuntimeKey, {})
const CanvasField = computed(() => formRuntime?.CanvasField)
const Icon = computed(() => formRuntime?.Icon)

function isAllowedInColumn(field) {
  return resolveAllowInColumn(field, registry)
}

const columnCount = computed(() => normalizeColumnCount(props.field.props?.columns))
const colMeta = computed(() => parseRatio(props.field.props?.ratio, columnCount.value))
const slotLists = ref([])

function syncSlotsFromField() {
  const next = childrenToSlots(props.field.children, columnCount.value)
  const same = next.length === slotLists.value.length
    && next.every((slot, index) => (slot[0]?.id || '') === (slotLists.value[index]?.[0]?.id || ''))
  if (!same)
    slotLists.value = next
}

watch(
  () => [props.field.children, props.field.props?.columns, props.field.props?.ratio],
  () => syncSlotsFromField(),
  { immediate: true, deep: true },
)

function layoutGroup(col) {
  return {
    name: GROUP_LAYOUT,
    pull: true,
    put: () => {
      if (slotLists.value[col]?.length >= 1)
        return false
      return true
    },
  }
}

function onSlotChange(col) {
  const slot = slotLists.value[col] || []
  const allowed = slot.filter(isAllowedInColumn).slice(0, 1)
  slotLists.value[col] = allowed
  designer.commitColumnSlots(props.field.id, slotLists.value.map((list, index) => (
    index === col ? allowed : (slotLists.value[index] || [])
  )))
  if (allowed[0] && !document.body.dataset.forgeShelfDrag)
    designer.selectField(allowed[0].id)
}

function swapWithNext(col) {
  designer.swapAdjacentColumns(props.field.id, col)
  syncSlotsFromField()
}

function canSwap(col) {
  return !!(slotLists.value[col]?.[0] || slotLists.value[col + 1]?.[0])
}

function blockSortableStart(event) {
  event.stopPropagation()
}

function clearTextSelection() {
  window.getSelection?.()?.removeAllRanges?.()
}

function onColumnDragStart(evt) {
  clearTextSelection()
  document.body.classList.add('forge-dnd-active')
  designer.commitBefore()
  if (isShelfList(evt?.from))
    document.body.dataset.forgeShelfDrag = '1'
}

function onColumnDragEnd(evt) {
  clearTextSelection()
  resetDragMirrorWidth()
  document.body.classList.remove('forge-dnd-active')
  if (isShelfCloneEvent(evt) && !hitValidDropZone(evt)) {
    const addedId = fieldIdFromSortableItem(evt.item)
    if (addedId)
      designer.discardField(addedId)
    syncSlotsFromField()
  }
  delete document.body.dataset.forgeShelfDrag
}
</script>

<template>
  <div class="control-form-layout">
    <div
      v-for="(meta, col) in colMeta"
      :key="meta.key"
      class="control-layout__content"
      :style="{ flex: meta.flex, width: meta.width }"
    >
      <draggable
        v-if="designing && CanvasField"
        v-model="slotLists[col]"
        class="control-layout__draggable"
        :class="{ empty: !slotLists[col]?.length }"
        item-key="id"
        :animation="controlSortableBase.animation"
        :ghost-class="controlSortableBase.ghostClass"
        :chosen-class="controlSortableBase.chosenClass"
        :drag-class="controlSortableBase.dragClass"
        :force-fallback="controlSortableBase.forceFallback"
        :fallback-class="controlSortableBase.fallbackClass"
        :fallback-tolerance="controlSortableBase.fallbackTolerance"
        :filter="SORTABLE_FILTER"
        :prevent-on-filter="true"
        :group="layoutGroup(col)"
        :move="syncDragMirrorWidth"
        :revert-on-spill="true"
        @start="onColumnDragStart"
        @end="onColumnDragEnd"
        @change="onSlotChange(col)"
      >
        <template #item="{ element }">
          <component
            :is="CanvasField"
            :field="element"
            :active="element.id === designer.state.selectedId"
            :designing="designing"
            @select="designer.selectField(element.id)"
            @remove="designer.removeField(element.id)"
            @duplicate="designer.selectField(element.id); designer.duplicateSelected()"
          />
        </template>
      </draggable>
      <div v-else-if="CanvasField" class="control-layout__draggable" :class="{ empty: !slotLists[col]?.length }">
        <component
          :is="CanvasField"
          v-for="child in slotLists[col]"
          :key="child.id"
          :field="child"
          :active="false"
          :designing="false"
        />
      </div>
      <button
        v-if="designing && col < colMeta.length - 1"
        type="button"
        class="btn-change"
        title="点击交换位置"
        :disabled="!canSwap(col)"
        @click.stop="swapWithNext(col)"
        @mousedown.stop.prevent="blockSortableStart"
        @pointerdown.stop="blockSortableStart"
      >
        <component :is="Icon" v-if="Icon" name="swap" :size="14" />
        <span v-else aria-hidden="true">⇄</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.control-form-layout {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  gap: 12px;
  padding: 4px 0;
}
.control-layout__content {
  position: relative;
  min-width: 0;
}
.control-layout__draggable {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 78px;
}
.control-layout__draggable:hover {
  background: #f3f7ff;
}
.control-layout__draggable.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 78px;
  text-align: center;
  font-size: 14px;
  color: var(--text-tertiary);
}
.control-layout__draggable.empty::after {
  content: '从左侧拖拽来添加字段';
  position: absolute;
  color: var(--text-tertiary);
  pointer-events: none;
}
.control-layout__draggable :deep(.control__ghost) {
  opacity: 0.2;
}
.btn-change {
  visibility: hidden;
  position: absolute;
  top: calc(22px + 18px);
  right: -19px;
  z-index: 12;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  transform: translateY(-50%);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(45, 123, 255, 0.28);
}
.btn-change:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.control-form-layout:hover .btn-change {
  visibility: visible;
}
</style>
