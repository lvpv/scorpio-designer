/** 货架 clone：仅合法落点保留；spill / 画布外丢弃 */

export const SHELF_LIST_CLASS = 'design-panel__draggable'
export const CANVAS_LIST_CLASS = 'control-container__draggable'
export const COLUMN_LIST_CLASS = 'control-layout__draggable'
export const TAB_LIST_CLASS = 'tabs-pane__draggable'

export function isShelfList(el: Element | null | undefined): boolean {
  return !!el?.classList?.contains(SHELF_LIST_CLASS)
}

export function isValidDropList(el: Element | null | undefined): boolean {
  return (
    !!el?.classList?.contains(CANVAS_LIST_CLASS) ||
    !!el?.classList?.contains(COLUMN_LIST_CLASS) ||
    !!el?.classList?.contains(TAB_LIST_CLASS)
  )
}

export function isShelfCloneEvent(evt: {
  from?: Element
  pullMode?: string | boolean
}): boolean {
  return (
    isShelfList(evt?.from) &&
    (evt?.pullMode === 'clone' || evt?.pullMode === true)
  )
}

/** 根据松手坐标判断是否落在画布/列槽（避开拖影；落在货架 = 取消） */
export function hitValidDropZone(evt: {
  originalEvent?: { clientX?: number; clientY?: number }
  to?: Element
}): boolean {
  if (evt?.to?.closest?.('.sd-shelf')) return false

  const oe = evt?.originalEvent
  const x = oe?.clientX
  const y = oe?.clientY
  if (x == null || y == null) return isValidDropList(evt?.to)

  const mirror = document.querySelector(
    '.control__drag, .panel__drag, .sortable-drag',
  ) as HTMLElement | null
  const prev = mirror?.style.visibility
  if (mirror) mirror.style.visibility = 'hidden'
  const under = document.elementFromPoint(x, y)
  if (mirror) mirror.style.visibility = prev || ''

  if (!under) return false
  if (under.closest('.sd-shelf, .sd-designer__left')) return false
  return !!(
    under.closest(`.${CANVAS_LIST_CLASS}`) ||
    under.closest(`.${COLUMN_LIST_CLASS}`) ||
    under.closest(`.${TAB_LIST_CLASS}`) ||
    under.closest('.sd-canvas-field')
  )
}

export function fieldIdFromSortableItem(
  itemEl: Element | null | undefined,
): string {
  if (!itemEl) return ''
  return (
    itemEl.getAttribute?.('data-field-id') ||
    itemEl.querySelector?.('[data-field-id]')?.getAttribute('data-field-id') ||
    ''
  )
}

/** 本次货架 clone 应选中的 code（clone / change 写入，end 读取） */
let pendingShelfSelectCode: string | null = null

export function setPendingShelfSelect(code: string | null) {
  pendingShelfSelectCode = code || null
}

export function peekPendingShelfSelect(): string | null {
  return pendingShelfSelectCode
}

export function takePendingShelfSelect(): string | null {
  const code = pendingShelfSelectCode
  pendingShelfSelectCode = null
  return code
}

/**
 * 拖放松手后浏览器常会再冒一次 click，误选中落点下旧控件或点空白取消选中。
 * 只靠 sdNoSelectClick，避免把「程序化选中」也挡掉。
 */
export function suppressCanvasSelectClick(ms = 200) {
  document.body.dataset.sdNoSelectClick = '1'
  window.setTimeout(() => {
    delete document.body.dataset.sdNoSelectClick
  }, ms)
}

export function shouldIgnoreCanvasSelectClick(): boolean {
  return document.body.dataset.sdNoSelectClick === '1'
}
