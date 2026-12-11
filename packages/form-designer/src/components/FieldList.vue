<script setup lang="ts">
/**
 * 根画布 Sortable 列表（对标验证仓 FormCanvas）
 * 分组标题折叠：UI 态，不落 schema
 */
import { computed, inject, ref } from 'vue'
import draggable from 'vuedraggable'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  CANVAS_LIST_CLASS,
  fieldIdFromSortableItem,
  hitValidDropZone,
  isShelfCloneEvent,
  isShelfList,
  peekPendingShelfSelect,
  setPendingShelfSelect,
  suppressCanvasSelectClick,
} from '../dnd/shelfDrop'
import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror'
import {
  CANVAS_SORTABLE_FILTER,
  GROUP_CANVAS,
  controlSortableBase,
} from '../dnd/sortablePresets'
import { fieldCodesHiddenByCollapsedGroups } from '../groupTitle'
import { designerRuntimeKey } from '../runtime'
import CanvasField from './CanvasField.vue'

const props = defineProps<{
  modelValue: FormFieldNode[]
  designing: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [fields: FormFieldNode[]]
}>()

const injected = inject(designerRuntimeKey)
if (!injected) throw new Error('[FieldList] missing designerRuntime')
const runtime = injected

const dragging = ref(false)
/** 货架 clone 入列时的 code（change 记，end 再选，避免 spill 闪选） */
const pendingShelfAddedCode = ref<string | null>(null)
/** 折叠中的分组标题 code（对标氚云本地 ref） */
const collapsedGroupCodes = ref(new Set<string>())

const hiddenByCollapse = computed(() =>
  fieldCodesHiddenByCollapsedGroups(
    props.modelValue,
    collapsedGroupCodes.value,
  ),
)

function isGroupCollapsed(code: string) {
  return collapsedGroupCodes.value.has(code)
}

function toggleGroupCollapse(code: string) {
  if (!code) return
  const next = new Set(collapsedGroupCodes.value)
  if (next.has(code)) next.delete(code)
  else next.add(code)
  collapsedGroupCodes.value = next
}

const fields = computed({
  get: () => props.modelValue,
  set: (v: FormFieldNode[]) => emit('update:modelValue', v),
})

const canvasGroup = {
  name: GROUP_CANVAS,
  pull: true,
  put: () => true,
}

function clearTextSelection() {
  window.getSelection?.()?.removeAllRanges?.()
}

function cloneFromShelf(item: FormFieldNode | { type?: string; code?: string }) {
  if (item && 'code' in item && item.code && 'type' in item && item.type) {
    return item as FormFieldNode
  }
  const type = (item as { type?: string })?.type
  if (!type) throw new Error('[form-designer] clone missing type')
  return runtime.createFieldNode(type)
}

function onMove(evt: { to?: HTMLElement; from?: HTMLElement; related?: HTMLElement }) {
  if (isShelfList(evt?.to)) return false
  return syncDragMirrorWidth(evt)
}

function onStart(evt: { from?: Element }) {
  runtime.commitBefore()
  dragging.value = true
  clearTextSelection()
  document.body.style.cursor = 'no-drop'
  document.body.classList.add('sd-dnd-active')
  if (isShelfList(evt?.from)) document.body.dataset.sdShelfDrag = '1'
}

function onEnd(evt: {
  from?: Element
  to?: Element
  pullMode?: string | boolean
  originalEvent?: { clientX?: number; clientY?: number }
  item?: Element
}) {
  dragging.value = false
  clearTextSelection()
  resetDragMirrorWidth()
  document.body.style.cursor = ''
  document.body.classList.remove('sd-dnd-active')

  if (isShelfCloneEvent(evt) && !hitValidDropZone(evt)) {
    const addedId =
      pendingShelfAddedCode.value ||
      peekPendingShelfSelect() ||
      fieldIdFromSortableItem(evt.item)
    if (addedId) runtime.discardField(addedId)
    setPendingShelfSelect(null)
  } else if (isShelfCloneEvent(evt)) {
    const addedId =
      pendingShelfAddedCode.value ||
      peekPendingShelfSelect() ||
      fieldIdFromSortableItem(evt.item)
    if (addedId) {
      suppressCanvasSelectClick()
      runtime.select(addedId)
      queueMicrotask(() => runtime.select(addedId))
    }
  } else if (eventAddedCode(evt)) {
    const addedId = eventAddedCode(evt)!
    suppressCanvasSelectClick()
    runtime.select(addedId)
  }
  pendingShelfAddedCode.value = null
  delete document.body.dataset.sdShelfDrag
}

function eventAddedCode(evt: { item?: Element }): string | null {
  if (document.body.dataset.sdShelfDrag) return null
  const id = fieldIdFromSortableItem(evt.item)
  return id || null
}

function onChange(event: { added?: { element?: FormFieldNode } }) {
  const code = event?.added?.element?.code
  if (!code) return
  setPendingShelfSelect(code)
  pendingShelfAddedCode.value = code
  // 入列即选中（含货架 clone）；spill 时 discard 会清选中。松手 click 由 suppress 挡住
  suppressCanvasSelectClick()
  runtime.select(code)
}
</script>

<template>
  <draggable
    v-if="designing"
    v-model="fields"
    :class="[CANVAS_LIST_CLASS, { 'is-empty': !fields.length }]"
    item-key="code"
    :animation="controlSortableBase.animation"
    :ghost-class="controlSortableBase.ghostClass"
    :chosen-class="controlSortableBase.chosenClass"
    :drag-class="controlSortableBase.dragClass"
    :force-fallback="controlSortableBase.forceFallback"
    :fallback-class="controlSortableBase.fallbackClass"
    :fallback-tolerance="controlSortableBase.fallbackTolerance"
    :empty-insert-threshold="controlSortableBase.emptyInsertThreshold"
    :filter="CANVAS_SORTABLE_FILTER"
    :prevent-on-filter="true"
    :group="canvasGroup"
    :clone="cloneFromShelf"
    :move="onMove"
    :revert-on-spill="true"
    @start="onStart"
    @end="onEnd"
    @change="onChange"
  >
    <template #item="{ element }">
      <CanvasField
        v-show="!hiddenByCollapse.has(element.code)"
        :node="element"
        :designing="designing"
        :dragging="dragging"
        :collapsed="
          element.type === 'groupTitle' && isGroupCollapsed(element.code)
        "
        @toggle-collapse="toggleGroupCollapse(element.code)"
      />
    </template>
  </draggable>
  <div v-else :class="CANVAS_LIST_CLASS">
    <CanvasField
      v-for="node in modelValue"
      v-show="!hiddenByCollapse.has(node.code)"
      :key="node.code"
      :node="node"
      :designing="false"
      :dragging="false"
      :collapsed="node.type === 'groupTitle' && isGroupCollapsed(node.code)"
      @toggle-collapse="toggleGroupCollapse(node.code)"
    />
  </div>
</template>
