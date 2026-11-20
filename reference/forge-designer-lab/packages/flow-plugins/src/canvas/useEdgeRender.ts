/**
 * 边视图模型构建 + dirty cache（docs/17 R2-5）
 * key = edge.id + 几何版本；平移只改 world transform，不使缓存失效。
 */
import {
  arrowPolygon,
  edgeHasCondition,
  pointsToPath,
  resolveEdgePoints,
  resolveLabelAnchor,
  segmentMids,
  type FlowEdgeLike,
  type FlowNodeLike,
  type LabelAnchor,
  type Point,
  type SegmentMid,
} from '@forge/flow-geometry'

export type EdgeViewModel = {
  edge: FlowEdgeLike & { id: string }
  points: Point[]
  d: string
  arrow: string
  dashed: boolean
  mids: SegmentMid[]
  selected: boolean
  editing: boolean
  labelText: string
  labelAnchor: LabelAnchor
}

type BendDrag = { edgeId: string, points?: Point[] } | null | undefined
type EndpointDrag = { active?: boolean, edgeId?: string } | null | undefined
type LabelDrag = {
  active?: boolean
  edgeId?: string
  x?: number
  y?: number
} | null | undefined

export type BuildEdgeViewModelParams = {
  edge: FlowEdgeLike & { id: string, label?: string, textX?: number, textY?: number }
  from: FlowNodeLike
  to: FlowNodeLike
  bendDrag?: BendDrag
  endpointDrag?: EndpointDrag
  liveEndpointPoints?: (edge: FlowEdgeLike, from: FlowNodeLike, to: FlowNodeLike) => Point[]
  labelDrag?: LabelDrag
  isEdgeHighlighted: (edge: FlowEdgeLike) => boolean
  selectedEdgeId?: string
  /** 可选外部缓存；不传则每次新建（兼容旧调用） */
  cache?: EdgeRenderCache
}

function nodeGeomKey(node: FlowNodeLike): string {
  return `${node.x ?? 0},${node.y ?? 0},${node.width ?? 0},${node.height ?? 0},${node.name ?? ''}`
}

function edgeStaticKey(edge: FlowEdgeLike & { id: string }): string {
  return [
    edge.id,
    edge.source,
    edge.target,
    edge.startDirection,
    edge.endDirection,
    edge.fixedPoint ? '1' : '0', // 运行时为 boolean；类型文件曾误标为 Point[]
    edge.label || '',
    edge.textX ?? '',
    edge.textY ?? '',
    Array.isArray(edge.points) ? edge.points.map(p => `${p.x},${p.y}`).join(';') : '',
  ].join('|')
}

export class EdgeRenderCache {
  private map = new Map<string, EdgeViewModel>()

  clear(): void {
    this.map.clear()
  }

  get(key: string): EdgeViewModel | undefined {
    return this.map.get(key)
  }

  set(key: string, value: EdgeViewModel): void {
    this.map.set(key, value)
  }

  get size(): number {
    return this.map.size
  }
}

export function buildEdgeCacheKey(
  edge: FlowEdgeLike & { id: string },
  from: FlowNodeLike,
  to: FlowNodeLike,
  extras = '',
): string {
  return `${edgeStaticKey(edge)}::${nodeGeomKey(from)}::${nodeGeomKey(to)}::${extras}`
}

export function buildEdgeViewModel(params: BuildEdgeViewModelParams): EdgeViewModel | null {
  const {
    edge,
    from,
    to,
    bendDrag,
    endpointDrag,
    liveEndpointPoints,
    labelDrag,
    isEdgeHighlighted,
    selectedEdgeId,
    cache,
  } = params

  if (!from || !to)
    return null

  const liveBend = bendDrag?.edgeId === edge.id && !!bendDrag.points?.length
  const liveEnd = !!(endpointDrag?.active && endpointDrag.edgeId === edge.id && liveEndpointPoints)
  const liveLabel = !!(labelDrag?.active && labelDrag.edgeId === edge.id)
  const selected = isEdgeHighlighted(edge)
  const editing = selectedEdgeId === edge.id

  // 交互中的边不走缓存，保证拖拽实时
  const canCache = cache && !liveBend && !liveEnd && !liveLabel
  const cacheKey = canCache
    ? buildEdgeCacheKey(edge, from, to, `${selected ? 1 : 0}|${editing ? 1 : 0}`)
    : ''

  if (canCache && cacheKey) {
    const hit = cache.get(cacheKey)
    if (hit)
      return hit
  }

  let points: Point[]
  if (liveBend)
    points = bendDrag!.points!.map(p => ({ x: p.x, y: p.y }))
  else if (liveEnd)
    points = liveEndpointPoints!(edge, from, to)
  else
    points = resolveEdgePoints(edge, from, to)

  // 折点取整：正交线落在整像素上，避免 1px 描边发灰发虚
  points = (points || []).map(p => ({
    x: Math.round(p.x),
    y: Math.round(p.y),
  }))

  const labelText = String(edge.label || '').trim()
  const textX = liveLabel ? labelDrag!.x : edge.textX
  const textY = liveLabel ? labelDrag!.y : edge.textY
  const labelAnchor = liveLabel
    ? resolveLabelAnchor(points, textX, textY, '')
    : resolveLabelAnchor(points, textX, textY, labelText)

  const view: EdgeViewModel = {
    edge,
    points,
    d: pointsToPath(points),
    arrow: arrowPolygon(points),
    dashed: edgeHasCondition(edge),
    mids: segmentMids(points),
    selected,
    editing,
    labelText,
    labelAnchor: {
      ...labelAnchor,
      x: Math.round(labelAnchor.x),
      y: Math.round(labelAnchor.y),
    },
  }

  if (canCache && cacheKey)
    cache.set(cacheKey, view)

  return view
}
