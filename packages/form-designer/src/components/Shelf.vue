<script setup lang="ts">
/**
 * 左侧货架：搜索 + SVG 图标双列 + Sortable clone（对标验证仓 ComponentShelf，保持简单）
 * 分组可独立折叠（本地记忆）
 */
import { computed, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import type { FieldPlugin, FormFieldNode } from '@scorpio/designer-core'
import { GROUP_SHELF, panelSortableBase } from '../dnd/sortablePresets'
import {
  SHELF_LIST_CLASS,
  fieldIdFromSortableItem,
  hitValidDropZone,
  setPendingShelfSelect,
  suppressCanvasSelectClick,
  takePendingShelfSelect,
} from '../dnd/shelfDrop'
import { SdIcon, iconForField } from '@scorpio/designer-ui'

export type ShelfSpec = {
  type: string
  title: string
  menu: string
  icon?: string
  order?: number
}

const COLLAPSE_KEY = 'sd-shelf-collapsed'

const props = defineProps<{
  plugins: FieldPlugin[]
  createFieldNode: (type: string) => FormFieldNode
  discardField: (code: string) => void
  select: (code: string | null) => void
  /** 画布已占用的 type（单例控件置灰） */
  usedTypes?: Iterable<string> | ReadonlySet<string>
}>()

const usedTypeSet = computed(() => {
  const s = new Set<string>()
  if (!props.usedTypes) return s
  for (const t of props.usedTypes) s.add(t)
  return s
})

function isShelfDisabled(spec: ShelfSpec): boolean {
  const plugin = props.plugins.find((p) => p.type === spec.type)
  if (!plugin?.singleton) return false
  return usedTypeSet.value.has(spec.type)
}

const emit = defineEmits<{
  add: [type: string]
}>()

const keyword = ref('')
const shelfDragMoved = ref(false)
/** clone 生成的字段码；取消时 evt.item 可能仍是货架按钮，需用此 discard */
const pendingCloneCode = ref<string | null>(null)

/** menu → 是否折叠 */
const collapsed = ref<Record<string, boolean>>(loadCollapsed())

const menuTitle: Record<string, string> = {
  main: '基础控件',
  system: '系统字段',
  layout: '布局控件',
}

/** 分组展示顺序：基础 → 系统 → 布局 → 其它 */
const MENU_ORDER = ['main', 'system', 'layout']

function loadCollapsed(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(COLLAPSE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out: Record<string, boolean> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'boolean') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

watch(
  collapsed,
  (v) => {
    try {
      localStorage.setItem(COLLAPSE_KEY, JSON.stringify(v))
    } catch {
      /* ignore quota / private mode */
    }
  },
  { deep: true },
)

function isCollapsed(menu: string): boolean {
  // 搜索时展开，避免命中项被藏住
  if (keyword.value.trim()) return false
  return Boolean(collapsed.value[menu])
}

function toggleGroup(menu: string) {
  collapsed.value = {
    ...collapsed.value,
    [menu]: !collapsed.value[menu],
  }
}

const groups = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  const map = new Map<string, ShelfSpec[]>()
  for (const p of props.plugins) {
    if (!p.shelf) continue
    const title = p.shelf.title || p.type
    const hay = `${title} ${p.type}`.toLowerCase()
    if (text && !hay.includes(text)) continue
    const menu = p.shelf.menu ?? 'main'
    if (!map.has(menu)) map.set(menu, [])
    map.get(menu)!.push({
      type: p.type,
      title,
      menu,
      icon: p.shelf.icon || iconForField(p.type),
      order: p.shelf.order ?? 0,
    })
  }
  for (const list of map.values()) {
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  }
  return [...map.entries()].sort((a, b) => {
    const ia = MENU_ORDER.indexOf(a[0])
    const ib = MENU_ORDER.indexOf(b[0])
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
  })
})

const shelfGroup = {
  name: GROUP_SHELF,
  pull: 'clone' as const,
  put: false,
}

function cloneSpec(item: ShelfSpec) {
  const node = props.createFieldNode(item.type)
  pendingCloneCode.value = node.code
  setPendingShelfSelect(node.code)
  return node
}

function onShelfStart() {
  shelfDragMoved.value = false
  pendingCloneCode.value = null
  setPendingShelfSelect(null)
  window.getSelection?.()?.removeAllRanges?.()
  document.body.classList.add('sd-dnd-active')
  document.body.dataset.sdShelfDrag = '1'
}

/** 对标 lab：move 只标记拖过；put:false 已禁止插回，不改拖影尺寸 */
function onShelfMove() {
  shelfDragMoved.value = true
  return true
}

function selectDropped(id: string) {
  if (!id) return
  suppressCanvasSelectClick()
  props.select(id)
  // 松手 click / 其它 end 可能在同帧清掉选中，再补一次
  queueMicrotask(() => props.select(id))
  window.setTimeout(() => props.select(id), 0)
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
  // 单例重复：货架 is-disabled + filter 拦截；点击走 addField.canAddFieldType
  // code 优先：clone 时写入的 pending，其次 change 写入的共享 pending，最后才读 DOM
  if (evt?.pullMode === 'clone' || evt?.pullMode === true) {
    const id =
      pendingCloneCode.value ||
      takePendingShelfSelect() ||
      fieldIdFromSortableItem(evt.item) ||
      ''
    if (!hitValidDropZone(evt)) {
      if (id) props.discardField(id)
      setPendingShelfSelect(null)
    } else if (id) {
      selectDropped(id)
      setPendingShelfSelect(null)
    }
  } else {
    setPendingShelfSelect(null)
  }

  pendingCloneCode.value = null
  window.setTimeout(() => {
    delete document.body.dataset.sdShelfDrag
    shelfDragMoved.value = false
  }, 0)
}

function onAdd(spec: ShelfSpec) {
  if (shelfDragMoved.value) return
  if (isShelfDisabled(spec)) return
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

    <section
      v-for="[menu, list] in groups"
      :key="menu"
      class="sd-shelf__group"
      :class="{ 'is-collapsed': isCollapsed(menu) }"
    >
      <button
        type="button"
        class="sd-shelf__title"
        :aria-expanded="!isCollapsed(menu)"
        @click="toggleGroup(menu)"
      >
        <SdIcon
          class="sd-shelf__chevron"
          :name="isCollapsed(menu) ? 'chevronRight' : 'chevronDown'"
          :size="14"
        />
        <span class="sd-shelf__title-text">{{ menuTitle[menu] || menu }}</span>
        <span class="sd-shelf__count">{{ list.length }}</span>
      </button>
      <draggable
        v-show="!isCollapsed(menu)"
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
        filter=".sd-shelf__item.is-disabled"
        :prevent-on-filter="true"
        @start="onShelfStart"
        @end="onShelfEnd"
      >
        <template #item="{ element: spec }">
          <button
            type="button"
            class="sd-shelf__item"
            :class="{ 'is-disabled': isShelfDisabled(spec) }"
            :title="
              isShelfDisabled(spec)
                ? `${spec.title}（表单内仅可添加一个）`
                : spec.type
            "
            :data-field-type="spec.type"
            :disabled="isShelfDisabled(spec)"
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
.sd-shelf__group.is-collapsed {
  margin-bottom: 0;
}
.sd-shelf__title {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  margin: 0 0 8px;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--sd-color-label, var(--sd-color-fg, #1f1f1f));
  text-align: left;
  cursor: pointer;
}
.sd-shelf__group.is-collapsed .sd-shelf__title {
  margin-bottom: 0;
}
.sd-shelf__title:hover {
  color: var(--sd-color-primary, #107fff);
}
.sd-shelf__chevron {
  flex: none;
  color: var(--sd-color-muted, #8f959e);
}
.sd-shelf__title-text {
  flex: 1 1 auto;
  min-width: 0;
}
.sd-shelf__count {
  flex: none;
  color: var(--sd-color-muted, #8f959e);
  font-size: 11px;
  font-weight: 500;
}
.sd-shelf__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 7px;
  width: 100%;
  min-width: 0;
}
.sd-shelf__item {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-width: 0;
  height: 36px;
  min-height: 36px;
  padding: 5px 8px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: var(--sd-radius-sm, 6px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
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
  border-color: var(--sd-color-primary-soft-2, #d6e8ff);
  color: var(--sd-color-primary, #107fff);
  background: var(--sd-color-primary-soft, #f3f7ff);
  box-shadow: var(--sd-shadow-xs);
}
.sd-shelf__item:active {
  cursor: grabbing;
}
.sd-shelf__item.is-disabled,
.sd-shelf__item:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}
.sd-shelf__item.is-disabled:hover,
.sd-shelf__item:disabled:hover {
  border-color: var(--sd-color-border, #dfdfdf);
  color: var(--sd-color-fg, #1f1f1f);
  background: var(--sd-color-bg, #fff);
  box-shadow: none;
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
  width: 25px;
  height: 25px;
  border-radius: 6px;
  background: var(--sd-color-primary-soft, #f3f7ff);
  color: var(--sd-color-primary, #107fff);
  flex: none;
}
.sd-shelf__glyph :deep(.sd-icon) {
  /* 货架图标略细，观感更精致 */
  stroke-width: var(--sd-icon-stroke, 1.5);
}
.sd-shelf__item:hover .sd-shelf__glyph {
  background: var(--sd-color-bg, #fff);
  box-shadow: inset 0 0 0 1px var(--sd-color-ring, rgba(16, 127, 255, 0.22));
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
