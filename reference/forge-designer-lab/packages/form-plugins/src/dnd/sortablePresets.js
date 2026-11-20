/** 氚云 formDesigner 同款 Sortable 预设（chunk 246 / 647） */

export const CONTROL_GHOST = 'control__ghost'
export const CONTROL_CHOSEN = 'control__chosen'
export const CONTROL_DRAG = 'control__drag'
export const CONTROL_FALLBACK = 'control__fallback'

export const PANEL_GHOST = 'panel__ghost'
export const PANEL_CHOSEN = 'panel__chosen'
export const PANEL_DRAG = 'panel__drag'
export const PANEL_FALLBACK = 'panel__fallback'

/** 排除工具条 / 列交换 / 分组折叠，避免误拖起整行 */
export const SORTABLE_FILTER = '.btn-change,.tools,.tools *,.title-icon,.title-icon *,.grid-col__tools,.grid-col__tools *,.grid-col__resize'

/** 顶层画布 + 列槽共用的控件拖拽视觉 */
export const controlSortableBase = {
  animation: 300,
  ghostClass: CONTROL_GHOST,
  chosenClass: CONTROL_CHOSEN,
  dragClass: CONTROL_DRAG,
  fallbackClass: CONTROL_FALLBACK,
  forceFallback: true,
  fallbackTolerance: 20,
  scroll: true,
  filter: SORTABLE_FILTER,
  preventOnFilter: true,
}

/** 左侧货架 */
export const panelSortableBase = {
  animation: 300,
  ghostClass: PANEL_GHOST,
  chosenClass: PANEL_CHOSEN,
  dragClass: PANEL_DRAG,
  fallbackClass: PANEL_FALLBACK,
  forceFallback: true,
  fallbackTolerance: 20,
  sort: false,
}

export const GROUP_SHELF = 'form-designer'
export const GROUP_CANVAS = 'default-designer'
export const GROUP_LAYOUT = 'layout-designer'
/** 氚云 grid-designer：子表列横向列表 */
export const GROUP_GRID = 'grid-designer'
/** 氚云 tab-designer：当前页签内容区 */
export const GROUP_TAB = 'tab-designer'

/** 一行多列不允许嵌套的类型 */
export const LAYOUT_FORBIDDEN = new Set(['columnLayout', 'tabs', 'subTable'])

/** 子表列不允许再放的布局/容器类（对齐氚云布局控件） */
export const SUBTABLE_FORBIDDEN = new Set([
  'columnLayout',
  'tabs',
  'subTable',
  'groupTitle',
  'description',
])

export function isAllowedInColumn(field) {
  if (!field)
    return false
  return !LAYOUT_FORBIDDEN.has(field.componentKey)
}

export function isAllowedInSubTable(field) {
  if (!field)
    return false
  return !SUBTABLE_FORBIDDEN.has(field.componentKey)
}

/** 标签页内暂不允许再嵌套同级布局容器 */
export const TABS_FORBIDDEN = new Set(['tabs', 'subTable'])

export function isAllowedInTabs(field) {
  if (!field)
    return false
  return !TABS_FORBIDDEN.has(field.componentKey)
}
