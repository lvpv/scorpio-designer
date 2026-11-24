/**
 * 拖影宽度跟随落点（对标验证仓 / 氚云 dragMirror）
 *
 * 只改画布字段跟手节点的 width；**绝不改 left/top**——
 * forceFallback 的坐标由 Sortable 按光标维护，改 left 就会不跟手。
 * 货架磁贴（.panel__drag）一律不动尺寸。
 */

function canvasMirrorEl(): HTMLElement | null {
  const el =
    (document.querySelector('.control__drag') as HTMLElement | null) ||
    (document.querySelector('.sortable-drag') as HTMLElement | null)
  if (!el) return null
  if (
    el.classList.contains('panel__drag') ||
    el.classList.contains('panel__fallback') ||
    el.classList.contains('sd-shelf__item')
  ) {
    return null
  }
  return el
}

function resolveDropListWidth(to: HTMLElement): number {
  if (
    to.classList.contains('control-layout__draggable') ||
    to.classList.contains('control-container__draggable') ||
    to.classList.contains('tabs-pane__draggable')
  ) {
    return to.getBoundingClientRect().width
  }
  const col = to.closest('.control-layout__draggable') as HTMLElement | null
  if (col) return col.getBoundingClientRect().width
  const tab = to.closest('.tabs-pane__draggable') as HTMLElement | null
  if (tab) return tab.getBoundingClientRect().width
  const canvas = to.closest('.control-container__draggable') as HTMLElement | null
  if (canvas) return canvas.getBoundingClientRect().width
  return 0
}

/** Sortable move：按目标列表宽度收缩画布拖影（只动宽，不动坐标） */
export function syncDragMirrorWidth(evt: {
  to?: HTMLElement
  related?: HTMLElement
  from?: HTMLElement
}): boolean {
  const to = evt?.to
  const mirror = canvasMirrorEl()
  if (!mirror || !to) return true

  const width = resolveDropListWidth(to)
  if (width <= 0) return true

  const px = `${Math.round(width)}px`
  mirror.style.boxSizing = 'border-box'
  mirror.style.width = px
  mirror.style.maxWidth = px
  mirror.style.minWidth = '0'
  return true
}

export function resetDragMirrorWidth(): void {
  const mirror = canvasMirrorEl()
  if (!mirror) return
  mirror.style.width = ''
  mirror.style.maxWidth = ''
  mirror.style.minWidth = ''
}
