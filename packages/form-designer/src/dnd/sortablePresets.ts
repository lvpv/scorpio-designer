/**
 * 对标验证仓 / 氚云 Sortable 预设。
 * 性能契约：拖中只跑 Sortable DOM 算法；数据就地 splice —— 见 ./dndContract.ts
 */

export const CONTROL_GHOST = 'control__ghost'
export const CONTROL_CHOSEN = 'control__chosen'
export const CONTROL_DRAG = 'control__drag'
export const CONTROL_FALLBACK = 'control__fallback'

export const PANEL_GHOST = 'panel__ghost'
export const PANEL_CHOSEN = 'panel__chosen'
export const PANEL_DRAG = 'panel__drag'
export const PANEL_FALLBACK = 'panel__fallback'

/** 排除工具条 / 列交换（对齐 lab SORTABLE_FILTER） */
export const SORTABLE_FILTER =
  '.btn-change,.btn-change *,.sd-canvas-field__tools,.sd-canvas-field__tools *,.tools,.tools *,.title-icon,.title-icon *,.sd-group-title__toggle,.sd-group-title__toggle *,.grid-col__tools,.grid-col__tools *,.grid-col__resize'

/**
 * 根画布排除「嵌套列表里的子字段」，但不过滤空槽本身：
 * - 点子字段 → 外层不拖，由列/页签 Sortable 处理
 * - 点空槽/容器空白 → 可拖起整块「一行多列 / 页签」（否则整容器拖不动）
 */
export const CANVAS_SORTABLE_FILTER = `${SORTABLE_FILTER},.control-layout__draggable .sd-canvas-field,.control-layout__draggable .sd-canvas-field *,.tabs-pane__draggable .sd-canvas-field,.tabs-pane__draggable .sd-canvas-field *,.grid-view__draggable .grid-col,.grid-view__draggable .grid-col *`

/** 画布 / 容器控件列表（对齐验证仓） */
export const controlSortableBase = {
  animation: 300,
  ghostClass: CONTROL_GHOST,
  chosenClass: CONTROL_CHOSEN,
  dragClass: CONTROL_DRAG,
  fallbackClass: CONTROL_FALLBACK,
  forceFallback: true,
  fallbackTolerance: 20,
  /** 靠近列表边缘也可插入（页签内「拖到多列上方」靠这个 + 设计态边距） */
  emptyInsertThreshold: 48,
  scroll: true,
  filter: SORTABLE_FILTER,
  preventOnFilter: true,
} as const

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
} as const

/**
 * 货架独立 clone；画布 / 多列 / 页签共用同一 group。
 * 不可变 schema 下分名跨组经常丢落点；容量/类型仍由各自 put / change 约束。
 */
export const GROUP_SHELF = 'scorpio-shelf'
export const GROUP_DESIGNER = 'scorpio-designer'
export const GROUP_CANVAS = GROUP_DESIGNER
export const GROUP_LAYOUT = GROUP_DESIGNER
export const GROUP_TAB = GROUP_DESIGNER

/**
 * 容器禁入 · 对齐氚云 nonsupportControlTypes
 * 权威结论：docs/02-phase1/16-布局控件嵌套规则-氚云对照.md
 *
 * 一行多列 FormLayout：禁 描述/分组/子表/多列/页签
 */
export const LAYOUT_FORBIDDEN = new Set([
  'column',
  'tabs',
  'subTable',
  'groupTitle',
  'description',
])

/**
 * 标签页 FormTab：仅禁 分组标题、嵌套页签
 * （子表 / 一行多列 / 描述说明 均可放入页签）
 */
export const TABS_FORBIDDEN = new Set(['tabs', 'groupTitle'])

/**
 * 子表 FormGridView：禁布局 + 系统字段 + 按钮/签章类（有 type 则禁）
 */
export const SUBTABLE_FORBIDDEN = new Set([
  'subTable',
  'tabs',
  'column',
  'groupTitle',
  'description',
  'seqNo',
  'createdBy',
  'owner',
  'ownerDept',
  'createdTime',
  'modifiedTime',
  'system',
  'button',
  'esign',
  'faceRecognition',
])

/** 子表列 Sortable 独立 group：pull false，不可拖出子表 */
export const GROUP_GRID = 'scorpio-grid'

export function isAllowedInLayout(type: string): boolean {
  return !LAYOUT_FORBIDDEN.has(type)
}

export function isAllowedInTabs(type: string): boolean {
  return !TABS_FORBIDDEN.has(type)
}

export function isAllowedInSubTable(type: string): boolean {
  return !SUBTABLE_FORBIDDEN.has(type)
}

export function fieldTypeFromDragEl(dragEl: HTMLElement | null | undefined): string {
  if (!dragEl) return ''
  return (
    dragEl.getAttribute?.('data-field-type') ||
    dragEl.querySelector?.('[data-field-type]')?.getAttribute('data-field-type') ||
    ''
  )
}
