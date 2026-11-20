<script setup>
import { computed, inject, ref } from 'vue'
import draggable from 'vuedraggable'
import { designerKey, formRuntimeKey } from '@forge/designer-core'
import CanvasField from './CanvasField.vue'
import {
  controlSortableBase,
  GROUP_CANVAS,
  SORTABLE_FILTER,
} from '../dnd/sortablePresets.js'
import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
import {
  fieldIdFromSortableItem,
  hitValidDropZone,
  isShelfCloneEvent,
  isShelfList,
} from '../dnd/shelfDrop.js'
import {
  fieldIdsHiddenByCollapsedGroups,
  nestByGroupTitle,
} from '../layout/groupTitle.js'

const designer = inject(designerKey)
const formRuntime = inject(formRuntimeKey, {})
const createField = (type) => formRuntime.createField?.(type)
const designing = computed(() => designer.state.mode === 'design')
const device = computed(() => designer.state.device || 'desktop')
const isPhone = computed(() => device.value === 'phone')
const dragging = ref(false)
/** 分组折叠：仅 UI 态，不落 schema（对齐氚云本地 ref） */
const collapsedGroupIds = ref(new Set())

const designHiddenIds = computed(() =>
  fieldIdsHiddenByCollapsedGroups(designer.schema.components, collapsedGroupIds.value),
)

const previewNodes = computed(() => {
  let fields = designer.schema.components
  if (designer.schema.layout.collapseOverflow)
    fields = fields.slice(0, designer.schema.layout.visibleFieldCount || 8)
  return nestByGroupTitle(fields)
})

function isGroupCollapsed(id) {
  return collapsedGroupIds.value.has(id)
}

function toggleGroupCollapse(id) {
  if (!id)
    return
  const next = new Set(collapsedGroupIds.value)
  if (next.has(id))
    next.delete(id)
  else
    next.add(id)
  collapsedGroupIds.value = next
}

const sheetStyle = computed(() => {
  const pad = isPhone.value ? 16 : (designer.schema.style?.padding ?? 24)
  return {
    rowGap: `${isPhone.value ? 12 : (designer.schema.layout.rowGap || 16)}px`,
    padding: `${pad}px`,
    background: designer.schema.style?.background || '#fff',
    borderRadius: `${designer.schema.style?.radius ?? 6}px`,
    '--label-color': designer.schema.style?.labelColor || 'var(--text)',
    '--frame-w': designer.deviceWidth,
  }
})

const canvasGroup = {
  name: GROUP_CANVAS,
  pull: true,
  put: () => true,
}

function cloneFromShelf(item) {
  // 货架拖入：item 可能是 shelf spec 或已是 field
  if (item?.componentKey && item?.id)
    return item
  const key = item?.type || item?.mapsTo || item?.componentKey
  return createField(key)
}

function clearTextSelection() {
  const sel = window.getSelection?.()
  if (sel?.removeAllRanges)
    sel.removeAllRanges()
}

function onCanvasStart(evt) {
  // 货架 clone 在 start 时尚未入列，先快照；spill 时 discard 不写历史
  designer.commitBefore()
  dragging.value = true
  clearTextSelection()
  document.body.style.cursor = 'no-drop'
  document.body.classList.add('forge-dnd-active')
  if (isShelfList(evt?.from))
    document.body.dataset.forgeShelfDrag = '1'
}

function onCanvasEnd(evt) {
  dragging.value = false
  clearTextSelection()
  resetDragMirrorWidth()
  document.body.style.cursor = ''
  document.body.classList.remove('forge-dnd-active')

  if (isShelfCloneEvent(evt) && !hitValidDropZone(evt)) {
    const id = fieldIdFromSortableItem(evt.item) || evt.clone?.__vueParentComponent?.props?.element?.id
    // vuedraggable：clone 入列后的字段在 evt.item
    const addedId = fieldIdFromSortableItem(evt.item)
    if (addedId)
      designer.discardField(addedId)
    else if (id)
      designer.discardField(id)
  }
  else if (isShelfCloneEvent(evt)) {
    const addedId = fieldIdFromSortableItem(evt.item)
    if (addedId)
      designer.selectField(addedId)
  }
  delete document.body.dataset.forgeShelfDrag
}

function onCanvasChange(event) {
  // 选中推迟到 end，避免 spill 时闪选
  if (event?.added?.element?.id && !document.body.dataset.forgeShelfDrag)
    designer.selectField(event.added.element.id)
}
</script>

<template>
  <main class="stage" :class="device">
    <div class="frame" :class="device" :style="{ '--frame-w': designer.deviceWidth }">
      <n-form
        class="sheet"
        :class="[designer.schema.style?.className, device, { dragging }]"
        label-placement="top"
        label-align="left"
        :label-width="'auto'"
        :size="designer.schema.layout.size || 'medium'"
        :show-feedback="designer.schema.behavior?.showFeedback !== false && !designing"
        :style="sheetStyle"
        @click="designer.selectField('')"
      >
        <draggable
          v-if="designing"
          v-model="designer.schema.components"
          class="control-container__draggable"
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
          :group="canvasGroup"
          :clone="cloneFromShelf"
          :move="syncDragMirrorWidth"
          :revert-on-spill="true"
          @start="onCanvasStart"
          @end="onCanvasEnd"
          @change="onCanvasChange"
        >
          <template #item="{ element }">
            <CanvasField
              v-show="!designHiddenIds.has(element.id)"
              :field="element"
              :active="element.id === designer.state.selectedId"
              :designing="designing"
              :dragging="dragging"
              :collapsed="element.componentKey === 'groupTitle' && isGroupCollapsed(element.id)"
              @select="designer.selectField(element.id)"
              @remove="designer.removeField(element.id)"
              @duplicate="designer.selectField(element.id); designer.duplicateSelected()"
              @toggle-collapse="toggleGroupCollapse(element.id)"
            />
          </template>
        </draggable>
        <template v-else>
          <template v-for="node in previewNodes" :key="node.id">
            <template v-if="node.synthetic">
              <CanvasField
                v-for="child in node.children"
                :key="child.id"
                :field="child"
                :active="false"
                :designing="false"
              />
            </template>
            <CanvasField
              v-else
              :field="node"
              :active="false"
              :designing="false"
              :collapsed="isGroupCollapsed(node.id)"
              :nested-children="node.children"
              @toggle-collapse="toggleGroupCollapse(node.id)"
            />
          </template>
        </template>

        <div v-if="!designer.schema.components.length" class="empty">
          <div class="empty-illust" aria-hidden="true" />
          <span>拖入或点击添加左侧控件绘制表单</span>
        </div>
        <div v-if="designer.schema.buttons?.showSubmit || designer.schema.buttons?.showCancel" class="actions" :class="{ phone: isPhone }">
          <n-button v-if="designer.schema.buttons.showCancel" :block="isPhone">{{ designer.schema.buttons.cancelText || '取消' }}</n-button>
          <n-button v-if="designer.schema.buttons.showSubmit" type="primary" :block="isPhone">{{ designer.schema.buttons.submitText || '提交' }}</n-button>
        </div>
      </n-form>
    </div>
  </main>
</template>

<style scoped>
.stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  overflow: visible;
  padding: 16px 20px;
  background: var(--bg-app);
  contain: inline-size;
}
.stage.phone { padding: 16px; }
.frame {
  box-sizing: border-box;
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  /* 桌面 --frame-w:100% 撑满内容区；平板/手机用设备宽并居中 */
  width: min(100%, var(--frame-w, 100%));
  max-width: 100%;
  min-width: 0;
  min-height: 100%;
  margin: 0 auto;
}
.frame.desktop {
  margin: 0;
}
.frame.phone { width: min(100%, 375px); }
.sheet {
  box-sizing: border-box;
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 100%;
  /* 子表列顶工具条会冒出字段上沿；clip 会连带裁垂直方向 */
  overflow: visible;
  box-shadow: var(--shadow-paper);
}
.sheet.phone { overflow: visible; }
.control-container__draggable {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100%;
  padding-bottom: 120px;
  row-gap: inherit;
  -webkit-user-select: none;
  user-select: none;
}
.sheet.dragging,
.sheet.dragging :deep(*) {
  -webkit-user-select: none !important;
  user-select: none !important;
}
.sheet :deep(.n-form-item) {
  margin: 0;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}
.sheet :deep(.n-form-item-label) {
  color: var(--label-color);
  font-size: 13px;
  font-weight: 560;
  padding: 0 0 6px !important;
  width: 100% !important;
  justify-content: flex-start !important;
  text-align: left !important;
}
.sheet :deep(.n-form-item-label__text) { margin-right: 0 !important; }
.sheet :deep(.n-form-item-label-wrap) {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
}
.sheet :deep(.n-form-item-label__asterisk) {
  order: 2;
  margin: 0 0 0 2px !important;
  align-self: center;
}
.sheet :deep(.n-form-item-label__text),
.sheet :deep(.n-form-item-label > *) { order: 1; }
.sheet :deep(.n-form-item-blank) {
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

/* 氚云 control__ghost / control__drag */
.sheet :deep(.control__ghost) {
  position: relative;
  width: 100%;
  min-height: 52px;
  padding: 16px 0;
  margin: 0;
  background-color: var(--accent-soft);
  opacity: 1;
  cursor: grabbing;
  border: 0 !important;
  box-shadow: none !important;
}
.sheet :deep(.control__ghost .box),
.sheet :deep(.control__ghost .tools) {
  visibility: hidden;
}
.sheet :deep(.control__drag) {
  height: auto !important;
  box-sizing: border-box !important;
  background-color: #fff !important;
  border: 1px dotted var(--accent) !important;
  box-shadow:
    -1px 3px 6px -4px rgba(0, 0, 0, 0.12),
    0 6px 16px 0 rgba(0, 0, 0, 0.08),
    0 9px 28px 8px rgba(0, 0, 0, 0.05) !important;
  transition: width 120ms var(--ease);
}
.sheet :deep(.control__fallback) {
  cursor: grabbing;
}

.empty {
  flex: 1 0 auto;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 12px;
  min-height: 280px;
  padding: 24px 16px;
  color: var(--text-tertiary);
  font-size: 13px;
  line-height: 1.6;
  text-align: center;
  pointer-events: none;
}
.control-container__draggable:empty + .empty,
.sheet:has(.control-container__draggable:empty) .empty {
  display: grid;
}
.sheet:has(.control-container__draggable > *) .empty {
  display: none;
}
.empty-illust {
  width: 120px;
  height: 88px;
  border-radius: 8px;
  background: linear-gradient(180deg, #dce9ff 0%, #eef4ff 100%);
  position: relative;
  box-shadow: inset 0 0 0 1px rgba(45, 123, 255, 0.12);
}
.empty-illust::before,
.empty-illust::after {
  content: '';
  position: absolute;
  left: 18px;
  right: 18px;
  height: 8px;
  border-radius: 4px;
  background: rgba(45, 123, 255, 0.18);
}
.empty-illust::before { top: 22px; }
.empty-illust::after { top: 38px; width: 54%; right: auto; }
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}
.actions.phone {
  flex-direction: column-reverse;
  margin-top: 16px;
}
</style>
