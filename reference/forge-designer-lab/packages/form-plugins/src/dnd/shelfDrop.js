/** 左侧货架拖入：仅在合法落点松手才保留；spill / 画布外松手丢弃 clone */

export const SHELF_LIST_CLASS = 'design-panel__draggable'
export const CANVAS_LIST_CLASS = 'control-container__draggable'
export const COLUMN_LIST_CLASS = 'control-layout__draggable'
export const GRID_LIST_CLASS = 'grid-view__draggable'
export const TAB_LIST_CLASS = 'tabs-pane__draggable'

export function isShelfList(el) {
  return !!el?.classList?.contains(SHELF_LIST_CLASS)
}

export function isValidDropList(el) {
  return !!el?.classList?.contains(CANVAS_LIST_CLASS)
    || !!el?.classList?.contains(COLUMN_LIST_CLASS)
    || !!el?.classList?.contains(GRID_LIST_CLASS)
    || !!el?.classList?.contains(TAB_LIST_CLASS)
}

export function isShelfCloneEvent(evt) {
  return isShelfList(evt?.from) && (evt?.pullMode === 'clone' || evt?.pullMode === true)
}

/** 根据松手坐标判断是否落在画布/列槽（避开拖影） */
export function hitValidDropZone(evt) {
  const oe = evt?.originalEvent
  if (!oe || oe.clientX == null)
    return isValidDropList(evt?.to)

  const mirror = document.querySelector('.control__drag, .panel__drag, .sortable-drag')
  const prev = mirror?.style.visibility
  if (mirror)
    mirror.style.visibility = 'hidden'

  const under = document.elementFromPoint(oe.clientX, oe.clientY)

  if (mirror)
    mirror.style.visibility = prev || ''

  if (!under)
    return false
  // 落在字段/画布列表/列槽/子表列区内均算有效
  return !!(
    under.closest(`.${CANVAS_LIST_CLASS}`)
    || under.closest(`.${COLUMN_LIST_CLASS}`)
    ||     under.closest(`.${GRID_LIST_CLASS}`)
    || under.closest(`.${TAB_LIST_CLASS}`)
    || under.closest('.sheet .field')
  )
}

export function fieldIdFromSortableItem(itemEl) {
  if (!itemEl)
    return ''
  return itemEl.getAttribute?.('data-field-id')
    || itemEl.querySelector?.('[data-field-id]')?.getAttribute('data-field-id')
    || ''
}
