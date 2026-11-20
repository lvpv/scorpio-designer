/** 氚云式拖拽幽灵：跟随指针的小磁贴，替代浏览器默认虚影 */

let ghostEl = null

export function setDragGhost(event, { label, iconText = '控件' } = {}) {
  clearDragGhost()
  const el = document.createElement('div')
  el.className = 'forge-drag-ghost'
  el.innerHTML = `<span class="g-icon">${escapeHtml(iconText.slice(0, 1))}</span><span class="g-label">${escapeHtml(label || '控件')}</span>`
  Object.assign(el.style, {
    position: 'fixed',
    top: '-1000px',
    left: '-1000px',
    zIndex: '99999',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    height: '36px',
    padding: '0 12px',
    border: '1px solid #9fc2ff',
    borderRadius: '4px',
    background: '#fff',
    color: '#1f2329',
    font: '12px/1 "PingFang SC", "Helvetica Neue", sans-serif',
    boxShadow: '0 8px 24px rgba(31,35,41,0.16)',
    pointerEvents: 'none',
    whiteSpace: 'nowrap',
  })
  const icon = el.querySelector('.g-icon')
  if (icon) {
    Object.assign(icon.style, {
      display: 'grid',
      placeItems: 'center',
      width: '18px',
      height: '18px',
      borderRadius: '4px',
      background: '#e8f1ff',
      color: '#2d7bff',
      fontSize: '11px',
      fontWeight: '600',
    })
  }
  document.body.appendChild(el)
  ghostEl = el
  const rect = el.getBoundingClientRect()
  event.dataTransfer?.setDragImage(el, Math.min(24, rect.width / 4), rect.height / 2)
  // 下一帧清掉 DOM 幽灵（浏览器已截图到 drag image）
  requestAnimationFrame(() => {
    requestAnimationFrame(() => clearDragGhost())
  })
}

export function clearDragGhost() {
  if (ghostEl?.parentNode)
    ghostEl.parentNode.removeChild(ghostEl)
  ghostEl = null
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
