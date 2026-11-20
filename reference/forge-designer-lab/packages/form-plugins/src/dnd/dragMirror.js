/** 拖影宽度跟随当前落点容器（氚云：进列槽即收窄到列宽） */

function mirrorEl() {
  return document.querySelector('.control__drag') || document.querySelector('.sortable-drag')
}

/**
 * Sortable / vuedraggable move 钩子：按目标列表宽度收缩拖影。
 * @returns {true} 始终允许移动（容量由 group.put 控制）
 */
export function syncDragMirrorWidth(evt) {
  const mirror = mirrorEl()
  const to = evt?.to
  if (!mirror || !to)
    return true

  let width = 0
  if (to.classList?.contains('control-layout__draggable'))
    width = to.getBoundingClientRect().width
  else if (to.classList?.contains('control-container__draggable'))
    width = to.getBoundingClientRect().width
  else {
    const col = to.closest?.('.control-layout__draggable')
    const canvas = to.closest?.('.control-container__draggable')
    if (col)
      width = col.getBoundingClientRect().width
    else if (canvas)
      width = canvas.getBoundingClientRect().width
  }

  if (width > 0) {
    const px = `${Math.round(width)}px`
    mirror.style.boxSizing = 'border-box'
    mirror.style.width = px
    mirror.style.maxWidth = px
    mirror.style.minWidth = '0'
  }
  return true
}

export function resetDragMirrorWidth() {
  const mirror = mirrorEl()
  if (!mirror)
    return
  mirror.style.width = ''
  mirror.style.maxWidth = ''
  mirror.style.minWidth = ''
}
