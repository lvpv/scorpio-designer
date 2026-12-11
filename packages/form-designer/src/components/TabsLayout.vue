<script setup lang="ts">
/**
 * 页签布局：对标验证仓 FieldTabsLayout（样式 + 每次 change 就地 commit）
 */
import { computed, inject, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import type { FormFieldNode } from '@scorpio/designer-core'
import { childrenOfTab, normalizeTabs } from '../layout/tabsLayout'
import {
  controlSortableBase,
  fieldTypeFromDragEl,
  GROUP_TAB,
  isAllowedInTabs,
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
import { SdTabsPrimitive, type SdTabsItem } from '@scorpio/designer-ui'
import CanvasField from './CanvasField.vue'

const props = defineProps<{
  node: FormFieldNode
  designing?: boolean
}>()

const emit = defineEmits<{ select: [] }>()

const injected = inject(designerRuntimeKey)
if (!injected) throw new Error('[TabsLayout] missing designerRuntime')
const runtime = injected

const designing = computed(() => props.designing !== false)
const tabItems = computed(() => normalizeTabs(props.node.props?.tabs))

const tabPrimitiveItems = computed<SdTabsItem[]>(() =>
  tabItems.value.map((tab) => ({ value: tab.key, label: tab.label })),
)

const tabPaneList = ref<FormFieldNode[]>([])

function selectTab(key: string) {
  const current = String(props.node.props?.activeTabKey || '')
  const fallback = tabItems.value[0]?.key || ''
  const active = tabItems.value.some((tab) => tab.key === current)
    ? current
    : fallback
  if (!key || key === active) return
  runtime.patchNode(props.node.code, {
    props: { ...props.node.props, activeTabKey: key },
  })
}

const activeTabKey = computed({
  get() {
    const key = String(props.node.props?.activeTabKey || '')
    if (tabItems.value.some((tab) => tab.key === key)) return key
    return tabItems.value[0]?.key || ''
  },
  set(key: string) {
    selectTab(key)
  },
})

function syncTabPaneFromField() {
  if (document.body.classList.contains('sd-dnd-active')) return

  const next = childrenOfTab(props.node.children, activeTabKey.value)
  const sameStructure =
    next.length === tabPaneList.value.length &&
    next.every((item, index) => item?.code === tabPaneList.value[index]?.code)

  if (!sameStructure) {
    tabPaneList.value = next
    return
  }

  let changed = false
  const refreshed = next.map((item, index) => {
    const cur = tabPaneList.value[index]
    if (cur === item) return cur
    changed = true
    return item
  })
  if (changed) tabPaneList.value = refreshed
}

watch(
  () =>
    [
      props.node.children,
      props.node.props?.tabs,
      props.node.props?.activeTabKey,
    ] as const,
  () => syncTabPaneFromField(),
  { immediate: true, deep: true },
)

const tabGroup = {
  name: GROUP_TAB,
  pull: true,
  /** 在 Sortable put 阶段拒绝禁入类型，避免「源已摘除 + 目标再过滤」丢字段 */
  put: (
    _to: unknown,
    _from: unknown,
    dragEl?: HTMLElement,
  ) => {
    const type = fieldTypeFromDragEl(dragEl)
    if (!type) return true
    return isAllowedInTabs(type)
  },
}

function onTabPaneChange(evt?: { added?: { element?: FormFieldNode } }) {
  const incoming = tabPaneList.value || []
  const allowed = incoming.filter((n) => isAllowedInTabs(n.type))
  const rejected = incoming.filter((n) => !isAllowedInTabs(n.type))
  tabPaneList.value = allowed
  runtime.commitTabPaneChildren(props.node.code, activeTabKey.value, allowed)
  /* 兜底：若仍有禁入项混入，挂回根画布，禁止静默丢失 */
  if (rejected.length) runtime.rescueFieldsToRoot(rejected)
  const added = evt?.added?.element
  if (!added?.code || !isAllowedInTabs(added.type)) return
  setPendingShelfSelect(added.code)
  suppressCanvasSelectClick()
  runtime.select(added.code)
}

function clearTextSelection() {
  window.getSelection?.()?.removeAllRanges?.()
}

function onTabDragStart(evt: { from?: Element }) {
  clearTextSelection()
  document.body.classList.add('sd-dnd-active')
  runtime.commitBefore()
  if (isShelfList(evt?.from)) document.body.dataset.sdShelfDrag = '1'
}

function onTabDragEnd(evt: {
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
  syncTabPaneFromField()
  delete document.body.dataset.sdShelfDrag
}

function cloneItem(item: FormFieldNode | { type?: string; code?: string }) {
  if (item && 'code' in item && item.code && 'type' in item && item.type) {
    return item as FormFieldNode
  }
  const type = (item as { type?: string })?.type
  if (!type) throw new Error('[TabsLayout] clone missing type')
  return runtime.createFieldNode(type)
}
</script>

<template>
  <!-- 预览态：整块无子字段时不渲染（CanvasField 也会挡一层） -->
  <div
    v-if="designing || tabPaneList.length || (node.children?.length ?? 0) > 0"
    class="control-tabs"
    :class="{ 'is-pane-empty': designing && !tabPaneList.length }"
    @click.stop="emit('select')"
  >
    <SdTabsPrimitive
      v-model="activeTabKey"
      class="control-tabs__bar"
      :items="tabPrimitiveItems"
      variant="segment"
      list-only
    />
    <draggable
      v-if="designing"
      v-model="tabPaneList"
      class="tabs-pane__draggable"
      :class="{ empty: !tabPaneList.length }"
      item-key="code"
      :animation="controlSortableBase.animation"
      :ghost-class="controlSortableBase.ghostClass"
      :chosen-class="controlSortableBase.chosenClass"
      :drag-class="controlSortableBase.dragClass"
      :force-fallback="controlSortableBase.forceFallback"
      :fallback-class="controlSortableBase.fallbackClass"
      :fallback-tolerance="controlSortableBase.fallbackTolerance"
      :empty-insert-threshold="controlSortableBase.emptyInsertThreshold"
      :invert-swap="true"
      :direction="'vertical'"
      :filter="SORTABLE_FILTER"
      :prevent-on-filter="true"
      :group="tabGroup"
      :clone="cloneItem"
      :move="syncDragMirrorWidth"
      :revert-on-spill="true"
      @start="onTabDragStart"
      @end="onTabDragEnd"
      @change="onTabPaneChange"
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
    <!-- 预览：当前页无内容则不占内容区；其它页有字段时仍显示页签条 -->
    <div
      v-else-if="tabPaneList.length"
      class="tabs-pane__draggable is-preview"
    >
      <CanvasField
        v-for="child in tabPaneList"
        :key="child.code"
        :node="child"
        :designing="false"
      />
    </div>
  </div>
</template>

<style scoped>
.control-tabs {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  overflow: hidden;
}
.control-tabs__bar {
  padding: 8px;
  box-sizing: border-box;
  /* 顶栏浅底 / 内容区主面，跟随主题令牌 */
  background: var(--sd-color-surface, #f7f8fa);
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
}
.tabs-pane__draggable {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  min-height: 96px;
  padding: 8px 8px 40px;
  row-gap: 8px;
  background: var(--sd-color-bg, #fff);
}
.tabs-pane__draggable.is-preview {
  min-height: 0;
  padding: 8px;
}
.tabs-pane__draggable.empty {
  align-items: stretch;
  justify-content: flex-start;
  min-height: 0;
  margin: 0;
  /* 四周等距，虚线框视觉居中 */
  padding: 8px;
  color: var(--sd-color-muted, #8f959e);
  font-size: 13px;
}
.tabs-pane__draggable.empty::after {
  content: '从左侧拖拽来添加字段';
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 72px;
  padding: 12px;
  border: 1px dashed var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  pointer-events: none;
}
</style>
