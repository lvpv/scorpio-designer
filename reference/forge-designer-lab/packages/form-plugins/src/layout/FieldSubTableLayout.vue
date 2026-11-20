<script setup>
/**
 * 子表字段布局：设计态列拖入 + 预览态 Runtime
 */
import { computed, inject, nextTick, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import { designerKey, formRuntimeKey, registryKey } from '@forge/designer-core'
import {
  controlSortableBase,
  GROUP_GRID,
  GROUP_LAYOUT,
  GROUP_SHELF,
  SORTABLE_FILTER,
} from '../dnd/sortablePresets.js'
import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
import {
  fieldIdFromSortableItem,
  hitValidDropZone,
  isShelfCloneEvent,
  isShelfList,
} from '../dnd/shelfDrop.js'
import { resolveAllowInSubTable } from '../dnd/placementFromKey.js'
import {
  GRID_COL_DEFAULT_WIDTH,
  GRID_COL_WIDTH_BY_KEY,
  gridColStyle,
} from '../subtable/subTableColWidth.js'
import GridCellPreview from '../subtable/GridCellPreview.vue'
import SubTableRuntime from '../subtable/SubTableRuntime.vue'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: true },
})

const emit = defineEmits(['select'])

const designer = inject(designerKey)
const registry = inject(registryKey, null)
const formRuntime = inject(formRuntimeKey, {})
const Icon = computed(() => formRuntime?.Icon)

function isAllowedInSubTable(field) {
  return resolveAllowInSubTable(field, registry)
}

const subColumns = ref([])
const gridScrollRef = ref(null)
const gridDragging = ref(false)
const activeSubColumnToolsStyle = ref({ display: 'none' })

const activeSubColumn = computed(() => {
  if (!props.designing)
    return null
  return subColumns.value.find(col => col.id === designer.state.selectedId) || null
})

const gridRowHeightPx = computed(() => {
  const mode = props.field.props?.rowHeight || 'common'
  if (mode === 'compact')
    return 72
  if (mode === 'medium')
    return 112
  return 92
})

const gridViewStyle = computed(() => ({
  '--grid-row-h': `${gridRowHeightPx.value}px`,
}))

const showGridCheck = computed(() => props.field.props?.showCheck !== false)
const showGridSeq = computed(() => props.field.props?.showSeq !== false)

function updateActiveSubColumnTools() {
  const col = activeSubColumn.value
  const contentEl = gridScrollRef.value
  if (!col || !contentEl) {
    activeSubColumnToolsStyle.value = { display: 'none' }
    return
  }
  const colEl = contentEl.querySelector(`[data-field-id="${col.id}"]`)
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
  const next = [...(props.field.children || [])]
  const same = next.length === subColumns.value.length
    && next.every((col, index) => col?.id === subColumns.value[index]?.id)
  if (!same)
    subColumns.value = next
}

watch(
  () => props.field.children,
  () => syncSubColumnsFromField(),
  { immediate: true, deep: true },
)

watch(
  () => [designer.state.selectedId, subColumns.value.map(col => col.id).join(',')],
  async () => {
    if (!props.designing)
      return
    await nextTick()
    updateActiveSubColumnTools()
  },
)

const gridGroup = {
  name: GROUP_GRID,
  pull: false,
  put: (to, from) => {
    const fromName = from?.options?.group?.name
    return fromName === GROUP_SHELF || fromName === GROUP_LAYOUT || fromName === 'default-designer'
  },
}

function onSubColumnsChange() {
  const allowed = (subColumns.value || []).filter(isAllowedInSubTable)
  subColumns.value = allowed
  designer.commitSubTableColumns(props.field.id, allowed)
  const last = allowed[allowed.length - 1]
  if (last && !document.body.dataset.forgeShelfDrag)
    designer.selectField(last.id)
  nextTick(() => updateActiveSubColumnTools())
}

function onSelectSubColumn(id) {
  designer.selectField(id)
  nextTick(() => updateActiveSubColumnTools())
}

function clearTextSelection() {
  window.getSelection?.()?.removeAllRanges?.()
}

function onGridDragStart(evt) {
  clearTextSelection()
  gridDragging.value = true
  document.body.classList.add('forge-dnd-active')
  designer.commitBefore()
  if (isShelfList(evt?.from))
    document.body.dataset.forgeShelfDrag = '1'
}

function onGridDragEnd(evt) {
  clearTextSelection()
  resetDragMirrorWidth()
  gridDragging.value = false
  document.body.classList.remove('forge-dnd-active')
  if (isShelfCloneEvent(evt) && !hitValidDropZone(evt)) {
    const addedId = fieldIdFromSortableItem(evt.item)
    if (addedId)
      designer.discardField(addedId)
    syncSubColumnsFromField()
  }
  delete document.body.dataset.forgeShelfDrag
  nextTick(() => updateActiveSubColumnTools())
}

function startColResize(event, element) {
  if (!props.designing)
    return
  event.preventDefault()
  event.stopPropagation()
  const startX = event.clientX
  const startW = Number(element?.props?.columnWidth)
    || GRID_COL_WIDTH_BY_KEY[element?.componentKey]
    || GRID_COL_DEFAULT_WIDTH
  designer.selectField(element.id)
  const onMove = (ev) => {
    const next = Math.min(640, Math.max(80, Math.round(startW + (ev.clientX - startX))))
    element.props ||= {}
    element.props.columnWidth = next
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    nextTick(() => updateActiveSubColumnTools())
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}
</script>

<template>
  <div
    class="subtable-wrap"
    :class="{ 'has-active-col': designing && subColumns.some(c => c.id === designer.state.selectedId) }"
    @click.stop="emit('select')"
  >
    <SubTableRuntime
      v-if="!designing"
      :label="field.label || '子表'"
      :columns="subColumns"
      :show-check="showGridCheck"
      :show-seq="showGridSeq"
    />
    <template v-else>
      <div class="subtable-label">{{ field.label || '子表' }}</div>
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
        <div
          ref="gridScrollRef"
          class="grid-view__content"
          @scroll="onGridScroll"
        >
          <div
            v-if="activeSubColumn"
            class="grid-col__tools grid-col__tools--float"
            :style="activeSubColumnToolsStyle"
          >
            <button
              type="button"
              title="复制"
              aria-label="复制"
              @click.stop="designer.selectField(activeSubColumn.id); designer.duplicateSelected()"
              @mousedown.stop
              @pointerdown.stop
            >
              <component :is="Icon" v-if="Icon" name="copy" :size="13" />
            </button>
            <button
              type="button"
              class="danger"
              title="删除"
              aria-label="删除"
              @click.stop="designer.removeField(activeSubColumn.id)"
              @mousedown.stop
              @pointerdown.stop
            >
              <component :is="Icon" v-if="Icon" name="trash" :size="13" />
            </button>
          </div>
          <div class="grid-view__scroll">
            <div class="grid-view__draggable-wrapper">
              <div class="grid-view__draggable-shell">
                <draggable
                  v-model="subColumns"
                  class="grid-view__draggable"
                  item-key="id"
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
                  :move="syncDragMirrorWidth"
                  :revert-on-spill="true"
                  @start="onGridDragStart"
                  @end="onGridDragEnd"
                  @change="onSubColumnsChange"
                >
                  <template #item="{ element }">
                    <div
                      class="grid-col"
                      :class="{ active: element.id === designer.state.selectedId }"
                      :data-field-id="element.id"
                      :style="gridColStyle(element)"
                      @click.stop="onSelectSubColumn(element.id)"
                    >
                      <div class="grid-col__title">{{ element.label || '未命名' }}</div>
                      <div class="grid-col__body">
                        <GridCellPreview :field="element" />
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
  color: var(--text);
  font-size: 13px;
  font-weight: 560;
  line-height: 22px;
}
.control-grid-view {
  --grid-row-h: 92px;
  --grid-head-pad: 10px;
  --grid-col-w: 180px;
  --grid-tip-pad: 250px;
  --grid-border: #dfdfdf;
  --grid-text: #1f1f1f;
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
  background: #fff;
}
.grid-view__fixed-row {
  display: flex;
  flex-direction: row;
  width: 100%;
}
.grid-view__fixed-row.is-head {
  flex: 0 0 39px;
  height: 39px;
  background: #fafbfc;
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
  background: #fafbfc;
}
.grid-view__fixed-row.is-body .grid-view__fixed-cell {
  border-bottom: 0;
}
.grid-check {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 1px solid #c8cdd4;
  border-radius: 2px;
  background: #fff;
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
  background: #fff;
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
  background: #fff;
}
.grid-view__empty-tip {
  position: absolute;
  right: 54px;
  top: 50%;
  z-index: 0;
  transform: translateY(-50%);
  color: #6d6d6d;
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
  background: #fff;
  cursor: grab;
}
.grid-col:hover:not(.active) {
  background: #f3f7ff;
}
.grid-col.active {
  z-index: 4;
  border: 1px dashed #107fff;
  background: #f3f7ff;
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
  border: 1px solid var(--line);
  border-radius: 4px;
  background: #fff;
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
  border-left: 1px solid var(--line);
  background: #fff;
  color: var(--text-secondary);
  cursor: pointer;
}
.grid-col__tools button:first-child { border-left: 0; }
.grid-col__tools button:hover {
  background: var(--accent-soft);
  color: var(--accent);
}
.grid-col__tools button.danger { color: var(--danger); }
.grid-col__tools button.danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
.grid-col__title {
  box-sizing: border-box;
  height: 39px;
  padding: 0 8px;
  border-bottom: 1px solid #dfdfdf;
  color: #1f1f1f;
  font-size: 13px;
  font-weight: 400;
  line-height: 39px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: #fafbfc;
}
.grid-col.active .grid-col__title {
  background: #f3f7ff;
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
  background-color: #f3f7ff;
  opacity: 0.2;
  border: 0 !important;
}
</style>
