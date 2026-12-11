<script setup lang="ts">
/**
 * 一行多列：对标验证仓 FieldColumnLayout（每次 change 就地 commit）
 */
import { computed, inject, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  childrenToSlots,
  normalizeColumnCount,
  parseRatio,
} from '../layout/columnLayout'
import {
  controlSortableBase,
  fieldTypeFromDragEl,
  GROUP_LAYOUT,
  isAllowedInLayout,
  SORTABLE_FILTER,
} from '../dnd/sortablePresets'
import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror'
import {
  fieldIdFromSortableItem,
  hitValidDropZone,
  isShelfCloneEvent,
  isShelfList,
  setPendingShelfSelect,
  suppressCanvasSelectClick,
} from '../dnd/shelfDrop'
import { designerRuntimeKey } from '../runtime'
import CanvasField from './CanvasField.vue'
import { SdIcon } from '@scorpio/designer-ui'

const props = defineProps<{
  node: FormFieldNode
  designing?: boolean
}>()

const injected = inject(designerRuntimeKey)
if (!injected) throw new Error('[ColumnSlots] missing designerRuntime')
const runtime = injected

const designing = computed(() => props.designing !== false)
const compactLayout = computed(() => runtime.compactLayout?.value === true)
const columnCount = computed(() =>
  normalizeColumnCount(props.node.props?.columns),
)
const colMeta = computed(() =>
  parseRatio(props.node.props?.ratio, columnCount.value),
)
const slotLists = ref<FormFieldNode[][]>([])

function syncSlotsFromField() {
  if (document.body.classList.contains('sd-dnd-active')) return

  const next = childrenToSlots(props.node.children, columnCount.value)
  const sameStructure =
    next.length === slotLists.value.length &&
    next.every(
      (slot, index) =>
        (slot[0]?.code || '') === (slotLists.value[index]?.[0]?.code || ''),
    )

  if (!sameStructure) {
    slotLists.value = next
    return
  }

  let changed = false
  const refreshed = next.map((slot, index) => {
    const n = slot[0]
    const cur = slotLists.value[index]
    if (!n) {
      if (cur?.length) {
        changed = true
        return [] as FormFieldNode[]
      }
      return cur || []
    }
    if (cur?.[0] === n) return cur
    changed = true
    return [n]
  })
  if (changed) slotLists.value = refreshed
}

watch(
  () =>
    [
      props.node.children,
      props.node.props?.columns,
      props.node.props?.ratio,
    ] as const,
  () => syncSlotsFromField(),
  { immediate: true, deep: true },
)

function layoutGroup(col: number) {
  return {
    name: GROUP_LAYOUT,
    pull: true,
    put: (
      _to: unknown,
      _from: unknown,
      dragEl?: HTMLElement,
    ) => {
      if ((slotLists.value[col]?.length ?? 0) >= 1) return false
      const type = fieldTypeFromDragEl(dragEl)
      if (!type) return true
      return isAllowedInLayout(type)
    },
  }
}

function onSlotChange(col: number) {
  const slot = slotLists.value[col] || []
  const allowed = slot
    .filter((n) => isAllowedInLayout(n.type))
    .slice(0, 1)
  const rejected = slot.filter((n) => !isAllowedInLayout(n.type))
  slotLists.value[col] = allowed
  runtime.commitColumnSlots(
    props.node.code,
    slotLists.value.map((list, index) =>
      index === col ? allowed : list || [],
    ),
  )
  if (rejected.length) runtime.rescueFieldsToRoot(rejected)
  if (!allowed[0]) return
  setPendingShelfSelect(allowed[0].code)
  suppressCanvasSelectClick()
  runtime.select(allowed[0].code)
}

function canSwap(col: number) {
  return !!(slotLists.value[col]?.[0] || slotLists.value[col + 1]?.[0])
}

function swapWithNext(col: number) {
  if (!canSwap(col)) return
  runtime.swapAdjacentColumns(props.node.code, col)
  syncSlotsFromField()
}

function blockSortableStart(event: Event) {
  event.stopPropagation()
}

function clearTextSelection() {
  window.getSelection?.()?.removeAllRanges?.()
}

function onColumnDragStart(evt: { from?: Element }) {
  clearTextSelection()
  document.body.classList.add('sd-dnd-active')
  runtime.commitBefore()
  if (isShelfList(evt?.from)) document.body.dataset.sdShelfDrag = '1'
}

function onColumnDragEnd(evt: {
  from?: Element
  pullMode?: string | boolean
  originalEvent?: { clientX?: number; clientY?: number }
  item?: Element
  to?: Element
}) {
  clearTextSelection()
  resetDragMirrorWidth()
  document.body.classList.remove('sd-dnd-active')
  if (isShelfCloneEvent(evt) && !hitValidDropZone(evt)) {
    const addedId = fieldIdFromSortableItem(evt.item)
    if (addedId) runtime.discardField(addedId)
  }
  syncSlotsFromField()
  delete document.body.dataset.sdShelfDrag
}

function cloneItem(item: FormFieldNode | { type?: string; code?: string }) {
  if (item && 'code' in item && item.code && 'type' in item && item.type) {
    return item as FormFieldNode
  }
  const type = (item as { type?: string })?.type
  if (!type) throw new Error('[ColumnSlots] clone missing type')
  return runtime.createFieldNode(type)
}

const hasAnyChild = computed(() =>
  slotLists.value.some((slot) => (slot?.length ?? 0) > 0),
)
</script>

<template>
  <div
    v-if="designing || hasAnyChild"
    class="control-form-layout"
    :class="{ 'is-compact': compactLayout }"
  >
    <div
      v-for="(meta, col) in colMeta"
      :key="meta.key"
      class="control-layout__content"
      :style="
        compactLayout
          ? { flex: '1 1 auto', width: '100%' }
          : { flex: meta.flex, width: meta.width }
      "
    >
      <draggable
        v-if="designing"
        v-model="slotLists[col]"
        class="control-layout__draggable"
        :class="{ empty: !slotLists[col]?.length }"
        item-key="code"
        :animation="controlSortableBase.animation"
        :ghost-class="controlSortableBase.ghostClass"
        :chosen-class="controlSortableBase.chosenClass"
        :drag-class="controlSortableBase.dragClass"
        :force-fallback="controlSortableBase.forceFallback"
        :fallback-class="controlSortableBase.fallbackClass"
        :fallback-tolerance="controlSortableBase.fallbackTolerance"
        :empty-insert-threshold="controlSortableBase.emptyInsertThreshold"
        :filter="SORTABLE_FILTER"
        :prevent-on-filter="true"
        :group="layoutGroup(col)"
        :clone="cloneItem"
        :move="syncDragMirrorWidth"
        :revert-on-spill="true"
        @start="onColumnDragStart"
        @end="onColumnDragEnd"
        @change="onSlotChange(col)"
      >
        <template #item="{ element }">
          <CanvasField
            :node="element"
            :designing="designing"
            @select="runtime.select"
            @remove="runtime.removeField"
            @duplicate="runtime.duplicateField"
          />
        </template>
      </draggable>
      <div
        v-else
        class="control-layout__draggable"
        :class="{ 'is-runtime-empty': !slotLists[col]?.length }"
      >
        <CanvasField
          v-for="child in slotLists[col]"
          :key="child.code"
          :node="child"
          :designing="false"
        />
      </div>
      <button
        v-if="designing && !compactLayout && col < colMeta.length - 1"
        type="button"
        class="btn-change"
        title="点击交换位置"
        :disabled="!canSwap(col)"
        @click.stop="swapWithNext(col)"
        @mousedown.stop.prevent="blockSortableStart"
        @pointerdown.stop="blockSortableStart"
      >
        <SdIcon name="swap" :size="14" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.control-form-layout {
  display: flex;
  /* 各列顶对齐，保证同行控件起点在同一水平线 */
  align-items: flex-start;
  justify-content: flex-start;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  gap: 12px;
  /* 壳层不再额外 padding，行距交给子字段自身与表单 --sd-sheet-gap */
  padding: 0;
  box-sizing: border-box;
}
.control-form-layout.is-compact {
  flex-direction: column;
  align-items: stretch;
  /* 与表单纸 row-gap 一致，避免堆叠后列内更密、列间更疏 */
  gap: var(--sd-sheet-gap, 4px);
}
.control-layout__content {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.control-layout__draggable {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 78px;
  height: auto;
  max-width: 100%;
  box-sizing: border-box;
  border-radius: 2px;
  transition: background-color 120ms ease;
}
/* 仅空槽悬停高亮；有子字段时由子 .sd-canvas-field 自己高亮 */
.control-layout__draggable.empty:hover {
  background: var(--sd-color-field-hover, #e8f3ff);
}
.control-layout__draggable.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 78px;
  color: var(--sd-color-muted, #8f959e);
  font-size: 13px;
}

/*
 * 同行字段水平对齐（氚云）：
 * 标签区固定一行高度，避免副标题/换行把某一列控件顶下去
 */
.control-form-layout :deep(.sd-canvas-field) {
  display: flex;
  flex-direction: column;
  width: 100%;
  /* 多列内去掉参差的上下边距差，统一水平起点 */
  margin: 0;
}
.control-form-layout :deep(.sd-canvas-field__box) {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
}
.control-form-layout :deep(.sd-field) {
  width: 100%;
  min-width: 0;
}
.control-form-layout :deep(.sd-field__label) {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  /* 标题一行 + 与控件间距；副标题超出时再长，多数同行仍齐 */
  min-height: calc(
    var(--sd-font-size-sm, 13px) * var(--sd-label-line-height, 1.4) +
      var(--sd-label-control-gap, 6px)
  );
  box-sizing: border-box;
}
.control-form-layout :deep(.sd-field__title-row) {
  min-height: calc(
    var(--sd-font-size-sm, 13px) * var(--sd-label-line-height, 1.4)
  );
}
.control-form-layout :deep(.sd-field__main) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.control-layout__draggable.empty::after {
  content: '从左侧拖拽来添加字段';
  pointer-events: none;
}
.control-layout__draggable.is-runtime-empty {
  min-height: 0;
  height: 0;
  overflow: hidden;
}
.control-layout__draggable.is-runtime-empty::after {
  content: none;
}
.btn-change {
  position: absolute;
  top: 50%;
  right: -13px;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--sd-color-primary, #107fff);
  color: var(--sd-color-primary-fg, #fff);
  cursor: pointer;
  transform: translateY(-50%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms ease;
}
.control-form-layout:hover .btn-change:not(:disabled) {
  opacity: 1;
  pointer-events: auto;
}
.btn-change:disabled {
  opacity: 0;
  cursor: default;
}
</style>
