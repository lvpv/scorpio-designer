<script setup>
import { computed, inject, ref } from 'vue'
import draggable from 'vuedraggable'
import { designerKey, formRuntimeKey } from '@forge/designer-core'
import {
  GROUP_SHELF,
  panelSortableBase,
} from '../dnd/sortablePresets.js'
import {
  fieldIdFromSortableItem,
  hitValidDropZone,
} from '../dnd/shelfDrop.js'

const designer = inject(designerKey)
const formRuntime = inject(formRuntimeKey, {})
const Icon = computed(() => formRuntime?.Icon)
const iconForField = (type) => formRuntime.iconForField?.(type) || 'input'
const createField = (type) => formRuntime.createField?.(type)
const groupedSpecs = () => formRuntime.groupedSpecs?.() || []
const keyword = ref('')
const groups = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  return groupedSpecs()
    .map(group => ({
      ...group,
      items: group.items.filter(item => !text || `${item.label} ${item.type} ${item.desc || ''}`.toLowerCase().includes(text)),
    }))
    .filter(group => group.items.length)
})

const shelfGroup = {
  name: GROUP_SHELF,
  pull: 'clone',
  put: false,
}

/** 拖拽后松手会冒泡 click，需抑制，避免误加控件 */
const shelfDragMoved = ref(false)

function cloneSpec(item) {
  return createField(item.type)
}

function onShelfStart() {
  shelfDragMoved.value = false
  window.getSelection?.()?.removeAllRanges?.()
  document.body.classList.add('forge-dnd-active')
  document.body.dataset.forgeShelfDrag = '1'
}

function onShelfMove() {
  shelfDragMoved.value = true
  return true
}

function onShelfEnd(evt) {
  window.getSelection?.()?.removeAllRanges?.()
  document.body.classList.remove('forge-dnd-active')

  // clone 拖拽的 end 打在货架源上：在此根据落点决定保留或丢弃
  if (evt?.pullMode === 'clone' || evt?.pullMode === true) {
    const addedId = fieldIdFromSortableItem(evt.item)
    if (!hitValidDropZone(evt)) {
      if (addedId)
        designer.discardField(addedId)
    }
    else if (addedId) {
      designer.selectField(addedId)
    }
  }

  setTimeout(() => {
    delete document.body.dataset.forgeShelfDrag
    shelfDragMoved.value = false
  }, 0)
}

function onAdd(item) {
  if (item.enabled === false)
    return
  if (shelfDragMoved.value)
    return
  designer.addField(item.type)
}
</script>

<template>
  <aside class="shelf">
    <label class="search">
      <component :is="Icon" v-if="Icon" name="search" :size="14" class="search-icon" />
      <input v-model="keyword" placeholder="搜索控件" aria-label="搜索控件">
    </label>
    <section v-for="group in groups" :key="group.name">
      <h2>{{ group.name }}</h2>
      <draggable
        :list="group.items"
        class="grid design-panel__draggable"
        item-key="type"
        :animation="panelSortableBase.animation"
        :ghost-class="panelSortableBase.ghostClass"
        :chosen-class="panelSortableBase.chosenClass"
        :drag-class="panelSortableBase.dragClass"
        :force-fallback="panelSortableBase.forceFallback"
        :fallback-class="panelSortableBase.fallbackClass"
        :fallback-tolerance="panelSortableBase.fallbackTolerance"
        :sort="false"
        :group="shelfGroup"
        :clone="cloneSpec"
        :filter="'.disabled'"
        :move="onShelfMove"
        @start="onShelfStart"
        @end="onShelfEnd"
      >
        <template #item="{ element: spec }">
          <button
            type="button"
            :class="{ disabled: spec.enabled === false }"
            :title="spec.enabled === false ? '即将支持' : (spec.desc || spec.type)"
            :disabled="spec.enabled === false"
            @click="onAdd(spec)"
          >
            <span class="glyph">
              <component :is="Icon" v-if="Icon" :name="iconForField(spec.mapsTo || spec.type)" :size="16" />
            </span>
            <span class="label">{{ spec.label }}</span>
          </button>
        </template>
      </draggable>
    </section>
    <p v-if="!groups.length" class="empty">没有匹配的控件</p>
  </aside>
</template>

<style scoped>
.shelf {
  box-sizing: border-box;
  width: 100%;
  min-height: 100%;
  padding: 10px 12px 16px;
  overflow-x: hidden;
  background: var(--bg-chrome);
  -webkit-user-select: none;
  user-select: none;
}
.search {
  position: relative;
  display: block;
  margin-bottom: 4px;
}
.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
  pointer-events: none;
}
.search input {
  width: 100%;
  height: var(--control-h);
  padding: 0 10px 0 30px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: var(--bg-muted);
  font: 13px/32px var(--font);
}
.search input:focus {
  outline: none;
  border-color: var(--accent);
  background: #fff;
}
section { margin-top: 10px; }
h2 {
  margin: 0 0 6px;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 6px;
  width: 100%;
  min-width: 0;
}
button {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 0;
  min-height: 40px;
  height: 40px;
  padding: 6px 8px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #fff;
  color: var(--text);
  text-align: left;
  cursor: grab;
  transition: border-color 120ms var(--ease), box-shadow 120ms var(--ease), color 120ms var(--ease);
}
button:hover:not(.disabled) {
  border-color: var(--accent);
  color: var(--accent);
}
button.disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 5px;
  background: var(--accent-soft);
  color: var(--accent);
  flex: none;
}
.label {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.empty {
  margin-top: 24px;
  color: var(--text-tertiary);
  font-size: 12px;
  text-align: center;
}

:deep(.panel__ghost) {
  background: rgba(213, 232, 255, 0.9) !important;
  border-radius: 2px;
  opacity: 0.8;
}
:deep(.panel__chosen) {
  cursor: grabbing;
  border: 1px solid transparent;
}
:deep(.panel__drag) {
  background: #fff !important;
  box-shadow: 0 0 14px 0 rgba(76, 107, 173, 0.2);
  border: 1px dotted #107fff;
  color: #107fff;
}
:deep(.panel__drag .label),
:deep(.panel__drag .glyph) {
  color: #107fff;
}
:deep(.panel__fallback) {
  cursor: grabbing;
}
</style>
