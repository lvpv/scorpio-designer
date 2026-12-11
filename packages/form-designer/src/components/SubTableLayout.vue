<script setup lang="ts">
/**
 * 子表字段布局：设计态列拖入 + 预览态 Runtime（验证仓 FieldSubTableLayout）
 */
import { computed, inject, nextTick, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import type { FormFieldNode } from '@scorpio/designer-core'
import { SdIcon } from '@scorpio/designer-ui'
import {
  controlSortableBase,
  GROUP_GRID,
  GROUP_LAYOUT,
  GROUP_SHELF,
  isAllowedInSubTable,
  SORTABLE_FILTER,
} from '../dnd/sortablePresets'
import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror'
import {
  fieldIdFromSortableItem,
  hitValidDropZone,
  isShelfCloneEvent,
  isShelfList,
  setPendingShelfSelect,
  shouldIgnoreCanvasSelectClick,
  suppressCanvasSelectClick,
} from '../dnd/shelfDrop'
import { designerRuntimeKey } from '../runtime'
import {
  GRID_COL_DEFAULT_WIDTH,
  GRID_COL_WIDTH_BY_KEY,
  gridColStyle,
} from '../subtable/subTableColWidth'
import GridCellPreview from '../subtable/GridCellPreview.vue'
import SubTableRuntime from '../subtable/SubTableRuntime.vue'

const props = withDefaults(
  defineProps<{
    node: FormFieldNode
    designing?: boolean
  }>(),
  { designing: true },
)

const emit = defineEmits<{ select: [] }>()

const injected = inject(designerRuntimeKey)
if (!injected) throw new Error('[SubTableLayout] missing designerRuntime')
const runtime = injected

const designing = computed(() => props.designing !== false)
const compactLayout = computed(() => runtime.compactLayout?.value === true)
const subColumns = ref<FormFieldNode[]>([])
const gridScrollRef = ref<HTMLElement | null>(null)
const gridDragging = ref(false)
const activeSubColumnToolsStyle = ref<Record<string, string>>({ display: 'none' })

const activeSubColumn = computed(() => {
  if (!designing.value) return null
  return subColumns.value.find((col) => col.code === runtime.selectedCode.value) || null
})

const gridRowHeightPx = computed(() => {
  const mode = String(props.node.props?.rowHeight || 'common')
  if (mode === 'compact') return 72
  if (mode === 'medium') return 112
  return 92
})

const gridViewStyle = computed(() => ({
  '--grid-row-h': `${gridRowHeightPx.value}px`,
}))

const showGridCheck = computed(() => props.node.props?.showCheck !== false)
const showGridSeq = computed(() => props.node.props?.showSeq !== false)

/** 预览态：子表值写入 previewValues[子表码] = 行对象数组 */
const previewModel = computed(() => {
  if (designing.value) return []
  const raw = runtime.previewValues[props.node.code]
  return Array.isArray(raw) ? (raw as Record<string, unknown>[]) : []
})

function onPreviewModel(value: Record<string, unknown>[]) {
  if (designing.value) return
  runtime.setPreviewValue(props.node.code, value)
}

function updateActiveSubColumnTools() {
  const col = activeSubColumn.value
  const contentEl = gridScrollRef.value
  if (!col || !contentEl) {
    activeSubColumnToolsStyle.value = { display: 'none' }
    return
  }
  const colEl = contentEl.querySelector(`[data-field-id="${col.code}"]`) as HTMLElement | null
  if (!colEl) {
    activeSubColumnToolsStyle.value = { display: 'none' }
    return
  }
  const colRect = colEl.getBoundingClientRect()
  const contentRect = contentEl.getBoundingClientRect()
  activeSubColumnToolsStyle.value = {
    display: 'flex',
    left: `${colRect.right - contentRect.left - 56}px`,
    top: `${colRect.top - contentRect.top}px`,
  }
}

function onGridScroll() {
  updateActiveSubColumnTools()
}

function syncSubColumnsFromField() {
  const next = [...(props.node.children || [])]
  const same =
    next.length === subColumns.value.length &&
    next.every((col, index) => col?.code === subColumns.value[index]?.code)
  if (!same) subColumns.value = next
}

watch(
  () => props.node.children,
  () => syncSubColumnsFromField(),
  { immediate: true, deep: true },
)

watch(
  () => [runtime.selectedCode.value, subColumns.value.map((col) => col.code).join(',')],
  async () => {
    if (!designing.value) return
    await nextTick()
    updateActiveSubColumnTools()
  },
)

const gridGroup = {
  name: GROUP_GRID,
  pull: false,
  put: (_to: unknown, from: { options?: { group?: { name?: string } } }) => {
    const fromName = from?.options?.group?.name
    return fromName === GROUP_SHELF || fromName === GROUP_LAYOUT
  },
}

function onSubColumnsChange() {
  const allowed = (subColumns.value || []).filter((n) => isAllowedInSubTable(n.type))
  subColumns.value = allowed
  runtime.commitSubTableColumns(props.node.code, allowed)
  const last = allowed[allowed.length - 1]
  if (last) {
    setPendingShelfSelect(last.code)
    suppressCanvasSelectClick()
    runtime.select(last.code)
  }
  nextTick(() => updateActiveSubColumnTools())
}

function onSelectSubColumn(code: string) {
  if (shouldIgnoreCanvasSelectClick()) return
  runtime.select(code)
  nextTick(() => updateActiveSubColumnTools())
}

function clearTextSelection() {
  window.getSelection?.()?.removeAllRanges?.()
}

function onGridDragStart(evt: { from?: HTMLElement }) {
  clearTextSelection()
  gridDragging.value = true
  document.body.classList.add('sd-dnd-active')
  runtime.commitBefore()
  if (isShelfList(evt?.from)) document.body.dataset.sdShelfDrag = '1'
}

function onGridDragEnd(evt: unknown) {
  clearTextSelection()
  resetDragMirrorWidth()
  gridDragging.value = false
  document.body.classList.remove('sd-dnd-active')
  if (isShelfCloneEvent(evt as never) && !hitValidDropZone(evt as never)) {
    const addedId = fieldIdFromSortableItem((evt as { item?: HTMLElement }).item)
    if (addedId) runtime.discardField(addedId)
    syncSubColumnsFromField()
  }
  delete document.body.dataset.sdShelfDrag
  nextTick(() => updateActiveSubColumnTools())
}

function startColResize(event: PointerEvent, element: FormFieldNode) {
  if (!designing.value) return
  event.preventDefault()
  event.stopPropagation()
  const startX = event.clientX
  const startW =
    Number(element?.props?.columnWidth) ||
    GRID_COL_WIDTH_BY_KEY[element?.type] ||
    GRID_COL_DEFAULT_WIDTH
  runtime.select(element.code)
  const onMove = (ev: PointerEvent) => {
    const next = Math.min(640, Math.max(80, Math.round(startW + (ev.clientX - startX))))
    element.props ||= {}
    element.props.columnWidth = next
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    runtime.patchNode(element.code, { props: { ...element.props } })
    nextTick(() => updateActiveSubColumnTools())
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function cloneItem(item: FormFieldNode | { type?: string; code?: string }) {
  if (item && typeof item === 'object' && 'code' in item && item.code && 'type' in item && (item as FormFieldNode).label !== undefined) {
    return item as FormFieldNode
  }
  const type = (item as { type?: string })?.type
  if (!type) throw new Error('[SubTableLayout] clone missing type')
  return runtime.createFieldNode(type)
}
</script>

<template>
  <div
    class="subtable-wrap"
    :class="{ 'has-active-col': designing && subColumns.some((c) => c.code === runtime.selectedCode.value) }"
    @click.stop="emit('select')"
  >
    <SubTableRuntime
      v-if="!designing"
      :label="node.label || '子表'"
      :columns="subColumns"
      :show-check="showGridCheck"
      :show-seq="showGridSeq"
      :compact="compactLayout"
      :model-value="previewModel"
      @update:model-value="onPreviewModel"
    />
    <template v-else-if="compactLayout">
      <div class="subtable-label">{{ node.label || '子表' }}</div>
      <draggable
        v-model="subColumns"
        class="subtable-stack"
        item-key="code"
        :animation="controlSortableBase.animation"
        :ghost-class="'control__ghost'"
        :chosen-class="controlSortableBase.chosenClass"
        :drag-class="controlSortableBase.dragClass"
        :force-fallback="controlSortableBase.forceFallback"
        :fallback-class="controlSortableBase.fallbackClass"
        :fallback-tolerance="controlSortableBase.fallbackTolerance"
        :filter="SORTABLE_FILTER"
        :prevent-on-filter="true"
        :group="gridGroup"
        :clone="cloneItem"
        :move="syncDragMirrorWidth"
        :revert-on-spill="true"
        @start="onGridDragStart"
        @end="onGridDragEnd"
        @change="onSubColumnsChange"
      >
        <template #item="{ element }">
          <div
            class="subtable-stack__item"
            :class="{ active: element.code === runtime.selectedCode.value }"
            :data-field-id="element.code"
            :data-field-type="element.type"
            @click.stop="onSelectSubColumn(element.code)"
          >
            <div class="subtable-stack__item-head">
              <span class="subtable-stack__item-label">{{
                element.label || '未命名'
              }}</span>
              <div class="subtable-stack__item-tools">
                <button
                  type="button"
                  title="复制"
                  aria-label="复制"
                  @click.stop="runtime.duplicateField(element.code)"
                  @mousedown.stop
                  @pointerdown.stop
                >
                  <SdIcon name="copy" :size="13" />
                </button>
                <button
                  type="button"
                  class="danger"
                  title="删除"
                  aria-label="删除"
                  @click.stop="runtime.removeField(element.code)"
                  @mousedown.stop
                  @pointerdown.stop
                >
                  <SdIcon name="trash" :size="13" />
                </button>
              </div>
            </div>
            <div class="subtable-stack__item-body">
              <GridCellPreview :node="element" />
            </div>
          </div>
        </template>
      </draggable>
      <p v-if="!subColumns.length" class="subtable-stack__empty">
        从左侧拖拽来添加字段
      </p>
    </template>
    <template v-else>
      <div class="subtable-label">{{ node.label || '子表' }}</div>
      <div
        class="control-grid-view"
        :class="{
          'is-grid-dragging': gridDragging,
          'has-fixed-cols': showGridCheck || showGridSeq,
        }"
        :style="gridViewStyle"
      >
        <div v-if="showGridCheck || showGridSeq" class="grid-view__head">
          <div class="grid-view__fixed" aria-hidden="true">
            <div class="grid-view__fixed-row is-head">
              <div v-if="showGridCheck" class="grid-view__fixed-cell"><span class="grid-check" /></div>
              <div v-if="showGridSeq" class="grid-view__fixed-cell">序号</div>
            </div>
            <div class="grid-view__fixed-row is-body">
              <div v-if="showGridCheck" class="grid-view__fixed-cell"><span class="grid-check" /></div>
              <div v-if="showGridSeq" class="grid-view__fixed-cell">1</div>
            </div>
          </div>
        </div>
        <div ref="gridScrollRef" class="grid-view__content" @scroll="onGridScroll">
          <div
            v-if="activeSubColumn"
            class="grid-col__tools grid-col__tools--float"
            :style="activeSubColumnToolsStyle"
          >
            <button
              type="button"
              title="复制"
              aria-label="复制"
              @click.stop="runtime.duplicateField(activeSubColumn.code)"
              @mousedown.stop
              @pointerdown.stop
            >
              <SdIcon name="copy" :size="13" />
            </button>
            <button
              type="button"
              class="danger"
              title="删除"
              aria-label="删除"
              @click.stop="runtime.removeField(activeSubColumn.code)"
              @mousedown.stop
              @pointerdown.stop
            >
              <SdIcon name="trash" :size="13" />
            </button>
          </div>
          <div class="grid-view__scroll">
            <div class="grid-view__draggable-wrapper">
              <div class="grid-view__draggable-shell">
                <draggable
                  v-model="subColumns"
                  class="grid-view__draggable"
                  item-key="code"
                  :animation="controlSortableBase.animation"
                  :ghost-class="'control__ghost'"
                  :chosen-class="controlSortableBase.chosenClass"
                  :drag-class="controlSortableBase.dragClass"
                  :force-fallback="controlSortableBase.forceFallback"
                  :fallback-class="controlSortableBase.fallbackClass"
                  :fallback-tolerance="controlSortableBase.fallbackTolerance"
                  :filter="SORTABLE_FILTER"
                  :prevent-on-filter="true"
                  :group="gridGroup"
                  :clone="cloneItem"
                  :move="syncDragMirrorWidth"
                  :revert-on-spill="true"
                  @start="onGridDragStart"
                  @end="onGridDragEnd"
                  @change="onSubColumnsChange"
                >
                  <template #item="{ element }">
                    <div
                      class="grid-col"
                      :class="{ active: element.code === runtime.selectedCode.value }"
                      :data-field-id="element.code"
                      :data-field-type="element.type"
                      :style="gridColStyle(element)"
                      @click.stop="onSelectSubColumn(element.code)"
                    >
                      <div class="grid-col__title">{{ element.label || '未命名' }}</div>
                      <div class="grid-col__body">
                        <GridCellPreview :node="element" />
                      </div>
                      <span
                        class="grid-col__resize"
                        title="拖拽调整列宽"
                        @pointerdown.stop="startColResize($event, element)"
                        @mousedown.stop
                        @click.stop
                      />
                    </div>
                  </template>
                </draggable>
                <span class="grid-view__empty-tip">从左侧拖拽来添加字段</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>

.subtable-wrap {
  width: 100%;
  overflow: visible;
}
.subtable-wrap.has-active-col {
  padding-top: 2px;
}
.subtable-label {
  margin-bottom: 6px;
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 13px;
  font-weight: 560;
  line-height: 22px;
}
.subtable-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  min-height: 48px;
  box-sizing: border-box;
}
.subtable-stack__item {
  box-sizing: border-box;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  cursor: grab;
}
.subtable-stack__item:hover:not(.active) {
  background: var(--sd-color-field-hover, #f3f7ff);
}
.subtable-stack__item.active {
  border-color: var(--sd-color-field-border, #107fff);
  border-style: dashed;
  background: var(--sd-color-field-hover, #f3f7ff);
}
.subtable-stack__item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border-bottom: 1px solid var(--sd-color-border, #dfdfdf);
  background: var(--sd-color-surface, #fafbfc);
}
.subtable-stack__item-label {
  font-size: 13px;
  font-weight: 560;
  color: var(--sd-color-fg, #1f1f1f);
  line-height: 22px;
}
.subtable-stack__item-tools {
  display: inline-flex;
  gap: 2px;
}
.subtable-stack__item-tools button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--sd-color-muted, #646a73);
  cursor: pointer;
}
.subtable-stack__item-tools button:hover {
  background: var(--sd-color-surface-2, #eef0f3);
  color: var(--sd-color-fg, #1f1f1f);
}
.subtable-stack__item-tools button.danger:hover {
  color: var(--sd-color-danger, #f54a45);
}
.subtable-stack__item-body {
  padding: 8px;
  min-height: 40px;
}
.subtable-stack__empty {
  margin: 0;
  padding: 16px 8px;
  text-align: center;
  color: var(--sd-color-muted, #6d6d6d);
  font-size: 13px;
  border: 1px dashed var(--sd-color-border, #dfdfdf);
  border-radius: 4px;
}
.control-grid-view {
  --grid-row-h: 92px;
  --grid-head-pad: 10px;
  --grid-col-w: 180px;
  --grid-tip-pad: 250px;
  --grid-border: var(--sd-color-border, #dfdfdf);
  --grid-text: var(--sd-color-fg, #1f1f1f);
  position: relative;
  display: flex;
  width: 100%;
  margin-left: 0;
  overflow: visible;
  background: transparent;
}
.control-grid-view.has-fixed-cols {
  width: calc(100% - 104px);
  margin-left: 104px;
}
.grid-view__head {
  position: absolute;
  left: -104px;
  top: 0;
  z-index: 2;
  box-sizing: border-box;
  width: 104px;
  height: 100%;
  padding: var(--grid-head-pad) 0 0;
  background: transparent;
}
.grid-view__fixed {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: var(--grid-row-h);
  border: 1px solid var(--grid-border);
  /* 右边交给末格 border-right，避免与外框叠成双线 */
  border-right: 0;
  background: var(--sd-color-bg, #fff);
}
.grid-view__fixed-row {
  display: flex;
  flex-direction: row;
  width: 100%;
}
.grid-view__fixed-row.is-head {
  flex: 0 0 39px;
  height: 39px;
  background: var(--sd-color-surface, #fafbfc);
}
.grid-view__fixed-row.is-body {
  flex: 1 1 auto;
  min-height: 0;
}
.grid-view__fixed-cell {
  box-sizing: border-box;
  display: flex;
  flex: 1 1 52px;
  align-items: center;
  justify-content: center;
  width: 52px;
  border-right: 1px solid var(--grid-border);
  border-bottom: 1px solid var(--grid-border);
  color: var(--grid-text);
  font-size: 12px;
  font-weight: 400;
  line-height: 32px;
  text-align: center;
  user-select: none;
}
.grid-view__fixed-row.is-head .grid-view__fixed-cell {
  border-bottom: 1px solid var(--grid-border);
  line-height: 39px;
  background: var(--sd-color-surface, #fafbfc);
}
.grid-view__fixed-row.is-body .grid-view__fixed-cell {
  border-bottom: 0;
}
.grid-check {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 1px solid var(--sd-color-border, #c8cdd4);
  border-radius: 2px;
  background: var(--sd-color-bg, #fff);
  vertical-align: middle;
}
.grid-view__content {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  padding-top: var(--grid-head-pad);
  box-sizing: border-box;
  /* 氚云：滚动条在 content 上，92 行高不被 scrollbar 吃掉 */
  overflow-x: auto;
  overflow-y: hidden;
}
.control-grid-view.is-grid-dragging .grid-view__content {
  overflow-x: hidden;
}
.grid-view__scroll {
  height: var(--grid-row-h);
  overflow: visible;
}
.grid-view__draggable-wrapper {
  width: 100%;
  height: 100%;
}
/* 外框画在 shell：子列白底不会盖掉上下边 */
.grid-view__draggable-shell {
  position: relative;
  display: inline-block;
  vertical-align: top;
  box-sizing: border-box;
  height: var(--grid-row-h);
  min-width: var(--grid-tip-pad);
  border: 1px solid var(--grid-border);
  border-left: 0;
  background: var(--sd-color-bg, #fff);
}
.grid-view__draggable {
  position: relative;
  display: inline-flex;
  flex-wrap: nowrap;
  justify-content: flex-start;
  align-items: stretch;
  box-sizing: border-box;
  height: 100%;
  min-height: 100%;
  padding-right: var(--grid-tip-pad);
  background: var(--sd-color-bg, #fff);
}
.grid-view__empty-tip {
  position: absolute;
  right: 54px;
  top: 50%;
  z-index: 0;
  transform: translateY(-50%);
  color: var(--sd-color-muted, #6d6d6d);
  font-size: 13px;
  line-height: 20px;
  pointer-events: none;
  white-space: nowrap;
}
.grid-col {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  flex: 0 0 var(--grid-col-w);
  width: var(--grid-col-w);
  height: 100%;
  border-top: 0;
  border-bottom: 0;
  border-left: 0;
  border-right: 1px solid var(--grid-border);
  background: var(--sd-color-bg, #fff);
  cursor: grab;
}
.grid-col:hover:not(.active) {
  background: var(--sd-color-field-hover, #f3f7ff);
}
.grid-col.active {
  z-index: 4;
  border: 1px dashed var(--sd-color-field-border, #107fff);
  background: var(--sd-color-field-hover, #f3f7ff);
}
.grid-col__resize {
  position: absolute;
  top: 0;
  right: -3px;
  z-index: 5;
  width: 6px;
  height: 100%;
  cursor: col-resize;
}
.grid-col__resize:hover,
.grid-col.active .grid-col__resize {
  background: rgba(16, 127, 255, 0.35);
}
.grid-col__tools {
  display: flex;
  overflow: hidden;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 2px 8px rgba(31, 35, 41, 0.12);
}
.grid-col__tools--float {
  position: absolute;
  z-index: 8;
  transform: translateY(-50%);
  pointer-events: auto;
}
.grid-col__tools button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 24px;
  padding: 0;
  border: 0;
  border-left: 1px solid var(--sd-color-border, #dfdfdf);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-muted, #8f959e);
  cursor: pointer;
}
.grid-col__tools button:first-child { border-left: 0; }
.grid-col__tools button:hover {
  background: var(--sd-color-primary-soft, #f3f7ff);
  color: var(--sd-color-primary, #107fff);
}
.grid-col__tools button.danger { color: var(--sd-color-danger, #ff5f5f); }
.grid-col__tools button.danger:hover {
  background: var(--sd-color-danger-soft, #fff1f0);
  color: var(--sd-color-danger, #ff5f5f);
}
.grid-col__title {
  box-sizing: border-box;
  height: 39px;
  padding: 0 8px;
  border-bottom: 1px solid var(--sd-color-border, #dfdfdf);
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 13px;
  font-weight: 400;
  line-height: 39px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: var(--sd-color-surface, #fafbfc);
}
.grid-col.active .grid-col__title {
  background: var(--sd-color-field-hover, #f3f7ff);
}
.grid-col__body {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100% - 39px);
  padding: 7px 8px;
  background: inherit;
  overflow: hidden;
}
.grid-col__body :deep(.grid-cell) {
  width: 100%;
}
/* 子表 ghost：对齐氚云 248px；拖拽中父级 overflow hidden 防底栏闪现 */
.grid-view__draggable :deep(.control__ghost) {
  flex: 0 0 248px;
  width: 248px;
  min-height: 92px;
  padding: 0;
  margin: 0;
  background-color: var(--sd-color-field-hover, #f3f7ff);
  opacity: 0.2;
  border: 0 !important;
}

</style>
