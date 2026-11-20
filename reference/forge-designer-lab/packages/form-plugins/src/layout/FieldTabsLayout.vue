<script setup>
/**
 * 标签页布局：递归字段由 formRuntime.CanvasField 注入。
 */
import { computed, inject, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import {
  controlSortableBase,
  GROUP_TAB,
  SORTABLE_FILTER,
} from '../dnd/sortablePresets.js'
import { childrenOfTab, normalizeTabs } from './tabsLayout.js'
import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
import {
  fieldIdFromSortableItem,
  hitValidDropZone,
  isShelfCloneEvent,
  isShelfList,
} from '../dnd/shelfDrop.js'
import { resolveAllowInTabs } from '../dnd/placementFromKey.js'
import { designerKey, formRuntimeKey, registryKey } from '@forge/designer-core'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: true },
})

defineEmits(['select'])

const designer = inject(designerKey)
const registry = inject(registryKey, null)
const formRuntime = inject(formRuntimeKey, {})
const CanvasField = computed(() => formRuntime?.CanvasField)

function isAllowedInTabs(field) {
  return resolveAllowInTabs(field, registry)
}

const tabItems = computed(() => normalizeTabs(props.field.props?.tabs))
const activeTabKey = computed(() => {
  const key = props.field.props?.activeTabKey
  if (tabItems.value.some(tab => tab.key === key))
    return key
  return tabItems.value[0]?.key || ''
})

const tabPaneList = ref([])

function syncTabPaneFromField() {
  const next = childrenOfTab(props.field.children, activeTabKey.value)
  const same = next.length === tabPaneList.value.length
    && next.every((item, index) => item?.id === tabPaneList.value[index]?.id)
  if (!same)
    tabPaneList.value = next
}

watch(
  () => [props.field.children, props.field.props?.tabs, props.field.props?.activeTabKey],
  () => syncTabPaneFromField(),
  { immediate: true, deep: true },
)

const tabGroup = {
  name: GROUP_TAB,
  pull: true,
  put: true,
}

const tabBarList = computed({
  get: () => tabItems.value,
  set: (next) => {
    props.field.props ||= {}
    props.field.props.tabs = normalizeTabs(next)
    if (!props.field.props.tabs.some(tab => tab.key === props.field.props.activeTabKey))
      props.field.props.activeTabKey = props.field.props.tabs[0]?.key || ''
    syncTabPaneFromField()
  },
})

function onTabPaneChange() {
  const allowed = (tabPaneList.value || []).filter(isAllowedInTabs)
  tabPaneList.value = allowed
  designer.commitTabPaneChildren(props.field.id, activeTabKey.value, allowed)
  const last = allowed[allowed.length - 1]
  if (last && !document.body.dataset.forgeShelfDrag)
    designer.selectField(last.id)
}

function clearTextSelection() {
  window.getSelection?.()?.removeAllRanges?.()
}

function onTabDragStart(evt) {
  clearTextSelection()
  document.body.classList.add('forge-dnd-active')
  designer.commitBefore()
  if (isShelfList(evt?.from))
    document.body.dataset.forgeShelfDrag = '1'
}

function onTabDragEnd(evt) {
  clearTextSelection()
  resetDragMirrorWidth()
  document.body.classList.remove('forge-dnd-active')
  if (isShelfCloneEvent(evt) && !hitValidDropZone(evt)) {
    const addedId = fieldIdFromSortableItem(evt.item)
    if (addedId)
      designer.discardField(addedId)
    syncTabPaneFromField()
  }
  delete document.body.dataset.forgeShelfDrag
}

function selectTab(key) {
  if (!key || key === activeTabKey.value)
    return
  props.field.props ||= {}
  props.field.props.activeTabKey = key
  syncTabPaneFromField()
}
</script>

<template>
  <div class="control-tabs" @click.stop="$emit('select')">
    <draggable
      v-model="tabBarList"
      class="tabs-bar"
      item-key="key"
      :animation="200"
      :disabled="!designing"
      @start="designer.commitBefore()"
    >
      <template #item="{ element: tab }">
        <button
          type="button"
          class="tabs-bar__item"
          :class="{ on: tab.key === activeTabKey }"
          @click.stop="selectTab(tab.key)"
        >
          <span class="tabs-bar__item-label">{{ tab.label }}</span>
        </button>
      </template>
    </draggable>
    <draggable
      v-if="designing && CanvasField"
      v-model="tabPaneList"
      class="tabs-pane__draggable"
      :class="{ empty: !tabPaneList.length }"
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
      :group="tabGroup"
      :move="syncDragMirrorWidth"
      :revert-on-spill="true"
      @start="onTabDragStart"
      @end="onTabDragEnd"
      @change="onTabPaneChange"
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
    <div v-else-if="CanvasField" class="tabs-pane__draggable" :class="{ empty: !tabPaneList.length }">
      <component
        :is="CanvasField"
        v-for="child in tabPaneList"
        :key="child.id"
        :field="child"
        :active="false"
        :designing="false"
      />
    </div>
  </div>
</template>

<style scoped>
.control-tabs {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 2px;
  background: #fff;
  overflow: hidden;
}
.tabs-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
  padding: 0 8px;
  border-bottom: 1px solid var(--line);
  background: #fafbfc;
}
.tabs-bar__item {
  position: relative;
  height: 36px;
  padding: 0 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
}
.tabs-bar__item.on {
  color: #107fff;
  font-weight: 600;
  border-bottom-color: #107fff;
  background: #fff;
}
.tabs-bar__item-label {
  pointer-events: none;
}
.tabs-pane__draggable {
  display: flex;
  flex-direction: column;
  min-height: 96px;
  padding: 8px;
  row-gap: 8px;
}
.tabs-pane__draggable.empty {
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  font-size: 13px;
}
.tabs-pane__draggable.empty::after {
  content: '从左侧拖拽来添加字段';
  pointer-events: none;
}
</style>
