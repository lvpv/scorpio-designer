<script setup lang="ts">
/**
 * 左侧货架：搜索 + SVG 图标双列 + Sortable clone（对标验证仓 ComponentShelf，保持简单）
 */
import { computed, ref } from 'vue'
import draggable from 'vuedraggable'
import type { FieldPlugin, FormFieldNode } from '@scorpio/core'
import { GROUP_SHELF, panelSortableBase } from '../dnd/sortablePresets'
import {
  SHELF_LIST_CLASS,
  fieldIdFromSortableItem,
  hitValidDropZone,
} from '../dnd/shelfDrop'
import { SdIcon, iconForField } from '@scorpio/ui'

export type ShelfSpec = {
  type: string
  title: string
  menu: string
  icon?: string
}

const props = defineProps<{
  plugins: FieldPlugin[]
  createFieldNode: (type: string) => FormFieldNode
  discardField: (code: string) => void
  select: (code: string | null) => void
}>()

const emit = defineEmits<{
  add: [type: string]
}>()

const keyword = ref('')
const shelfDragMoved = ref(false)
/** clone 生成的字段码；取消时 evt.item 可能仍是货架按钮，需用此 discard */
const pendingCloneCode = ref<string | null>(null)

const menuTitle: Record<string, string> = {
  main: '基础控件',
  layout: '布局控件',
}

const groups = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  const map = new Map<string, ShelfSpec[]>()
  for (const p of props.plugins) {
    const title = p.shelf?.title || p.type
    const hay = `${title} ${p.type}`.toLowerCase()
    if (text && !hay.includes(text)) continue
    const menu = p.shelf?.menu ?? 'main'
    if (!map.has(menu)) map.set(menu, [])
    map.get(menu)!.push({
      type: p.type,
      title,
      menu,
      icon: p.shelf?.icon || iconForField(p.type),
    })
  }
  return [...map.entries()]
})

const shelfGroup = {
  name: GROUP_SHELF,
  pull: 'clone' as const,
  put: false,
}

function cloneSpec(item: ShelfSpec) {
  const node = props.createFieldNode(item.type)
  pendingCloneCode.value = node.code
  return node
}

function onShelfStart() {
  shelfDragMoved.value = false
  pendingCloneCode.value = null
  window.getSelection?.()?.removeAllRanges?.()
  document.body.classList.add('sd-dnd-active')
  document.body.dataset.sdShelfDrag = '1'
}

/** 对标 lab：move 只标记拖过；put:false 已禁止插回，不改拖影尺寸 */
function onShelfMove() {
  shelfDragMoved.value = true
  return true
}

function onShelfEnd(evt: {
  pullMode?: string | boolean
  originalEvent?: { clientX?: number; clientY?: number }
  to?: Element
  item?: Element
}) {
  window.getSelection?.()?.removeAllRanges?.()
  document.body.classList.remove('sd-dnd-active')

  // clone 松手：合法落点保留，否则丢弃（拖回左侧 = 取消，只靠 Sortable 消失动画）
  if (evt?.pullMode === 'clone' || evt?.pullMode === true) {
    const id =
      fieldIdFromSortableItem(evt.item) || pendingCloneCode.value || ''
    if (!hitValidDropZone(evt)) {
      if (id) props.discardField(id)
    } else if (id) {
      props.select(id)
    }
  }

  pendingCloneCode.value = null
  window.setTimeout(() => {
    delete document.body.dataset.sdShelfDrag
    shelfDragMoved.value = false
  }, 0)
}

function onAdd(spec: ShelfSpec) {
  if (shelfDragMoved.value) return
  emit('add', spec.type)
}
</script>

<template>
  <aside class="sd-shelf">
    <label class="sd-shelf__search">
      <SdIcon name="search" :size="14" class="sd-shelf__search-icon" />
      <input
        v-model="keyword"
        type="search"
        placeholder="搜索控件"
        aria-label="搜索控件"
      />
    </label>

    <section v-for="[menu, list] in groups" :key="menu" class="sd-shelf__group">
      <h2 class="sd-shelf__title">{{ menuTitle[menu] || menu }}</h2>
      <draggable
        :list="list"
        :class="['sd-shelf__grid', SHELF_LIST_CLASS]"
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
        :move="onShelfMove"
        @start="onShelfStart"
        @end="onShelfEnd"
      >
        <template #item="{ element: spec }">
          <button
            type="button"
            class="sd-shelf__item"
            :title="spec.type"
            :data-field-type="spec.type"
            @click="onAdd(spec)"
          >
            <span class="sd-shelf__glyph">
              <SdIcon :name="spec.icon || iconForField(spec.type)" :size="16" />
            </span>
            <span class="sd-shelf__label">{{ spec.title }}</span>
          </button>
        </template>
      </draggable>
    </section>
    <p v-if="!groups.length" class="sd-shelf__empty">没有匹配的控件</p>
  </aside>
</template>

<style scoped>
.sd-shelf {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 100%;
  padding: 12px 12px 20px;
  overflow-x: hidden;
  background: var(--sd-color-panel, #fff);
  font-family: var(--sd-font-family, system-ui);
  user-select: none;
}
.sd-shelf__search {
  position: relative;
  display: block;
  margin-bottom: 8px;
}
.sd-shelf__search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--sd-color-icon, #1f1f1f);
  pointer-events: none;
}
.sd-shelf__search input {
  box-sizing: border-box;
  width: 100%;
  height: var(--sd-control-height, 32px);
  padding: 0 10px 0 30px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-surface, #f7f8fa);
  font: 13px/32px var(--sd-font-family, system-ui);
  color: var(--sd-color-fg);
}
.sd-shelf__search input:focus {
  outline: none;
  border-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 0 0 3px var(--sd-color-ring);
}
.sd-shelf__group {
  margin-top: 14px;
}
.sd-shelf__title {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--sd-color-secondary, #646a73);
}
.sd-shelf__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  width: 100%;
  min-width: 0;
}
.sd-shelf__item {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  height: 40px;
  min-height: 40px;
  padding: 6px 8px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-sm, 6px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f2329);
  text-align: left;
  cursor: grab;
  box-shadow: var(--sd-shadow-xs);
  /* 不用 transform，避免和 Sortable 冲突 */
  transition:
    border-color 140ms var(--sd-ease, ease),
    box-shadow 140ms var(--sd-ease, ease),
    color 140ms var(--sd-ease, ease),
    background 140ms var(--sd-ease, ease);
}
.sd-shelf__item:hover {
  border-color: var(--sd-color-primary-soft-2, #dce6ff);
  color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary-soft, #eef3ff);
  box-shadow: 0 2px 8px rgba(51, 112, 255, 0.1);
}
.sd-shelf__item:active {
  cursor: grabbing;
}
.sd-shelf__grid :deep(.panel__chosen),
.sd-shelf__grid :deep(.sortable-chosen) {
  opacity: 0.45;
  cursor: grabbing;
}
.sd-shelf__glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: var(--sd-color-primary-soft, #eef3ff);
  color: var(--sd-color-primary, #3370ff);
  flex: none;
}
.sd-shelf__glyph :deep(.sd-icon) {
  /* 货架图标略细，观感更精致 */
  stroke-width: var(--sd-icon-stroke, 1.5);
}
.sd-shelf__item:hover .sd-shelf__glyph {
  background: var(--sd-color-bg, #fff);
  box-shadow: inset 0 0 0 1px rgba(51, 112, 255, 0.12);
}
.sd-shelf__label {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sd-shelf__empty {
  margin-top: 24px;
  color: var(--sd-color-muted, #8f959e);
  font-size: 12px;
  text-align: center;
}
@container sd-left-panel (max-width: 220px) {
  .sd-shelf__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
