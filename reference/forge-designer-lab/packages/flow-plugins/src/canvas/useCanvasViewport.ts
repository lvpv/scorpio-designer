/**
 * 画布视口：平移 / 缩放 / 坐标换算
 *
 * 缩放策略：不用 CSS transform:scale（会让文字发虚），
 * 只 translate 平移；zoom 交给业务侧对坐标/尺寸做乘法重排，文字按真实字号重绘。
 */
// @ts-nocheck
import { computed, reactive, ref } from 'vue'
import { nodeRect } from '@forge/flow-geometry'

const DEFAULT_VIEW = { x: 40, y: 24, zoom: 1 }

/**
 * @param {{ board?: import('vue').Ref<HTMLElement|null> }} opts
 */
export function useCanvasViewport(opts = {}) {
  const board = opts.board || ref(null)
  const view = reactive({ ...DEFAULT_VIEW })
  const spaceDown = ref(false)
  const panning = reactive({ on: false, sx: 0, sy: 0, vx: 0, vy: 0 })

  /** 仅整数平移；不用 translate3d/will-change，减少合成层导致的发虚 */
  const worldStyle = computed(() => ({
    transform: `translate(${Math.round(view.x)}px, ${Math.round(view.y)}px)`,
    '--fd-zoom': String(view.zoom),
  }))

  const zoomLabel = computed(() => `${Math.round(view.zoom * 100)}%`)

  function worldFromClient(clientX, clientY) {
    const el = board.value
    if (!el)
      return { x: 0, y: 0 }
    const rect = el.getBoundingClientRect()
    return {
      x: (clientX - rect.left - view.x) / view.zoom,
      y: (clientY - rect.top - view.y) / view.zoom,
    }
  }

  function clampZoom(z) {
    return Math.min(1.6, Math.max(0.4, +Number(z).toFixed(2)))
  }

  function onWheel(event) {
    if (event.ctrlKey || event.metaKey) {
      const delta = event.deltaY > 0 ? -0.1 : 0.1
      view.zoom = clampZoom(view.zoom + delta)
      return
    }
    view.x = Math.round(view.x - event.deltaX)
    view.y = Math.round(view.y - event.deltaY)
  }

  function startPan(event) {
    if (event.button !== 0 && event.button !== 1)
      return
    panning.on = true
    panning.sx = event.clientX
    panning.sy = event.clientY
    panning.vx = view.x
    panning.vy = view.y
    window.addEventListener('pointermove', onPanMove)
    window.addEventListener('pointerup', endPan)
  }

  function onPanMove(event) {
    if (!panning.on)
      return
    view.x = Math.round(panning.vx + (event.clientX - panning.sx))
    view.y = Math.round(panning.vy + (event.clientY - panning.sy))
  }

  function endPan() {
    panning.on = false
    window.removeEventListener('pointermove', onPanMove)
    window.removeEventListener('pointerup', endPan)
  }

  function resetToOrigin() {
    endPan()
    view.x = DEFAULT_VIEW.x
    view.y = DEFAULT_VIEW.y
    view.zoom = DEFAULT_VIEW.zoom
  }

  /**
   * 复位：固定 100% 缩放（节点保持设计尺寸），仅平移到内容居中。
   * @param {Array<object>|null|undefined} nodes
   */
  function resetView(nodes) {
    endPan()
    view.zoom = 1
    const list = Array.isArray(nodes) ? nodes : []
    if (!list.length) {
      view.x = DEFAULT_VIEW.x
      view.y = DEFAULT_VIEW.y
      return
    }

    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const node of list) {
      const r = nodeRect(node)
      minX = Math.min(minX, r.x)
      minY = Math.min(minY, r.y)
      maxX = Math.max(maxX, r.x + r.w)
      maxY = Math.max(maxY, r.y + r.h)
    }
    if (!Number.isFinite(minX)) {
      view.x = DEFAULT_VIEW.x
      view.y = DEFAULT_VIEW.y
      return
    }

    const el = board.value
    const bw = Math.max(120, el?.clientWidth || 800)
    const bh = Math.max(120, el?.clientHeight || 600)
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    view.x = Math.round(bw / 2 - cx)
    view.y = Math.round(bh / 2 - cy)
  }

  function zoomIn() {
    view.zoom = clampZoom(view.zoom + 0.1)
  }

  function zoomOut() {
    view.zoom = clampZoom(view.zoom - 0.1)
  }

  function onKeyDown(event) {
    if (event.code === 'Space' && !['INPUT', 'TEXTAREA'].includes(event.target?.tagName)) {
      event.preventDefault()
      spaceDown.value = true
    }
  }

  function onKeyUp(event) {
    if (event.code === 'Space')
      spaceDown.value = false
  }

  function bindSpaceKeys() {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
  }

  function unbindSpaceKeys() {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
  }

  return {
    board,
    view,
    spaceDown,
    panning,
    worldFromClient,
    worldStyle,
    zoomLabel,
    onWheel,
    startPan,
    endPan,
    resetView,
    resetToOrigin,
    zoomIn,
    zoomOut,
    bindSpaceKeys,
    unbindSpaceKeys,
    onSpaceKeyDown: onKeyDown,
    onSpaceKeyUp: onKeyUp,
  }
}
