<script setup lang="ts">
/**
 * 流程画布（对齐验证仓交互层）：
 * 视口平移/缩放、四向端口拖线吸附、折点拖拽、节点 resize、辅助线
 */
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from 'vue'
import type { FlowEdge, FlowNode } from '@scorpio/flow-schema'
import {
  PORTS,
  approachPortDock,
  arrowPolygon,
  calculateDock,
  dirToCode,
  draftOrthoPoints,
  dragSegment,
  edgeHasCondition,
  inferEndDirection,
  measureNodeSize,
  nodeRect,
  pointAtPolylineRatio,
  pointsToPath,
  portPoint,
  recalculatePoints,
  resolveEdgePoints,
  resolveLabelAnchor,
  segmentMids,
  slideLabelOnPolyline,
  snapAssist,
  type AssistGuide,
  type DockHit,
  type Point,
  type PortDirection,
  type SegmentMid,
} from '@scorpio/flow-geometry'
import { useCanvasViewport } from '../composables/useCanvasViewport'
import { hitPortAt } from '../hitPortAt'
import { edgeEndDir, edgeStartDir } from '../composables/useFlowDesigner'
import { edgePlayClass as edgePlayClassOf } from '../playback/edgeHighlight'
import FlowNodeCard from './FlowNodeCard.vue'

const props = withDefaults(
  defineProps<{
    nodes: FlowNode[]
    edges: FlowEdge[]
    selectedId: string | null
    selectedIds?: string[]
    selectedKind: 'node' | 'edge' | null
    linkTool?: boolean
    linkWarn?: string
    previewing?: boolean
    nodePlay?: Record<string, string>
    dancingId?: string
    dancerPhase?: string
    flowingEdgeId?: string
    flowProgress?: number
    flowedEdgeIds?: string[]
    pendingEdgeIds?: string[]
    /** 工具栏外置时隐藏画布角缩放条 */
    hideTools?: boolean
  }>(),
  { hideTools: false },
)

const emit = defineEmits<{
  'select-node': [id: string, additive?: boolean]
  'select-nodes': [ids: string[]]
  'select-edge': [id: string]
  blank: []
  'move-node': [id: string, x: number, y: number]
  'move-selection': [
    origins: { id: string; x: number; y: number }[],
    dx: number,
    dy: number,
    edgeOrigins: {
      id: string
      points?: { x: number; y: number }[] | null
      fixedPoint?: boolean
      textX?: number
      textY?: number
    }[],
  ]
  'resize-node': [
    id: string,
    patch: { x: number; y: number; width: number; height: number },
  ]
  connect: [
    payload: {
      source: string
      target: string
      startDirection: string
      endDirection: string
    },
  ]
  'patch-edge': [id: string, patch: Partial<FlowEdge>]
  'set-edge-points': [id: string, points: Point[]]
  'label-pos': [id: string, x: number, y: number]
  reattach: [
    payload: {
      edgeId: string
      which: 'start' | 'end'
      nodeId: string
      direction: string
    },
  ]
  'drop-node': [type: string, x: number, y: number]
  'commit-before': []
}>()

const board = ref<HTMLElement | null>(null)
const {
  view,
  spaceDown,
  panning,
  worldStyle,
  zoomLabel,
  worldFromClient,
  onWheel,
  startPan,
  zoomIn,
  zoomOut,
  resetView,
} = useCanvasViewport(board)

const hoverNodeId = ref('')
const guides = ref<AssistGuide[]>([])

const linkDraft = reactive({
  nodeId: '',
  direction: '' as PortDirection | '',
})
const linkDrag = reactive({ active: false })
const cursor = reactive({ x: 0, y: 0 })

const bendDrag = reactive({
  active: false,
  edgeId: '',
  segIndex: -1,
  /** lab：水平段 'h' → bend-ns；竖直段 'v' → bend-ew */
  axis: '' as '' | 'h' | 'v',
  points: [] as Point[],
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

const nodeDrag = reactive({
  active: false,
  id: '',
  ox: 0,
  oy: 0,
  sx: 0,
  sy: 0,
  committed: false,
})

const marquee = reactive({ on: false, x0: 0, y0: 0, x1: 0, y1: 0 })
const groupDrag = reactive({
  active: false,
  ox: 0,
  oy: 0,
  origins: [] as { id: string; x: number; y: number }[],
  edgeOrigins: [] as {
    id: string
    points?: { x: number; y: number }[] | null
    fixedPoint?: boolean
    textX?: number
    textY?: number
  }[],
  committed: false,
})
const endpointDrag = reactive({
  active: false,
  edgeId: '',
  which: '' as '' | 'start' | 'end',
  x: 0,
  y: 0,
})
const labelDrag = reactive({
  active: false,
  edgeId: '',
  x: 0,
  y: 0,
  segmentIndex: 0,
})

function isNodeSelected(id: string) {
  if (props.selectedKind !== 'node') return false
  const ids = props.selectedIds || []
  if (ids.length) return ids.includes(id)
  return props.selectedId === id
}

function sizeOf(n: FlowNode) {
  return measureNodeSize(n.name, { width: n.width, height: n.height })
}

function toEdgeLike(edge: FlowEdge) {
  const propsBag = edge.props || {}
  return {
    ...edge,
    startDirection: edgeStartDir(edge),
    endDirection: edgeEndDir(edge),
    conditionType: propsBag.conditionType as string | undefined,
    formula: propsBag.formula as string | undefined,
    condition: propsBag.condition as string | undefined,
    isDefault: propsBag.isDefault as boolean | undefined,
  }
}

type EdgeView = {
  edge: FlowEdge
  d: string
  arrow: string
  points: Point[]
  mids: SegmentMid[]
  dashed: boolean
  selected: boolean
  labelText: string
  labelAnchor: { x: number; y: number }
}

/**
 * 拖端点改附着时的正交折线预览（对齐 lab / 氚云：转角与长度随拖实时重算）
 */
function liveEndpointPoints(
  edge: FlowEdge,
  from: FlowNode,
  to: FlowNode,
): Point[] {
  const like = toEdgeLike(edge)
  const dock = endpointDock.value
  const free = dock
    ? { x: dock.x, y: dock.y, direction: dock.direction }
    : { x: endpointDrag.x, y: endpointDrag.y, direction: '' as string }
  if (endpointDrag.which === 'start') {
    const end = portPoint(nodeRect(to), edgeEndDir(like) || 'top')
    const start = { x: free.x, y: free.y }
    const sDir = free.direction || edgeStartDir(like) || 'bottom'
    const eDir = edgeEndDir(like) || 'top'
    return recalculatePoints(dirToCode(sDir), dirToCode(eDir), start, end)
  }
  const start = portPoint(nodeRect(from), edgeStartDir(like) || 'bottom')
  const end = { x: free.x, y: free.y }
  const sDir = edgeStartDir(like) || 'bottom'
  const eDir =
    free.direction || inferEndDirection(sDir, start, end)
  return recalculatePoints(dirToCode(sDir), dirToCode(eDir), start, end)
}

const renderedEdges = computed((): EdgeView[] => {
  const map = new Map(props.nodes.map((n) => [n.id, n]))
  return props.edges
    .map((edge) => {
      const from = map.get(edge.source)
      const to = map.get(edge.target)
      if (!from || !to) return null
      const like = toEdgeLike(edge)
      const liveEnd =
        endpointDrag.active && endpointDrag.edgeId === edge.id
      const points = liveEnd
        ? liveEndpointPoints(edge, from, to)
        : resolveEdgePoints(like, from, to)
      const selected =
        props.selectedKind === 'edge' && props.selectedId === edge.id
      const labelText = edge.label || ''
      const labelAnchor = resolveLabelAnchor(
        points,
        edge.textX,
        edge.textY,
        labelText,
      )
      return {
        edge,
        d: pointsToPath(points),
        arrow: arrowPolygon(points),
        points,
        mids: segmentMids(points),
        dashed: edgeHasCondition(like),
        selected,
        labelText,
        labelAnchor,
      }
    })
    .filter(Boolean) as EdgeView[]
})

const linkDock = computed((): DockHit | null => {
  if (!linkDraft.nodeId) return null
  return (
    approachPortDock(props.nodes, cursor.x, cursor.y, linkDraft.nodeId) ||
    calculateDock(props.nodes, cursor.x, cursor.y, linkDraft.nodeId) ||
    hitPortAt(props.nodes, cursor.x, cursor.y, 18, linkDraft.nodeId)
  )
})

const draftPath = computed(() => {
  if (!linkDraft.nodeId || !linkDraft.direction) return ''
  const from = props.nodes.find((n) => n.id === linkDraft.nodeId)
  if (!from) return ''
  const dock = linkDock.value
  const end: Point = dock
    ? { x: dock.x, y: dock.y }
    : { x: cursor.x, y: cursor.y }
  const pts = draftOrthoPoints(
    from,
    linkDraft.direction,
    end,
    dock?.direction,
  )
  return pointsToPath(pts)
})

const draftArrow = computed(() => {
  if (!linkDraft.nodeId || !linkDraft.direction) return ''
  const from = props.nodes.find((n) => n.id === linkDraft.nodeId)
  if (!from) return ''
  const dock = linkDock.value
  const end: Point = dock
    ? { x: dock.x, y: dock.y }
    : { x: cursor.x, y: cursor.y }
  const pts = draftOrthoPoints(
    from,
    linkDraft.direction,
    end,
    dock?.direction,
  )
  return arrowPolygon(pts)
})

const svgWorldSize = computed(() => ({
  width: Math.ceil(3200 * view.zoom),
  height: Math.ceil(2400 * view.zoom),
}))

const boardClass = computed(() => ({
  linking: props.linkTool || Boolean(linkDraft.nodeId) || linkDrag.active,
  panning: panning.on || spaceDown.value,
  // 拖折段时锁定双向箭头光标（对齐 lab）
  'bend-ns': Boolean(bendDrag.edgeId && bendDrag.axis === 'h'),
  'bend-ew': Boolean(bendDrag.edgeId && bendDrag.axis === 'v'),
  'endpoint-drag': endpointDrag.active,
}))

/** 与 lab：连线选中时不抬节点；节点多选时仍显示端口 */
function isNodeSurfaceSelected(node: FlowNode) {
  return isNodeSelected(node.id) && props.selectedKind !== 'edge'
}

/** 选中连线时，两端节点常显端口，便于在「连接点」上抓起改附着（氚云同构） */
function isEdgeEndpointNode(nodeId: string) {
  if (props.selectedKind !== 'edge' || !props.selectedId) return false
  const edge = props.edges.find((e) => e.id === props.selectedId)
  if (!edge) return false
  return edge.source === nodeId || edge.target === nodeId
}

/** 该端口是否为当前选中连线的起/终点附着点 → 小手拖改附着，而非新建连线 */
function portReattachRole(
  nodeId: string,
  direction: PortDirection,
): 'start' | 'end' | null {
  if (props.selectedKind !== 'edge' || !props.selectedId) return null
  const edge = props.edges.find((e) => e.id === props.selectedId)
  if (!edge) return null
  const like = toEdgeLike(edge)
  if (edge.source === nodeId && edgeStartDir(like) === direction) return 'start'
  if (edge.target === nodeId && edgeEndDir(like) === direction) return 'end'
  return null
}

function showPorts(node: FlowNode) {
  if (props.previewing) return false
  if (props.linkTool || linkDraft.nodeId || endpointDrag.active) return true
  if (isEdgeEndpointNode(node.id)) return true
  if (hoverNodeId.value === node.id) return true
  return isNodeSurfaceSelected(node)
}

/** 悬停/选中/连线中抬到线层之上，保证四端口不被线挡住 */
function isNodeRaised(node: FlowNode) {
  if (linkDraft.nodeId || props.linkTool || endpointDrag.active) return true
  if (isEdgeEndpointNode(node.id)) return true
  if (hoverNodeId.value === node.id) return true
  return isNodeSurfaceSelected(node)
}

function nodeHot(node: FlowNode) {
  return hoverNodeId.value === node.id || isNodeSurfaceSelected(node)
}

function edgePlayClass(edgeId: string) {
  return edgePlayClassOf(edgeId, {
    previewing: props.previewing,
    flowingEdgeId: props.flowingEdgeId,
    flowedEdgeIds: props.flowedEdgeIds || [],
    pendingEdgeIds: props.pendingEdgeIds || [],
  })
}

/** 圆点沿折线弧长比例滑行（rAF 驱动 flowProgress） */
const flowDot = computed(() => {
  if (!props.previewing || !props.flowingEdgeId) return null
  const item = renderedEdges.value.find(
    (e) => e.edge.id === props.flowingEdgeId,
  )
  if (!item?.points?.length) return null
  return pointAtPolylineRatio(item.points, props.flowProgress || 0)
})

/** 点在「两端都已多选」的连线上：拖整组，不拆多选 */
function onWirePointerDown(event: PointerEvent, edge: FlowEdge) {
  if (props.previewing || event.button !== 0) return
  const ids = props.selectedIds || []
  if (
    ids.length > 1 &&
    ids.includes(edge.source) &&
    ids.includes(edge.target) &&
    props.selectedKind !== 'edge'
  ) {
    event.preventDefault()
    event.stopPropagation()
    const first = props.nodes.find((n) => n.id === ids[0])
    if (first) startNodeDrag(event, first)
  }
}

function onWireClick(edgeId: string) {
  if (groupDrag.active || nodeDrag.active) return
  const edge = props.edges.find((e) => e.id === edgeId)
  const ids = props.selectedIds || []
  if (
    edge &&
    ids.length > 1 &&
    ids.includes(edge.source) &&
    ids.includes(edge.target) &&
    props.selectedKind !== 'edge'
  ) {
    return
  }
  emit('select-edge', edgeId)
}

function nodeWrapStyle(node: FlowNode) {
  const s = sizeOf(node)
  return {
    left: `${Math.round(node.x * view.zoom)}px`,
    top: `${Math.round(node.y * view.zoom)}px`,
    width: `${Math.round(s.w * view.zoom)}px`,
    height: `${Math.round(s.h * view.zoom)}px`,
  }
}

const marqueeStyle = computed(() => {
  if (!marquee.on) return { display: 'none' }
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

const endpointDock = computed((): DockHit | null => {
  if (!endpointDrag.active || !endpointDrag.edgeId) return null
  const edge = props.edges.find((e) => e.id === endpointDrag.edgeId)
  if (!edge) return null
  // 不排除当前端节点：允许改到同节点其它端口（氚云）
  const excludeOther =
    endpointDrag.which === 'start' ? edge.target : edge.source
  const dock =
    hitPortAt(props.nodes, endpointDrag.x, endpointDrag.y, 16, excludeOther) ||
    approachPortDock(props.nodes, endpointDrag.x, endpointDrag.y, excludeOther) ||
    calculateDock(props.nodes, endpointDrag.x, endpointDrag.y, excludeOther)
  if (!dock) return null
  const node = props.nodes.find((n) => n.id === dock.nodeId)
  if (!node) return null
  if (endpointDrag.which === 'start') {
    if (node.type === 'end' || dock.nodeId === edge.target) return null
  } else if (node.type === 'start' || dock.nodeId === edge.source) {
    return null
  }
  return dock
})

/** 货架刚放下后短暂忽略指针，避免松手落在新节点上触发二次拖拽/吸附跳动 */
let pointerQuietUntil = 0
function quietPointer(ms = 280) {
  pointerQuietUntil = performance.now() + ms
}
function isPointerQuiet() {
  return performance.now() < pointerQuietUntil
}

function onBoardPointerDown(e: PointerEvent) {
  if (isPointerQuiet()) return
  if (e.button === 1 || (e.button === 0 && spaceDown.value)) {
    e.preventDefault()
    startPan(e)
    return
  }
  if (e.button !== 0) return
  const t = e.target as HTMLElement
  if (
    t.closest('.node-wrap') ||
    t.closest('.port') ||
    t.closest('.bend') ||
    t.closest('.wire-hit') ||
    t.closest('.line-label') ||
    t.closest('.tools')
  ) {
    return
  }
  if (linkDraft.nodeId) {
    linkDraft.nodeId = ''
    linkDraft.direction = ''
    return
  }
  const world = worldFromClient(e.clientX, e.clientY)
  marquee.on = true
  marquee.x0 = world.x
  marquee.y0 = world.y
  marquee.x1 = world.x
  marquee.y1 = world.y
  emit('blank')
  window.addEventListener('pointermove', onMarqueeMove)
  window.addEventListener('pointerup', endMarquee)
}

function onMarqueeMove(e: PointerEvent) {
  if (!marquee.on) return
  const world = worldFromClient(e.clientX, e.clientY)
  marquee.x1 = world.x
  marquee.y1 = world.y
}

function endMarquee() {
  if (!marquee.on) return
  const x = Math.min(marquee.x0, marquee.x1)
  const y = Math.min(marquee.y0, marquee.y1)
  const w = Math.abs(marquee.x1 - marquee.x0)
  const h = Math.abs(marquee.y1 - marquee.y0)
  marquee.on = false
  window.removeEventListener('pointermove', onMarqueeMove)
  window.removeEventListener('pointerup', endMarquee)
  if (w < 4 && h < 4) return
  const hit = props.nodes
    .filter((node) => {
      const r = nodeRect(node)
      return r.x + r.w >= x && r.x <= x + w && r.y + r.h >= y && r.y <= y + h
    })
    .map((n) => n.id)
  if (hit.length) emit('select-nodes', hit)
}

/**
 * lab onDrop：HTML5 拖入，落点 = 光标 − 半个默认节点（NODE_W/2=61, NODE_H/2=21）
 */
function onDrop(e: DragEvent) {
  e.preventDefault()
  const type = e.dataTransfer?.getData('application/scorpio-node')
  if (!type || !board.value) return
  const world = worldFromClient(e.clientX, e.clientY)
  quietPointer()
  emit('drop-node', type, world.x - 61, world.y - 21)
}

function onPortPointer(e: PointerEvent, node: FlowNode, direction: PortDirection) {
  if (e.button !== 0) return
  e.stopPropagation()
  e.preventDefault()
  // 选中连线后，在其附着端口上按下 = 改附着（氚云：小手拖连接点）
  const role = portReattachRole(node.id, direction)
  if (role && props.selectedId) {
    startEndpointDrag(e, props.selectedId, role)
    return
  }
  linkDraft.nodeId = node.id
  linkDraft.direction = direction
  const world = worldFromClient(e.clientX, e.clientY)
  cursor.x = world.x
  cursor.y = world.y
  linkDrag.active = true
  window.addEventListener('pointermove', onLinkDragMove)
  window.addEventListener('pointerup', endLinkDrag)
}

function onLinkDragMove(e: PointerEvent) {
  if (!linkDraft.nodeId) return
  const world = worldFromClient(e.clientX, e.clientY)
  cursor.x = world.x
  cursor.y = world.y
}

function endLinkDrag(e: PointerEvent) {
  window.removeEventListener('pointermove', onLinkDragMove)
  window.removeEventListener('pointerup', endLinkDrag)
  if (!linkDrag.active || !linkDraft.nodeId) {
    linkDrag.active = false
    return
  }
  linkDrag.active = false
  const world = worldFromClient(e.clientX, e.clientY)
  const sourceId = linkDraft.nodeId
  const hit =
    approachPortDock(props.nodes, world.x, world.y, sourceId) ||
    calculateDock(props.nodes, world.x, world.y, sourceId) ||
    hitPortAt(props.nodes, world.x, world.y, 18, sourceId)
  if (hit && hit.nodeId !== sourceId) {
    emit('connect', {
      source: sourceId,
      target: hit.nodeId,
      startDirection: linkDraft.direction || 'bottom',
      endDirection: hit.direction || 'top',
    })
  }
  linkDraft.nodeId = ''
  linkDraft.direction = ''
}

function startNodeDrag(e: PointerEvent, node: FlowNode) {
  if (isPointerQuiet()) return
  if (e.button !== 0 || spaceDown.value) return
  if ((e.target as HTMLElement).closest('.port') || (e.target as HTMLElement).closest('.handle')) {
    return
  }
  e.stopPropagation()
  const additive = e.shiftKey || e.metaKey || e.ctrlKey
  const alreadyMulti =
    !additive && isNodeSelected(node.id) && (props.selectedIds || []).length > 1
  if (!alreadyMulti) {
    emit('select-node', node.id, additive)
  }
  const dragIds = alreadyMulti
    ? [...(props.selectedIds || [])]
    : additive
      ? [...new Set([...(props.selectedIds || []), node.id])]
      : [node.id]
  if (dragIds.length > 1) {
    groupDrag.active = true
    groupDrag.ox = e.clientX
    groupDrag.oy = e.clientY
    groupDrag.origins = props.nodes
      .filter((n) => dragIds.includes(n.id))
      .map((n) => ({ id: n.id, x: n.x, y: n.y }))
    const set = new Set(dragIds)
    groupDrag.edgeOrigins = props.edges
      .filter((edge) => set.has(edge.source) && set.has(edge.target))
      .map((edge) => ({
        id: edge.id,
        points: edge.points ? edge.points.map((p) => ({ ...p })) : null,
        fixedPoint: edge.fixedPoint,
        textX: edge.textX,
        textY: edge.textY,
      }))
    groupDrag.committed = false
    window.addEventListener('pointermove', onGroupDragMove)
    window.addEventListener('pointerup', endGroupDrag)
    return
  }
  nodeDrag.active = true
  nodeDrag.id = node.id
  nodeDrag.ox = e.clientX
  nodeDrag.oy = e.clientY
  nodeDrag.sx = node.x
  nodeDrag.sy = node.y
  nodeDrag.committed = false
  window.addEventListener('pointermove', onNodeDragMove)
  window.addEventListener('pointerup', endNodeDrag)
}

function onGroupDragMove(e: PointerEvent) {
  if (!groupDrag.active) return
  let dx = (e.clientX - groupDrag.ox) / view.zoom
  let dy = (e.clientY - groupDrag.oy) / view.zoom
  if (!groupDrag.committed && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
    emit('commit-before')
    groupDrag.committed = true
  }
  /** 对齐 lab：以主选节点真实宽高做吸附（含中心共轴） */
  const primary = groupDrag.origins[0]
  if (primary) {
    const live = props.nodes.find((n) => n.id === primary.id)
    const s = live ? sizeOf(live) : { w: 122, h: 42 }
    const trial = nodeRect({
      name: live?.name,
      width: live?.width || s.w,
      height: live?.height || s.h,
      x: primary.x + dx,
      y: primary.y + dy,
    })
    const idSet = new Set(groupDrag.origins.map((o) => o.id))
    const others = props.nodes.filter((n) => !idSet.has(n.id))
    const snap = snapAssist(trial, others)
    dx += snap.dx
    dy += snap.dy
    guides.value = snap.guides
  }
  emit('move-selection', groupDrag.origins, dx, dy, groupDrag.edgeOrigins)
}

function endGroupDrag() {
  groupDrag.active = false
  guides.value = []
  window.removeEventListener('pointermove', onGroupDragMove)
  window.removeEventListener('pointerup', endGroupDrag)
}

function onNodeDragMove(e: PointerEvent) {
  if (!nodeDrag.active) return
  const dx = (e.clientX - nodeDrag.ox) / view.zoom
  const dy = (e.clientY - nodeDrag.oy) / view.zoom
  if (!nodeDrag.committed && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
    emit('commit-before')
    nodeDrag.committed = true
  }
  let x = Math.round(nodeDrag.sx + dx)
  let y = Math.round(nodeDrag.sy + dy)
  const node = props.nodes.find((n) => n.id === nodeDrag.id)
  if (node) {
    /** 对齐 lab：传原始节点给 snapAssist，禁止先 map(nodeRect) 再二次换算（会丢 width→默认 122） */
    const s = sizeOf(node)
    const trial = nodeRect({
      name: node.name,
      width: node.width || s.w,
      height: node.height || s.h,
      x,
      y,
    })
    const others = props.nodes.filter((n) => n.id !== node.id)
    const snap = snapAssist(trial, others)
    x += snap.dx
    y += snap.dy
    guides.value = snap.guides
  }
  emit('move-node', nodeDrag.id, x, y)
}

function endNodeDrag() {
  nodeDrag.active = false
  guides.value = []
  window.removeEventListener('pointermove', onNodeDragMove)
  window.removeEventListener('pointerup', endNodeDrag)
}

function onResizeStart(e: PointerEvent, node: FlowNode, corner: string) {
  if (e.button !== 0) return
  e.preventDefault()
  e.stopPropagation()
  emit('commit-before')
  emit('select-node', node.id)
  const r = nodeRect(node)
  resizeDrag.active = true
  resizeDrag.id = node.id
  resizeDrag.corner = corner
  resizeDrag.startX = e.clientX
  resizeDrag.startY = e.clientY
  resizeDrag.ox = r.x
  resizeDrag.oy = r.y
  resizeDrag.ow = r.w
  resizeDrag.oh = r.h
  window.addEventListener('pointermove', onResizeMove)
  window.addEventListener('pointerup', endResize)
}

function onResizeMove(e: PointerEvent) {
  if (!resizeDrag.active) return
  const dx = (e.clientX - resizeDrag.startX) / view.zoom
  const dy = (e.clientY - resizeDrag.startY) / view.zoom
  const c = resizeDrag.corner
  let x = resizeDrag.ox
  let y = resizeDrag.oy
  let w = resizeDrag.ow
  let h = resizeDrag.oh
  if (c.includes('r')) w = resizeDrag.ow + dx
  if (c.includes('l')) {
    w = resizeDrag.ow - dx
    x = resizeDrag.ox + dx
  }
  if (c.includes('b')) h = resizeDrag.oh + dy
  if (c.includes('t')) {
    h = resizeDrag.oh - dy
    y = resizeDrag.oy + dy
  }
  if (w < 80) {
    if (c.includes('l')) x = resizeDrag.ox + resizeDrag.ow - 80
    w = 80
  }
  if (h < 36) {
    if (c.includes('t')) y = resizeDrag.oy + resizeDrag.oh - 36
    h = 36
  }
  emit('resize-node', resizeDrag.id, {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(w),
    height: Math.round(h),
  })
}

function endResize() {
  resizeDrag.active = false
  window.removeEventListener('pointermove', onResizeMove)
  window.removeEventListener('pointerup', endResize)
}

function startBend(e: PointerEvent, edgeId: string, segIndex: number, points: Point[]) {
  if (e.button !== 0) return
  e.preventDefault()
  e.stopPropagation()
  emit('commit-before')
  emit('select-edge', edgeId)
  const a = points[segIndex]
  const b = points[segIndex + 1]
  // 水平段上下拖（ns）；竖直段左右拖（ew）——对齐 lab / 氚云
  bendDrag.axis = a && b && a.y === b.y ? 'h' : 'v'
  bendDrag.active = true
  bendDrag.edgeId = edgeId
  bendDrag.segIndex = segIndex
  bendDrag.points = points.map((p) => ({ ...p }))
  document.body.style.cursor = bendDrag.axis === 'h' ? 'ns-resize' : 'ew-resize'
  window.addEventListener('pointermove', onBendMove)
  window.addEventListener('pointerup', endBend)
}

function onBendMove(e: PointerEvent) {
  if (!bendDrag.edgeId) return
  const world = worldFromClient(e.clientX, e.clientY)
  const next = dragSegment(bendDrag.points, bendDrag.segIndex, world.x, world.y)
  bendDrag.points = next
  emit('patch-edge', bendDrag.edgeId, {
    points: next.map((p) => ({ ...p })),
    fixedPoint: true,
  })
}

function endBend() {
  if (bendDrag.edgeId && bendDrag.points.length) {
    emit('set-edge-points', bendDrag.edgeId, bendDrag.points.map((p) => ({ ...p })))
  }
  bendDrag.active = false
  bendDrag.edgeId = ''
  bendDrag.segIndex = -1
  bendDrag.points = []
  bendDrag.axis = ''
  document.body.style.cursor = ''
  window.removeEventListener('pointermove', onBendMove)
  window.removeEventListener('pointerup', endBend)
}


function startEndpointDrag(e: PointerEvent, edgeId: string, which: 'start' | 'end') {
  if (e.button !== 0) return
  e.stopPropagation()
  e.preventDefault()
  emit('select-edge', edgeId)
  const world = worldFromClient(e.clientX, e.clientY)
  endpointDrag.active = true
  endpointDrag.edgeId = edgeId
  endpointDrag.which = which
  endpointDrag.x = world.x
  endpointDrag.y = world.y
  // 氚云：食指小手（pointer），非整掌 grab
  document.body.style.cursor = 'pointer'
  window.addEventListener('pointermove', onEndpointMove)
  window.addEventListener('pointerup', finishEndpointDrag)
}

function onEndpointMove(e: PointerEvent) {
  if (!endpointDrag.active) return
  const world = worldFromClient(e.clientX, e.clientY)
  endpointDrag.x = world.x
  endpointDrag.y = world.y
}

function finishEndpointDrag() {
  if (endpointDrag.active && endpointDrag.edgeId && endpointDrag.which) {
    const dock = endpointDock.value
    if (dock) {
      emit('reattach', {
        edgeId: endpointDrag.edgeId,
        which: endpointDrag.which,
        nodeId: dock.nodeId,
        direction: dock.direction,
      })
    }
  }
  endpointDrag.active = false
  endpointDrag.edgeId = ''
  endpointDrag.which = ''
  document.body.style.cursor = ''
  window.removeEventListener('pointermove', onEndpointMove)
  window.removeEventListener('pointerup', finishEndpointDrag)
}

function startLabelDrag(e: PointerEvent, edgeId: string, points: Point[]) {
  if (e.button !== 0) return
  e.stopPropagation()
  e.preventDefault()
  emit('commit-before')
  emit('select-edge', edgeId)
  const edge = props.edges.find((ed) => ed.id === edgeId)
  const world = worldFromClient(e.clientX, e.clientY)
  const fromAnchor = resolveLabelAnchor(points, edge?.textX, edge?.textY)
  const pinned = slideLabelOnPolyline(points, fromAnchor.segmentIndex, world.x, world.y)
  labelDrag.active = true
  labelDrag.edgeId = edgeId
  labelDrag.x = pinned.x
  labelDrag.y = pinned.y
  labelDrag.segmentIndex = pinned.segmentIndex
  window.addEventListener('pointermove', onLabelMove)
  window.addEventListener('pointerup', endLabelDrag)
}

function onLabelMove(e: PointerEvent) {
  if (!labelDrag.active || !labelDrag.edgeId) return
  const edge = props.edges.find((ed) => ed.id === labelDrag.edgeId)
  const from = edge && props.nodes.find((n) => n.id === edge.source)
  const to = edge && props.nodes.find((n) => n.id === edge.target)
  if (!edge || !from || !to) return
  const like = toEdgeLike(edge)
  const points = resolveEdgePoints(like, from, to)
  const world = worldFromClient(e.clientX, e.clientY)
  const pinned = slideLabelOnPolyline(points, labelDrag.segmentIndex, world.x, world.y)
  labelDrag.x = pinned.x
  labelDrag.y = pinned.y
  labelDrag.segmentIndex = pinned.segmentIndex
}

function endLabelDrag() {
  if (labelDrag.active && labelDrag.edgeId) {
    emit('label-pos', labelDrag.edgeId, labelDrag.x, labelDrag.y)
  }
  labelDrag.active = false
  labelDrag.edgeId = ''
  window.removeEventListener('pointermove', onLabelMove)
  window.removeEventListener('pointerup', endLabelDrag)
}

function onKeyDown(e: KeyboardEvent) {
  if (e.code === 'Space' && !e.repeat) {
    spaceDown.value = true
    e.preventDefault()
  }
  if (e.key === 'Escape') {
    linkDraft.nodeId = ''
    linkDraft.direction = ''
    linkDrag.active = false
    if (endpointDrag.active) {
      endpointDrag.active = false
      endpointDrag.edgeId = ''
      endpointDrag.which = ''
      document.body.style.cursor = ''
    }
  }
}

function onKeyUp(e: KeyboardEvent) {
  if (e.code === 'Space') spaceDown.value = false
}

function onResetView(e?: Event) {
  e?.preventDefault?.()
  e?.stopPropagation?.()
  resetView(props.nodes)
}

defineExpose({
  zoomIn,
  zoomOut,
  resetView: onResetView,
  zoomLabel,
})

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  requestAnimationFrame(() => resetView(props.nodes))
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('pointermove', onLinkDragMove)
  window.removeEventListener('pointerup', endLinkDrag)
  window.removeEventListener('pointermove', onNodeDragMove)
  window.removeEventListener('pointerup', endNodeDrag)
  window.removeEventListener('pointermove', onResizeMove)
  window.removeEventListener('pointerup', endResize)
  window.removeEventListener('pointermove', onBendMove)
  window.removeEventListener('pointerup', endBend)
  window.removeEventListener('pointermove', onMarqueeMove)
  window.removeEventListener('pointerup', endMarquee)
  window.removeEventListener('pointermove', onGroupDragMove)
  window.removeEventListener('pointerup', endGroupDrag)
  window.removeEventListener('pointermove', onEndpointMove)
  window.removeEventListener('pointerup', finishEndpointDrag)
  window.removeEventListener('pointermove', onLabelMove)
  window.removeEventListener('pointerup', endLabelDrag)
})
</script>

<template>
  <div
    ref="board"
    class="sd-flow-board"
    :class="boardClass"
    @wheel.prevent="onWheel"
    @pointerdown="onBoardPointerDown"
    @dragover.prevent
    @drop="onDrop"
    @contextmenu.prevent
  >
    <div class="sd-flow-world" :style="worldStyle">
      <div class="marquee" :style="marqueeStyle" />
      <!-- hit 层 -->
      <svg
        class="wires wires-back"
        :width="svgWorldSize.width"
        :height="svgWorldSize.height"
        aria-hidden="true"
      >
        <g :transform="`scale(${view.zoom})`">
          <path
            v-for="item in renderedEdges"
            :key="`hit-${item.edge.id}`"
            class="wire-hit"
            :d="item.d"
            @pointerdown="onWirePointerDown($event, item.edge)"
            @click.stop="onWireClick(item.edge.id)"
          />
        </g>
      </svg>

      <!-- 节点 -->
      <div
        v-for="node in nodes"
        :key="node.id"
        class="node-wrap"
        :class="{ raised: isNodeRaised(node) }"
        :style="nodeWrapStyle(node)"
        @pointerenter="hoverNodeId = node.id"
        @pointerleave="hoverNodeId = hoverNodeId === node.id ? '' : hoverNodeId"
        @pointerdown="startNodeDrag($event, node)"
      >
        <FlowNodeCard
          :node="node"
          :selected="isNodeSurfaceSelected(node)"
          :hot="nodeHot(node)"
          :width="sizeOf(node).w"
          :height="sizeOf(node).h"
          :previewing="previewing"
          :play-status="(nodePlay && nodePlay[node.id]) || 'idle'"
          :dancing="dancingId === node.id"
          :dancer-phase="dancerPhase"
        />
        <i
          v-if="isNodeSurfaceSelected(node) && !previewing"
          class="handle tl"
          @pointerdown.stop="onResizeStart($event, node, 'tl')"
        />
        <i
          v-if="isNodeSurfaceSelected(node) && !previewing"
          class="handle tr"
          @pointerdown.stop="onResizeStart($event, node, 'tr')"
        />
        <i
          v-if="isNodeSurfaceSelected(node) && !previewing"
          class="handle bl"
          @pointerdown.stop="onResizeStart($event, node, 'bl')"
        />
        <i
          v-if="isNodeSurfaceSelected(node) && !previewing"
          class="handle br"
          @pointerdown.stop="onResizeStart($event, node, 'br')"
        />
        <button
          v-for="dir in PORTS"
          v-show="showPorts(node)"
          :key="dir"
          type="button"
          class="port"
          :class="[
            dir,
            {
              from: linkDraft.nodeId === node.id && linkDraft.direction === dir,
              to:
                (linkDock?.nodeId === node.id && linkDock?.direction === dir) ||
                (endpointDock?.nodeId === node.id && endpointDock?.direction === dir),
              reattach: Boolean(portReattachRole(node.id, dir)),
            },
          ]"
          :title="portReattachRole(node.id, dir) ? '拖动修改连接点' : dir"
          @pointerdown.stop="onPortPointer($event, node, dir)"
        />
      </div>

      <!-- paint 层：绘线在节点上 -->
      <svg
        class="wires wires-paint"
        :width="svgWorldSize.width"
        :height="svgWorldSize.height"
        aria-hidden="true"
      >
        <g :transform="`scale(${view.zoom})`">
          <g v-for="item in renderedEdges" :key="`paint-${item.edge.id}`">
            <path
              class="wire"
              :class="[
                { on: item.selected && !previewing, dashed: item.dashed },
                edgePlayClass(item.edge.id),
              ]"
              :d="item.d"
            />
            <polygon
              v-if="item.arrow"
              class="arrow"
              :class="[
                { on: item.selected && !previewing },
                edgePlayClass(item.edge.id),
              ]"
              :points="item.arrow"
            />
          </g>
          <circle
            v-if="flowDot"
            class="wire-flow-dot"
            :cx="flowDot.x"
            :cy="flowDot.y"
            r="5"
            stroke="none"
          />
        </g>
      </svg>

      <!-- 拖线预览 / 辅助线（高于节点） -->
      <svg
        class="wires wires-front"
        :width="svgWorldSize.width"
        :height="svgWorldSize.height"
        aria-hidden="true"
      >
        <g :transform="`scale(${view.zoom})`">
          <g v-if="draftPath">
            <path class="wire draft" :d="draftPath" />
            <polygon
              v-if="draftArrow"
              class="arrow draft"
              :points="draftArrow"
            />
          </g>
          <line
            v-for="(g, i) in guides"
            :key="`g-${i}`"
            class="assist"
            :x1="g.axis === 'v' ? g.at : 0"
            :y1="g.axis === 'v' ? 0 : g.at"
            :x2="g.axis === 'v' ? g.at : 3200"
            :y2="g.axis === 'v' ? 2400 : g.at"
          />
        </g>
      </svg>

      <!-- 标签 -->
      <div
        v-for="item in renderedEdges.filter((e) => e.labelText)"
        :key="`label-${item.edge.id}`"
        class="line-label"
        :class="{
          on: item.selected || (labelDrag.active && labelDrag.edgeId === item.edge.id),
          moving: labelDrag.active && labelDrag.edgeId === item.edge.id,
        }"
        :style="{
          left: `${Math.round((labelDrag.active && labelDrag.edgeId === item.edge.id ? labelDrag.x : item.labelAnchor.x) * view.zoom)}px`,
          top: `${Math.round((labelDrag.active && labelDrag.edgeId === item.edge.id ? labelDrag.y : item.labelAnchor.y) * view.zoom)}px`,
          fontSize: `${Math.round(13 * view.zoom)}px`,
        }"
        @pointerdown.stop="startLabelDrag($event, item.edge.id, item.points)"
        @click.stop="emit('select-edge', item.edge.id)"
      >
        {{ item.labelText }}
      </div>

      <!-- 折点手柄（拖标签时隐藏，与 lab 一致） -->
      <svg
        v-if="!labelDrag.active"
        class="wires wires-handles"
        :width="svgWorldSize.width"
        :height="svgWorldSize.height"
        aria-hidden="true"
      >
        <g :transform="`scale(${view.zoom})`">
          <g
            v-for="item in renderedEdges.filter((e) => e.selected)"
            :key="`h-${item.edge.id}`"
          >
            <!-- 扩大命中区 + 可见绿点（氚云：选中连线后拖端点改附着） -->
            <circle
              v-if="item.points.length"
              class="bend endpoint-hit"
              :cx="item.points[0].x"
              :cy="item.points[0].y"
              r="10"
              @pointerdown.stop="startEndpointDrag($event, item.edge.id, 'start')"
            />
            <circle
              v-if="item.points.length"
              class="bend endpoint"
              :cx="item.points[0].x"
              :cy="item.points[0].y"
              r="3.5"
              @pointerdown.stop="startEndpointDrag($event, item.edge.id, 'start')"
            />
            <circle
              v-if="item.points.length > 1"
              class="bend endpoint-hit"
              :cx="item.points[item.points.length - 1].x"
              :cy="item.points[item.points.length - 1].y"
              r="10"
              @pointerdown.stop="startEndpointDrag($event, item.edge.id, 'end')"
            />
            <circle
              v-if="item.points.length > 1"
              class="bend endpoint"
              :cx="item.points[item.points.length - 1].x"
              :cy="item.points[item.points.length - 1].y"
              r="3.5"
              @pointerdown.stop="startEndpointDrag($event, item.edge.id, 'end')"
            />
            <circle
              v-for="mid in item.mids.filter((m) => m.draggable)"
              :key="`m-${item.edge.id}-${mid.index}`"
              class="bend mid"
              :class="mid.horizontal ? 'h' : 'v'"
              :cx="mid.x"
              :cy="mid.y"
              r="4"
              @pointerdown.stop="
                startBend($event, item.edge.id, mid.index, item.points)
              "
            />
          </g>
        </g>
      </svg>
    </div>

    <p v-if="linkWarn" class="hint warn">{{ linkWarn }}</p>
    <p v-else-if="endpointDrag.active" class="hint">
      拖到目标端口改附着 · 松手未落到端口则恢复 · Esc 取消
    </p>
    <p v-else-if="linkDraft.nodeId" class="hint">
      拖到目标节点端口松手完成连线 · Esc 取消
    </p>
    <p v-else-if="linkTool" class="hint">
      连接线工具：从端口按住拖出，松手落到目标端口
    </p>
    <p v-else-if="spaceDown" class="hint">按住空格拖动画布</p>
    <p v-else-if="!nodes.length" class="hint empty">从左侧添加节点</p>

    <div
      v-if="!hideTools"
      class="tools"
      role="toolbar"
      aria-label="画布缩放"
      @pointerdown.stop
      @mousedown.stop
    >
      <button type="button" title="放大" @click="zoomIn">+</button>
      <button type="button" title="缩小" @click="zoomOut">−</button>
      <span class="tools-zoom" :title="`当前缩放 ${zoomLabel}`">{{
        zoomLabel
      }}</span>
      <span class="tools-sep" />
      <button
        type="button"
        class="tools-reset"
        title="复位：100% 缩放并居中内容"
        @click.stop="onResetView"
      >
        复位
      </button>
    </div>
  </div>
</template>

<style scoped>
.sd-flow-board {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  min-height: 0;
  background-color: var(--sd-flow-bg, var(--sd-color-app, #f0f2f5));
  background-image: radial-gradient(
    var(--sd-flow-dot, rgba(31, 35, 41, 0.06)) 1px,
    transparent 1px
  );
  background-size: 16px 16px;
  user-select: none;
}
.sd-flow-board.linking { cursor: crosshair; }
.sd-flow-board.panning { cursor: grab; }
.sd-flow-board.panning:active { cursor: grabbing; }
.sd-flow-board.bend-ns,
.sd-flow-board.bend-ns * { cursor: ns-resize !important; }
.sd-flow-board.bend-ew,
.sd-flow-board.bend-ew * { cursor: ew-resize !important; }
.sd-flow-board.endpoint-drag,
.sd-flow-board.endpoint-drag * { cursor: pointer !important; }
/* 拖线时线不抢事件 */
.sd-flow-board.linking .wires .wire,
.sd-flow-board.linking .wires .wire-hit {
  pointer-events: none !important;
}
.sd-flow-world {
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
  --fd-zoom: 1;
}
.sd-flow-world :deep(.node),
.sd-flow-world :deep(.label) {
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}
.node-wrap {
  position: absolute;
  z-index: 4;
  box-sizing: border-box;
  cursor: grab;
}
.node-wrap:active { cursor: grabbing; }
/* 高于 wires-front(10)/handles(13)，保证选中连线时附着端口可点（不被绿点 SVG 挡住） */
.node-wrap.raised { z-index: 14; }
.node-wrap :deep(.node) {
  box-sizing: border-box;
  width: 100% !important;
  height: 100% !important;
  gap: calc(8px * var(--fd-zoom, 1));
  padding: 0 calc(12px * var(--fd-zoom, 1)) 0 calc(10px * var(--fd-zoom, 1));
  border-width: calc(1px * var(--fd-zoom, 1));
  border-radius: calc(6px * var(--fd-zoom, 1));
}
.node-wrap :deep(.logo) {
  flex-basis: calc(18px * var(--fd-zoom, 1));
  width: calc(18px * var(--fd-zoom, 1));
  height: calc(18px * var(--fd-zoom, 1));
  border-radius: calc(3px * var(--fd-zoom, 1));
}
.node-wrap :deep(.logo svg) {
  width: calc(14px * var(--fd-zoom, 1));
  height: calc(14px * var(--fd-zoom, 1));
}
.node-wrap :deep(.label) {
  font-size: calc(14px * var(--fd-zoom, 1));
}
.node-wrap :deep(.handle) {
  width: calc(7px * var(--fd-zoom, 1));
  height: calc(7px * var(--fd-zoom, 1));
}
.handle {
  position: absolute;
  width: 7px;
  height: 7px;
  border: 1px solid #2d7bff;
  border-radius: 50%;
  background: var(--sd-color-bg, #fff);
  z-index: 2;
  pointer-events: auto;
}
.handle.tl { left: -4px; top: -4px; cursor: nwse-resize; }
.handle.tr { right: -4px; top: -4px; cursor: nesw-resize; }
.handle.bl { left: -4px; bottom: -4px; cursor: nesw-resize; }
.handle.br { right: -4px; bottom: -4px; cursor: nwse-resize; }
.port {
  position: absolute;
  z-index: 2;
  width: calc(8px * var(--fd-zoom, 1));
  height: calc(8px * var(--fd-zoom, 1));
  border: 1.5px solid #f54a45;
  border-radius: 99px;
  background: var(--sd-color-bg, #fff);
  padding: 0;
  cursor: crosshair;
  pointer-events: auto;
}
/* 选中连线的附着端口：食指小手（氚云 pointer，非整掌 grab） */
.port.reattach {
  cursor: pointer;
  border-color: var(--sd-color-success, #34c759);
  background: var(--sd-color-success-soft, #e8f8ee);
  z-index: 5;
}
.port.reattach:active {
  cursor: pointer;
}
.port.top { left: 50%; top: calc(-4px * var(--fd-zoom, 1)); margin-left: calc(-4px * var(--fd-zoom, 1)); }
.port.bottom { left: 50%; bottom: calc(-4px * var(--fd-zoom, 1)); margin-left: calc(-4px * var(--fd-zoom, 1)); }
.port.left { left: calc(-4px * var(--fd-zoom, 1)); top: 50%; margin-top: calc(-4px * var(--fd-zoom, 1)); }
.port.right { right: calc(-4px * var(--fd-zoom, 1)); top: 50%; margin-top: calc(-4px * var(--fd-zoom, 1)); }
.port.from {
  background: #2d7bff;
  border-color: #2d7bff;
  box-shadow: 0 0 0 3px rgba(45, 123, 255, 0.25);
}
.port.to {
  background: #34c759;
  border-color: #34c759;
  box-shadow: 0 0 0 4px rgba(52, 199, 89, 0.35);
  transform: scale(1.15);
}
.wires {
  position: absolute;
  left: 0;
  top: 0;
  overflow: visible;
  pointer-events: none;
  shape-rendering: geometricPrecision;
}
.wires-back { z-index: 2; }
.wires-paint { z-index: 6; pointer-events: none; }
.wires-paint .wire,
.wires-paint .arrow { pointer-events: none; }
.wires-front { z-index: 10; }
/* 折点层高于 raised 节点(14)，但端点绿点 pointer-events:none，命中留给 .port.reattach */
.wires-handles { z-index: 15; pointer-events: none; }
.wires-handles .bend { pointer-events: all; }
.wires-handles .bend.endpoint,
.wires-handles .bend.endpoint-hit { pointer-events: none; }
.wire-hit {
  fill: none;
  stroke: transparent;
  stroke-width: 12;
  pointer-events: stroke;
  cursor: pointer;
}
.wire {
  fill: none;
  stroke: #2d7bff;
  stroke-width: 1;
  pointer-events: none;
}
.wire.dashed { stroke-dasharray: 5, 3; }
.wire.on { stroke: #ff8a3d; stroke-width: 1.5; }
.wire.on.dashed { stroke-dasharray: 5, 3; }
.wire.flowed {
  stroke: #6bcf9a;
  stroke-width: 1.5;
  opacity: 0.95;
}
.wire.pending {
  stroke: #c9cdd4;
  stroke-width: 1;
  opacity: 0.85;
}
.wire.flowing {
  stroke: #9dadce;
  stroke-width: 1.5;
  stroke-dasharray: 5;
}
.wire.draft {
  stroke: #ff8a3d;
  stroke-width: 1.5;
  stroke-dasharray: none;
  pointer-events: none;
  opacity: 1;
}
.wire-flow-dot {
  fill: #7dcea0;
  pointer-events: none;
}
.arrow { fill: #2d7bff; pointer-events: none; }
.arrow.on,
.arrow.draft { fill: #ff8a3d; }
.arrow.flowed { fill: #6bcf9a; }
.arrow.flowing { fill: #9dadce; }
.arrow.pending { fill: #c9cdd4; }
.assist {
  stroke: #f00;
  stroke-width: 1;
  pointer-events: none;
}
.bend { pointer-events: all; }
/*
 * 端点绿点仅作示意：命中交给节点上的 .port.reattach（氚云：在连接点上拖）。
 * 若绿点抢 pointer-events，会盖住端口（handles 层曾高于 node-wrap）。
 */
.bend.endpoint-hit {
  fill: transparent;
  stroke: none;
  pointer-events: none;
}
.bend.endpoint {
  fill: #34c759;
  stroke: #fff;
  stroke-width: 1;
  pointer-events: none;
}
.bend.mid {
  fill: var(--sd-color-bg, #fff);
  stroke: var(--sd-color-success, #34c759);
  stroke-width: 1;
}
.bend.mid.h { cursor: ns-resize; }
.bend.mid.v { cursor: ew-resize; }
.line-label {
  position: absolute;
  z-index: 11;
  transform: translate(-50%, -50%);
  padding: 3px 8px;
  border-radius: 2px;
  background: transparent;
  color: #3b8fd9;
  font-size: 13px;
  line-height: 1.35;
  white-space: nowrap;
  user-select: none;
  pointer-events: auto;
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M7.2 1.6c.5 0 .9.4.9.9v3.2h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v2.5h.2V3.8c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V5.2c0-.5.4-.9.9-.9s.9.4.9.9v5.3c0 2.1-1.4 3.5-3.6 3.5H8.1C5.9 14 4.2 12.4 4.2 10V6.1c0-.5.4-.9.9-.9s.9.4.9.9v1.7h.2V2.5c0-.5.4-.9.9-.9z'/%3E%3C/svg%3E") 4 1, grab;
}
.line-label:hover { background: var(--sd-color-primary-soft, #dcebff); }
.line-label.moving {
  z-index: 14;
  background: var(--sd-color-primary-soft-2, #d0e4ff);
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M5.2 7.2V4.1c0-.5.4-.9.9-.9s.9.4.9.9v2.4h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v3.3h.2V3.6c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V4.4c0-.5.4-.9.9-.9s.9.4.9.9v5.6c0 1.9-1.3 3.2-3.3 3.2H7.4C5.5 13.2 4 11.8 4 9.8V7.2c0-.5.4-.9.9-.9s.9.4.9.9v.9h.2V7.2z'/%3E%3C/svg%3E") 4 1, grabbing;
}
.line-label:active {
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M5.2 7.2V4.1c0-.5.4-.9.9-.9s.9.4.9.9v2.4h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v3.3h.2V3.6c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V4.4c0-.5.4-.9.9-.9s.9.4.9.9v5.6c0 1.9-1.3 3.2-3.3 3.2H7.4C5.5 13.2 4 11.8 4 9.8V7.2c0-.5.4-.9.9-.9s.9.4.9.9v.9h.2V7.2z'/%3E%3C/svg%3E") 4 1, grabbing;
}
.line-label.on { color: var(--sd-color-primary, #3b8fd9); }
.line-label.on:hover { background: var(--sd-color-primary-soft, #dcebff); }
.line-label.on.moving { background: var(--sd-color-primary-soft-2, #d0e4ff); }
.hint {
  position: absolute;
  z-index: 5;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  margin: 0;
  padding: 7px 14px;
  border-radius: 6px;
  background: rgba(31, 35, 41, 0.88);
  color: #fff;
  font-size: 12px;
  pointer-events: none;
}
.hint.empty {
  top: 50%;
  bottom: auto;
  background: transparent;
  color: var(--sd-color-muted, #8f959e);
}
.hint.warn { background: rgba(245, 74, 69, 0.9); }
.marquee {
  position: absolute;
  z-index: 3;
  border: 1px dashed #2d7bff;
  background: rgba(45, 123, 255, 0.08);
  pointer-events: none;
}
.tools {
  position: absolute;
  z-index: 50;
  left: 12px;
  bottom: 12px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
  box-shadow: var(--sd-shadow-pop, 0 1px 4px rgba(31, 35, 41, 0.08));
  pointer-events: auto;
  isolation: isolate;
}
.tools button {
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--sd-color-secondary, #646a73);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease;
}
.tools button:hover {
  background: var(--sd-color-primary-soft, #e8f1ff);
  color: var(--sd-color-primary, #2d7bff);
}
.tools-zoom {
  min-width: 40px;
  padding: 0 4px;
  color: var(--sd-color-muted, #8f959e);
  font-size: 11px;
  text-align: center;
  user-select: none;
  pointer-events: none;
}
.tools-sep {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: var(--sd-color-divider, #e5e6eb);
}
.tools-reset {
  font-size: 12px !important;
  padding: 0 8px !important;
}
</style>
