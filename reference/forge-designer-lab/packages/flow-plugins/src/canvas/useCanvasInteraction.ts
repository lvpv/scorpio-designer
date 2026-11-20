/**
 * 画布指针交互：连线/拖节点/框选/折段/标签/端点/缩放
 */
// @ts-nocheck — 交互面大，类型随拆分逐步补全
import { computed, reactive, ref } from 'vue'
import {
  approachPortDock,
  arrowPolygon,
  calculateDock,
  dirToCode,
  draftOrthoPoints,
  dragSegment,
  inferEndDirection,
  nodeRect,
  pointAtPolylineRatio,
  pointsToPath,
  portPoint,
  projectOntoPolyline,
  recalculatePoints,
  resolveLabelAnchor,
  slideLabelOnPolyline,
  snapAssist,
} from '@forge/flow-geometry'
import { nodeById } from '../flowHelpers.js'
import { canNodeBeSource, canNodeBeTarget } from './nodePortRules'
import { hitPortAt as hitPortAtNodes } from './hitPortAt'
import { isEdgeHighlighted as isEdgeHighlightedState } from './edgeHighlight'
import { buildEdgeViewModel, EdgeRenderCache } from './useEdgeRender'

/**
 * @param {{
 *   flow: any,
 *   registry: any,
 *   designing: import('vue').Ref<boolean> | import('vue').ComputedRef<boolean>,
 *   previewing: import('vue').Ref<boolean> | import('vue').ComputedRef<boolean>,
 *   worldFromClient: (x: number, y: number) => { x: number, y: number },
 *   startPan: (e: PointerEvent) => void,
 *   endPan: () => void,
 *   spaceDown: import('vue').Ref<boolean>,
 *   panning: { on: boolean },
 *   board: import('vue').Ref,
 *   view: { zoom: number },
 *   onSpaceKeyDown: (e: KeyboardEvent) => void,
 * }} ctx
 */
export function useCanvasInteraction(ctx) {
  const {
    flow,
    registry,
    designing,
    previewing,
    worldFromClient,
    startPan,
    endPan,
    spaceDown,
    panning,
    board,
    view,
    onSpaceKeyDown,
  } = ctx

  const flowingEdgeId = computed(() => flow.playback?.flowingEdgeId || '')
  const flowProgress = computed(() => flow.playback?.flowProgress ?? 0)

const linkDraft = reactive({ nodeId: '', direction: '', x: 0, y: 0 })
/** 从端口按下拖出连线（氚云：hover 出端口 → 十字 → 按住拖线） */
const linkDrag = reactive({ active: false })
const hoverNodeId = ref('')
const cursor = reactive({ x: 0, y: 0 })
const dragging = reactive({
  active: false,
  ids: [],
  origin: [],
  /** 两端都在选中集内的边：拖前折点快照，随节点整体平移 */
  edgeOrigins: [],
  startX: 0,
  startY: 0,
})
const marquee = reactive({ on: false, x0: 0, y0: 0, x1: 0, y1: 0 })
const guides = ref([])
const bendDrag = reactive({ edgeId: '', segIndex: -1, points: [], axis: '' })
/** 拖连线端点换端口：which=start|end */
const endpointDrag = reactive({
  active: false,
  edgeId: '',
  which: '',
  x: 0,
  y: 0,
})
const labelDrag = reactive({
  active: false,
  edgeId: '',
  x: 0,
  y: 0,
  /** 粘住的折线段；竖直段左右拖不会跳到水平段 */
  segmentIndex: 0,
})
const resizeDrag = reactive({
  active: false,
  id: '',
  corner: '',
  startX: 0,
  startY: 0,
  ox: 0,
  oy: 0,
  ow: 0,
  oh: 0,
})

const linkTool = computed(() => flow.state.linkTool)
const boardClass = computed(() => ({
  linking: linkTool.value || !!linkDraft.nodeId,
  panning: panning.on || spaceDown.value,
  // 拖折段时锁定双向箭头光标，避免移出圆点后光标闪回
  'bend-ns': bendDrag.edgeId && bendDrag.axis === 'h',
  'bend-ew': bendDrag.edgeId && bendDrag.axis === 'v',
  'endpoint-drag': endpointDrag.active,
}))

/** 拖端点时的端口吸附（仅作用于当前选中连线） */
const endpointDock = computed(() => {
  if (!endpointDrag.active || !endpointDrag.edgeId)
    return null
  const edge = flow.model.edges.find(e => e.id === endpointDrag.edgeId)
  if (!edge)
    return null
  const allowStart = endpointDrag.which === 'start'
  const dock = hitPortAt(endpointDrag.x, endpointDrag.y, 12)
    || approachPortDock(flow.model.nodes, endpointDrag.x, endpointDrag.y, '', { allowStart })
    || calculateDock(flow.model.nodes, endpointDrag.x, endpointDrag.y, '', { allowStart })
  if (!dock)
    return null
  const node = nodeById(flow.model, dock.nodeId)
  if (!node)
    return null
  if (endpointDrag.which === 'start') {
    if (!canNodeBeSource(node, registry) || dock.nodeId === edge.target)
      return null
  }
  else if (!canNodeBeTarget(node, registry) || dock.nodeId === edge.source) {
    return null
  }
  return dock
})

/** R2-5：边几何 dirty cache；平移不改 key，仅节点/边数据变更时重算 */
const edgeRenderCache = new EdgeRenderCache()

const renderedEdges = computed(() => {
  return flow.model.edges.map(edge => buildEdgeViewModel({
    edge,
    from: nodeById(flow.model, edge.source),
    to: nodeById(flow.model, edge.target),
    bendDrag,
    endpointDrag,
    liveEndpointPoints,
    labelDrag,
    isEdgeHighlighted,
    selectedEdgeId: flow.state.selectedEdgeId,
    cache: edgeRenderCache,
  })).filter(Boolean)
})

const labeledEdges = computed(() => renderedEdges.value.filter(item => item.labelText))

/** 圆点位置：按折线弧长比例插值（rAF 驱动 flowProgress，可见滑行过程） */
const flowDot = computed(() => {
  if (!previewing.value || !flowingEdgeId.value)
    return null
  const item = renderedEdges.value.find(e => e.edge.id === flowingEdgeId.value)
  if (!item?.points?.length)
    return null
  return pointAtPolylineRatio(item.points, flowProgress.value)
})

/** 拖起/终点时正交预览（吸附则贴端口） */
function liveEndpointPoints(edge, from, to) {
  const dock = endpointDock.value
  const free = dock
    ? { x: dock.x, y: dock.y, direction: dock.direction }
    : { x: endpointDrag.x, y: endpointDrag.y, direction: '' }
  if (endpointDrag.which === 'start') {
    const end = portPoint(nodeRect(to), edge.endDirection || 'top')
    const start = { x: free.x, y: free.y }
    const sDir = free.direction || edge.startDirection || 'bottom'
    const eDir = edge.endDirection || 'top'
    return recalculatePoints(dirToCode(sDir), dirToCode(eDir), start, end)
  }
  const start = portPoint(nodeRect(from), edge.startDirection || 'bottom')
  const end = { x: free.x, y: free.y }
  const sDir = edge.startDirection || 'bottom'
  const eDir = free.direction || inferEndDirection(sDir, start, end)
  return recalculatePoints(dirToCode(sDir), dirToCode(eDir), start, end)
}

/** 单选连线，或多选时两端都在选中集内 → 高亮（回流线随组移动时可见） */
function isEdgeHighlighted(edge) {
  return isEdgeHighlightedState(edge, flow.state)
}

/**
 * 拖线吸附目标：精确端口 → 外侧接近预吸（提前拐角+箭头朝向）→ 贴边。
 * 预吸与松手同一套，避免「看见已吸、松手又没连上」。
 */
function resolveLinkDock(worldX, worldY, sourceId) {
  return hitPortAt(worldX, worldY, 12, sourceId)
    || approachPortDock(flow.model.nodes, worldX, worldY, sourceId)
    || calculateDock(flow.model.nodes, worldX, worldY, sourceId)
}

const linkDock = computed(() => {
  if (!linkDraft.nodeId)
    return null
  return resolveLinkDock(cursor.x, cursor.y, linkDraft.nodeId)
})

const draftPoints = computed(() => {
  if (!linkDraft.nodeId)
    return []
  const from = nodeById(flow.model, linkDraft.nodeId)
  if (!from)
    return []
  const dock = linkDock.value
  const end = dock ? { x: dock.x, y: dock.y } : { x: cursor.x, y: cursor.y }
  const start = portPoint(nodeRect(from), linkDraft.direction || 'bottom')
  const endDir = dock?.direction || inferEndDirection(linkDraft.direction || 'bottom', start, end)
  return draftOrthoPoints(from, linkDraft.direction || 'bottom', end, endDir)
})

const draftPath = computed(() => pointsToPath(draftPoints.value))
const draftArrow = computed(() => arrowPolygon(draftPoints.value))

function showPorts(node) {
  if (!designing.value)
    return false
  if (linkTool.value || linkDraft.nodeId || endpointDrag.active)
    return true
  if (hoverNodeId.value === node.id)
    return true
  return isNodeSurfaceSelected(node)
}

/** 节点选中（非连线选中）时抬高整块，端口盖过连线；选中连线时仍让线端点在上 */
function isNodeSurfaceSelected(node) {
  return flow.state.selectedIds.includes(node.id) && !flow.state.selectedEdgeId
}

/** 悬停/选中/连线中的节点抬到线层之上，保证四端口可见 */
function isNodeRaised(node) {
  if (linkDraft.nodeId || linkTool.value || endpointDrag.active)
    return true
  if (hoverNodeId.value === node.id)
    return true
  return isNodeSurfaceSelected(node)
}

function nodeHot(node) {
  return hoverNodeId.value === node.id || isNodeSurfaceSelected(node)
}

function onNodeEnter(node) {
  if (!designing.value)
    return
  hoverNodeId.value = node.id
}

function onNodeLeave(node) {
  if (hoverNodeId.value === node.id)
    hoverNodeId.value = ''
}

function onDrop(event) {
  const type = event.dataTransfer?.getData('application/forge-node')
  if (!type || !designing.value || !board.value)
    return
  const world = worldFromClient(event.clientX, event.clientY)
  flow.placeNode(type, world.x - 61, world.y - 21)
}

function cancelLinkDraft() {
  linkDraft.nodeId = ''
  linkDraft.direction = ''
  linkDrag.active = false
}

function onPortPointer(event, node, direction) {
  if (!designing.value || event.button !== 0)
    return
  event.stopPropagation()
  event.preventDefault()

  if (!canNodeBeSource(node, registry))
    return

  linkDraft.nodeId = node.id
  linkDraft.direction = direction
  const world = worldFromClient(event.clientX, event.clientY)
  cursor.x = world.x
  cursor.y = world.y
  linkDrag.active = true
  window.addEventListener('pointermove', onLinkDragMove)
  window.addEventListener('pointerup', endLinkDrag)
}

function onLinkDragMove(event) {
  if (!linkDraft.nodeId)
    return
  const world = worldFromClient(event.clientX, event.clientY)
  cursor.x = world.x
  cursor.y = world.y
}

function endLinkDrag(event) {
  window.removeEventListener('pointermove', onLinkDragMove)
  window.removeEventListener('pointerup', endLinkDrag)
  if (!linkDrag.active || !linkDraft.nodeId) {
    linkDrag.active = false
    return
  }
  linkDrag.active = false
  const world = worldFromClient(event.clientX, event.clientY)
  const sourceId = linkDraft.nodeId
  // 优先精确命中四端口（含边中点），再回退边吸附；避免边吸附误判导致「边上端口连不上」
  const hit = resolveLinkDock(world.x, world.y, sourceId)
    || hitPortAt(world.x, world.y, 18, sourceId)
  if (hit && hit.nodeId !== sourceId) {
    const target = nodeById(flow.model, hit.nodeId)
    if (target && canNodeBeTarget(target, registry)) {
      const edge = flow.connectNodes(sourceId, hit.nodeId, {
        startDirection: linkDraft.direction || 'bottom',
        endDirection: hit.direction || 'top',
      })
      cancelLinkDraft()
      if (linkTool.value)
        flow.toggleLinkTool(false)
      if (!edge && !flow.state.linkWarn)
        flow.state.linkWarn = '无法连接到该节点'
      return
    }
  }
  // 松在空白或非法端口：取消预览
  cancelLinkDraft()
}

function startResize(event, node, corner) {
  if (!designing.value || event.button !== 0)
    return
  event.preventDefault()
  event.stopPropagation()
  flow.commitBefore()
  flow.selectNode(node.id)
  const r = nodeRect(node)
  resizeDrag.active = true
  resizeDrag.id = node.id
  resizeDrag.corner = corner
  resizeDrag.startX = event.clientX
  resizeDrag.startY = event.clientY
  resizeDrag.ox = r.x
  resizeDrag.oy = r.y
  resizeDrag.ow = r.w
  resizeDrag.oh = r.h
  window.addEventListener('pointermove', onResizeMove)
  window.addEventListener('pointerup', endResize)
}

function onResizeMove(event) {
  if (!resizeDrag.active)
    return
  const dx = (event.clientX - resizeDrag.startX) / view.zoom
  const dy = (event.clientY - resizeDrag.startY) / view.zoom
  const c = resizeDrag.corner
  let x = resizeDrag.ox
  let y = resizeDrag.oy
  let w = resizeDrag.ow
  let h = resizeDrag.oh
  if (c.includes('r'))
    w = resizeDrag.ow + dx
  if (c.includes('l')) {
    w = resizeDrag.ow - dx
    x = resizeDrag.ox + dx
  }
  if (c.includes('b'))
    h = resizeDrag.oh + dy
  if (c.includes('t')) {
    h = resizeDrag.oh - dy
    y = resizeDrag.oy + dy
  }
  if (w < 80) {
    if (c.includes('l'))
      x = resizeDrag.ox + resizeDrag.ow - 80
    w = 80
  }
  if (h < 36) {
    if (c.includes('t'))
      y = resizeDrag.oy + resizeDrag.oh - 36
    h = 36
  }
  flow.resizeNode(resizeDrag.id, {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(w),
    height: Math.round(h),
  })
}

function endResize() {
  resizeDrag.active = false
  resizeDrag.id = ''
  window.removeEventListener('pointermove', onResizeMove)
  window.removeEventListener('pointerup', endResize)
}

function startDrag(event, node) {
  if (!designing.value || event.button !== 0)
    return
  if (spaceDown.value || panning.on)
    return
  if (event.target.closest('.port') || event.target.closest('.handle'))
    return
  if (linkTool.value)
    return
  event.preventDefault()
  event.stopPropagation()

  const additive = event.shiftKey || event.metaKey || event.ctrlKey
  const already = flow.state.selectedIds.includes(node.id)
  if (additive)
    flow.selectNode(node.id, { additive: true })
  else if (!already)
    flow.selectNode(node.id)

  const ids = flow.state.selectedIds.includes(node.id)
    ? [...flow.state.selectedIds]
    : [node.id]
  beginGroupDrag(event, ids)
}

function beginGroupDrag(event, ids) {
  flow.commitBefore()
  dragging.active = true
  dragging.ids = ids
  dragging.origin = ids.map((id) => {
    const n = nodeById(flow.model, id)
    return { id, x: n?.x || 0, y: n?.y || 0 }
  })
  dragging.edgeOrigins = flow.model.edges
    .filter(edge => ids.includes(edge.source) && ids.includes(edge.target))
    .map(edge => ({
      id: edge.id,
      fixedPoint: !!edge.fixedPoint,
      points: Array.isArray(edge.points) && edge.points.length
        ? edge.points.map(p => ({ x: p.x, y: p.y }))
        : null,
      textX: edge.textX || 0,
      textY: edge.textY || 0,
    }))
  dragging.startX = event.clientX
  dragging.startY = event.clientY
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', endDrag)
}

function onDragMove(event) {
  if (!dragging.active)
    return
  const dx = (event.clientX - dragging.startX) / view.zoom
  const dy = (event.clientY - dragging.startY) / view.zoom
  const primary = dragging.origin[0]
  if (!primary)
    return
  // 必须用真实宽高算中心；否则宽节点按 122 吸附，永远共不了轴
  const live = nodeById(flow.model, primary.id)
  const trial = nodeRect({
    name: live?.name,
    width: live?.width,
    height: live?.height,
    x: primary.x + dx,
    y: primary.y + dy,
  })
  const others = flow.model.nodes.filter(n => !dragging.ids.includes(n.id))
  const snap = snapAssist(trial, others)
  guides.value = snap.guides
  flow.moveSelectionBy(
    dragging.origin,
    dx + snap.dx,
    dy + snap.dy,
    dragging.edgeOrigins,
  )
}

function endDrag() {
  dragging.active = false
  dragging.ids = []
  dragging.edgeOrigins = []
  guides.value = []
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', endDrag)
}

/** 点在「两端都已多选」的连线上：不拆多选，改为拖整组（回流线常见） */
function onWirePointerDown(event, edge) {
  if (!designing.value || event.button !== 0)
    return
  const ids = flow.state.selectedIds || []
  if (
    ids.length > 1
    && ids.includes(edge.source)
    && ids.includes(edge.target)
    && !flow.state.selectedEdgeId
  ) {
    event.preventDefault()
    event.stopPropagation()
    beginGroupDrag(event, [...ids])
  }
}

function onWireClick(edgeId) {
  // 多选拖拽中由 pointer 处理；普通点击仍选中连线
  if (dragging.active)
    return
  const edge = flow.model.edges.find(e => e.id === edgeId)
  if (
    edge
    && (flow.state.selectedIds?.length || 0) > 1
    && flow.state.selectedIds.includes(edge.source)
    && flow.state.selectedIds.includes(edge.target)
    && !flow.state.selectedEdgeId
  ) {
    return
  }
  flow.selectEdge(edgeId)
}

function onNodeResizeStart(event, node, corner) {
  startResize(event, node, corner)
}

function onBoardPointerDown(event) {
  if (!designing.value)
    return

  // 中键 或 空格+左键：平移
  if (event.button === 1 || (event.button === 0 && spaceDown.value)) {
    event.preventDefault()
    startPan(event)
    return
  }

  if (event.button !== 0)
    return
  if (event.target.closest('.node-wrap') || event.target.closest('.wire-hit') || event.target.closest('.bend') || event.target.closest('.line-label') || event.target.closest('.tools') || event.target.closest('.port'))
    return

  if (linkDraft.nodeId) {
    cancelLinkDraft()
    return
  }

  const world = worldFromClient(event.clientX, event.clientY)
  marquee.on = true
  marquee.x0 = world.x
  marquee.y0 = world.y
  marquee.x1 = world.x
  marquee.y1 = world.y
  flow.selectNode('')
  window.addEventListener('pointermove', onMarqueeMove)
  window.addEventListener('pointerup', endMarquee)
}

function onMarqueeMove(event) {
  if (!marquee.on)
    return
  const world = worldFromClient(event.clientX, event.clientY)
  marquee.x1 = world.x
  marquee.y1 = world.y
}

function endMarquee() {
  if (!marquee.on)
    return
  const x = Math.min(marquee.x0, marquee.x1)
  const y = Math.min(marquee.y0, marquee.y1)
  const w = Math.abs(marquee.x1 - marquee.x0)
  const h = Math.abs(marquee.y1 - marquee.y0)
  marquee.on = false
  window.removeEventListener('pointermove', onMarqueeMove)
  window.removeEventListener('pointerup', endMarquee)
  if (w < 4 && h < 4)
    return
  const hit = flow.model.nodes.filter((node) => {
    const r = nodeRect(node)
    return r.x + r.w >= x && r.x <= x + w && r.y + r.h >= y && r.y <= y + h
  }).map(n => n.id)
  if (hit.length)
    flow.selectNodes(hit)
}

const marqueeStyle = computed(() => {
  if (!marquee.on)
    return { display: 'none' }
  const z = view.zoom || 1
  const x = Math.min(marquee.x0, marquee.x1) * z
  const y = Math.min(marquee.y0, marquee.y1) * z
  return {
    left: `${x}px`,
    top: `${y}px`,
    width: `${Math.abs(marquee.x1 - marquee.x0) * z}px`,
    height: `${Math.abs(marquee.y1 - marquee.y0) * z}px`,
  }
})

function startBend(event, edgeId, segIndex, points) {
  if (!designing.value)
    return
  event.stopPropagation()
  event.preventDefault()
  flow.commitBefore()
  flow.selectEdge(edgeId)
  const a = points[segIndex]
  const b = points[segIndex + 1]
  // 水平段上下拖（ns）；竖直段左右拖（ew）——氚云 line_handler_line_*
  bendDrag.axis = a && b && a.y === b.y ? 'h' : 'v'
  bendDrag.edgeId = edgeId
  bendDrag.segIndex = segIndex
  bendDrag.points = points.map(p => ({ ...p }))
  document.body.style.cursor = bendDrag.axis === 'h' ? 'ns-resize' : 'ew-resize'
  window.addEventListener('pointermove', onBendMove)
  window.addEventListener('pointerup', endBend)
}

function onBendMove(event) {
  if (!bendDrag.edgeId)
    return
  const world = worldFromClient(event.clientX, event.clientY)
  bendDrag.points = dragSegment(bendDrag.points, bendDrag.segIndex, world.x, world.y)
}

function endBend() {
  if (bendDrag.edgeId)
    flow.setEdgePoints(bendDrag.edgeId, bendDrag.points)
  bendDrag.edgeId = ''
  bendDrag.segIndex = -1
  bendDrag.points = []
  bendDrag.axis = ''
  document.body.style.cursor = ''
  window.removeEventListener('pointermove', onBendMove)
  window.removeEventListener('pointerup', endBend)
}

function startLabelDrag(event, edgeId, points) {
  if (!designing.value || event.button !== 0)
    return
  event.stopPropagation()
  event.preventDefault()
  flow.commitBefore()
  flow.selectEdge(edgeId)
  const world = worldFromClient(event.clientX, event.clientY)
  // 以当前标签锚点定段，避免按下时被最近点吸到邻段
  const edge = flow.model.edges.find(e => e.id === edgeId)
  const fromAnchor = resolveLabelAnchor(points, edge?.textX, edge?.textY)
  const pinned = slideLabelOnPolyline(points, fromAnchor.segmentIndex, world.x, world.y)
  labelDrag.active = true
  labelDrag.edgeId = edgeId
  labelDrag.x = pinned.x
  labelDrag.y = pinned.y
  labelDrag.segmentIndex = pinned.segmentIndex
  document.body.style.cursor = 'grabbing'
  window.addEventListener('pointermove', onLabelMove)
  window.addEventListener('pointerup', endLabelDrag)
}

function onLabelMove(event) {
  if (!labelDrag.active || !labelDrag.edgeId)
    return
  const edge = flow.model.edges.find(e => e.id === labelDrag.edgeId)
  const from = edge && nodeById(flow.model, edge.source)
  const to = edge && nodeById(flow.model, edge.target)
  if (!edge || !from || !to)
    return
  const points = bendDrag.edgeId === edge.id && bendDrag.points.length
    ? bendDrag.points
    : resolveEdgePoints(edge, from, to)
  const world = worldFromClient(event.clientX, event.clientY)
  const pinned = slideLabelOnPolyline(points, labelDrag.segmentIndex, world.x, world.y)
  labelDrag.x = pinned.x
  labelDrag.y = pinned.y
  labelDrag.segmentIndex = pinned.segmentIndex
}

function endLabelDrag() {
  if (labelDrag.active && labelDrag.edgeId)
    flow.setEdgeLabelPosition(labelDrag.edgeId, labelDrag.x, labelDrag.y)
  labelDrag.active = false
  labelDrag.edgeId = ''
  labelDrag.segmentIndex = 0
  document.body.style.cursor = ''
  window.removeEventListener('pointermove', onLabelMove)
  window.removeEventListener('pointerup', endLabelDrag)
}

function startEndpointDrag(event, edgeId, which) {
  if (!designing.value || event.button !== 0)
    return
  event.stopPropagation()
  event.preventDefault()
  // 只拖当前选中连线的端点（同端口多线时不会误拖其它线）
  flow.selectEdge(edgeId)
  const world = worldFromClient(event.clientX, event.clientY)
  endpointDrag.active = true
  endpointDrag.edgeId = edgeId
  endpointDrag.which = which
  endpointDrag.x = world.x
  endpointDrag.y = world.y
  document.body.style.cursor = 'grabbing'
  window.addEventListener('pointermove', onEndpointMove)
  window.addEventListener('pointerup', finishEndpointDrag)
}

function onEndpointMove(event) {
  if (!endpointDrag.active)
    return
  const world = worldFromClient(event.clientX, event.clientY)
  endpointDrag.x = world.x
  endpointDrag.y = world.y
}

function hitPortAt(worldX, worldY, threshold = 12, excludeId = '') {
  return hitPortAtNodes(flow.model.nodes, worldX, worldY, threshold, excludeId)
}

function clearEndpointDrag() {
  endpointDrag.active = false
  endpointDrag.edgeId = ''
  endpointDrag.which = ''
  document.body.style.cursor = ''
  window.removeEventListener('pointermove', onEndpointMove)
  window.removeEventListener('pointerup', finishEndpointDrag)
}

/** Esc / 卸载：放弃改附着，预览消失即恢复原样 */
function abortEndpointDrag() {
  if (!endpointDrag.active)
    return
  clearEndpointDrag()
}

/**
 * 松手：落到合法端口 → 换附着；否则恢复原样（先试恢复，不做氚云式删线）
 */
function finishEndpointDrag() {
  if (endpointDrag.active && endpointDrag.edgeId) {
    const dock = endpointDock.value
      || hitPortAt(endpointDrag.x, endpointDrag.y, 12)
    if (dock) {
      const edge = flow.model.edges.find(e => e.id === endpointDrag.edgeId)
      const node = nodeById(flow.model, dock.nodeId)
      const ok = edge && node && !(
        (endpointDrag.which === 'start' && (!canNodeBeSource(node, registry) || dock.nodeId === edge.target))
        || (endpointDrag.which === 'end' && (!canNodeBeTarget(node, registry) || dock.nodeId === edge.source))
      )
      if (ok)
        flow.reattachEdge(endpointDrag.edgeId, endpointDrag.which, dock.nodeId, dock.direction)
      // !ok → 恢复原样（未改模型）
    }
    // 未命中端口 → 恢复原样（未改模型）
  }
  clearEndpointDrag()
}

function onPointerMove(event) {
  // 拖线时由 window 的 onLinkDragMove 更新；此处仅兜底非捕获场景
  if (!linkDraft.nodeId || linkDrag.active || !board.value)
    return
  const world = worldFromClient(event.clientX, event.clientY)
  cursor.x = world.x
  cursor.y = world.y
}

function onKeyDown(event) {
  onSpaceKeyDown(event)
  if (event.key === 'Escape') {
    abortEndpointDrag()
    cancelLinkDraft()
    if (flow.state.linkTool)
      flow.toggleLinkTool(false)
  }
}


  return {
    linkDraft,
    linkDrag,
    hoverNodeId,
    cursor,
    dragging,
    marquee,
    guides,
    bendDrag,
    endpointDrag,
    labelDrag,
    resizeDrag,
    linkTool,
    boardClass,
    endpointDock,
    renderedEdges,
    labeledEdges,
    liveEndpointPoints,
    isEdgeHighlighted,
    resolveLinkDock,
    linkDock,
    draftPoints,
    draftPath,
    draftArrow,
    showPorts,
    isNodeSurfaceSelected,
    isNodeRaised,
    nodeHot,
    onNodeEnter,
    onNodeLeave,
    onDrop,
    cancelLinkDraft,
    onPortPointer,
    onLinkDragMove,
    endLinkDrag,
    startResize,
    onResizeMove,
    endResize,
    startDrag,
    beginGroupDrag,
    onDragMove,
    endDrag,
    onWirePointerDown,
    onWireClick,
    onNodeResizeStart,
    onBoardPointerDown,
    onMarqueeMove,
    endMarquee,
    marqueeStyle,
    startBend,
    onBendMove,
    endBend,
    startLabelDrag,
    onLabelMove,
    endLabelDrag,
    startEndpointDrag,
    onEndpointMove,
    hitPortAt,
    clearEndpointDrag,
    abortEndpointDrag,
    finishEndpointDrag,
    onPointerMove,
    onKeyDown,
    flowDot,
  }
}
