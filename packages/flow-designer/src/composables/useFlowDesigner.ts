/**
 * 流程设计器状态机（对齐验证仓 createFlowDesigner 能力面）
 */
import { computed, ref, shallowRef, toRaw, watch } from 'vue'
import {
  createEmptyFlowSchema,
  createFlowEdgeId,
  createFlowNodeId,
  type FlowEdge,
  type FlowNode,
  type FlowPort,
  type FlowSchema,
} from '@scorpio/flow-schema'
import {
  autoOrthoPoints,
  dirToCode,
  ensureLayout,
  nodeRect,
  portPoint,
  reanchorFixedPoints,
  resolveLabelAnchor,
  type PortDirection,
} from '@scorpio/flow-geometry'
import { createFlowHistory } from '../history'
import {
  defaultConfig,
  defaultEdgeProps,
  defaultSettings,
  measureForType,
  nodeLabel,
} from '../tritium/defaults'
import { canNodeBeSource, canNodeBeTarget } from '../nodePortRules'

export type UseFlowDesignerOptions = {
  schema?: FlowSchema
}

export function edgeStartDir(edge: FlowEdge): PortDirection | string {
  return edge.startDirection || edge.sourcePort || 'bottom'
}

export function edgeEndDir(edge: FlowEdge): PortDirection | string {
  return edge.endDirection || edge.targetPort || 'top'
}

function cloneFlowSchema(s: FlowSchema): FlowSchema {
  const raw = toRaw(s) as FlowSchema
  try {
    return structuredClone(raw)
  } catch {
    // Vue 响应式代理 / 不可克隆字段：回退 JSON
    return JSON.parse(JSON.stringify(raw)) as FlowSchema
  }
}

export function useFlowDesigner(options: UseFlowDesignerOptions = {}) {
  function normalize(s: FlowSchema): FlowSchema {
    let next = cloneFlowSchema(s)
    /** 空图画布补默认：开始 → 经办 → 结束 */
    if (!next.nodes?.length) {
      const blank = createEmptyFlowSchema(next.title || '未命名流程')
      next = {
        ...next,
        code: next.code || blank.code,
        nodes: blank.nodes,
        edges: blank.edges,
        settings: next.settings || blank.settings,
      }
    }
    if (!next.settings) next.settings = defaultSettings()
    else next.settings = { ...defaultSettings(), ...next.settings }
    next.nodes = next.nodes.map((n) => ({
      ...n,
      props: { ...defaultConfig(n.type), ...(n.props || {}) },
    }))
    next.edges = next.edges.map((e) => ({
      ...e,
      startDirection: edgeStartDir(e),
      endDirection: edgeEndDir(e),
      props: { ...defaultEdgeProps(), ...(e.props || {}) },
    }))
    // 缺坐标 / 整图叠在一点：按边 BFS 分层补位（对标 lab ensureLayout）
    ensureLayout({
      nodes: next.nodes,
      edges: next.edges,
    })
    return next
  }

  const schema = shallowRef<FlowSchema>(
    normalize(
      options.schema
        ? cloneFlowSchema(options.schema)
        : { ...createEmptyFlowSchema(), settings: defaultSettings() },
    ),
  )
  const selectedId = ref<string | null>(null)
  const selectedIds = ref<string[]>([])
  const selectedKind = ref<'node' | 'edge' | null>(null)
  const linkTool = ref(false)
  const linkWarn = ref('')
  const history = createFlowHistory()
  const historyTick = ref(0)

  watch(
    () => options.schema,
    (s) => {
      if (s) schema.value = normalize(s)
    },
  )

  const selectedNode = computed(() =>
    selectedId.value && selectedKind.value === 'node'
      ? schema.value.nodes.find((n) => n.id === selectedId.value) ?? null
      : null,
  )

  const selectedEdge = computed(() =>
    selectedId.value && selectedKind.value === 'edge'
      ? schema.value.edges.find((e) => e.id === selectedId.value) ?? null
      : null,
  )

  const canUndo = computed(() => {
    historyTick.value
    return history.canUndo
  })
  const canRedo = computed(() => {
    historyTick.value
    return history.canRedo
  })

  function bumpHistory() {
    historyTick.value += 1
  }

  function commitBefore() {
    history.push(schema.value)
    bumpHistory()
  }

  function getSchema(): FlowSchema {
    return cloneFlowSchema(schema.value)
  }

  function setSchema(next: FlowSchema, opts?: { clearSelection?: boolean }) {
    schema.value = normalize(next)
    if (opts?.clearSelection !== false) {
      selectedId.value = null
      selectedIds.value = []
      selectedKind.value = null
    }
  }

  function select(id: string | null, kind: 'node' | 'edge' | null = null) {
    selectedId.value = id
    selectedKind.value = id ? kind : null
    if (kind === 'node' && id) selectedIds.value = [id]
    else if (!id) selectedIds.value = []
    if (kind === 'edge') selectedIds.value = []
  }

  function selectNode(id: string, options?: { additive?: boolean }) {
    selectedKind.value = 'node'
    if (!id) {
      selectedId.value = null
      selectedIds.value = []
      selectedKind.value = null
      return
    }
    if (options?.additive) {
      const set = new Set(selectedIds.value)
      if (set.has(id)) set.delete(id)
      else set.add(id)
      selectedIds.value = [...set]
      selectedId.value = selectedIds.value[0] || id
      if (!selectedIds.value.length) {
        selectedId.value = null
        selectedKind.value = null
      }
    } else {
      selectedId.value = id
      selectedIds.value = [id]
    }
  }

  function selectNodes(ids: string[]) {
    const list = ids.filter((id) => schema.value.nodes.some((n) => n.id === id))
    selectedKind.value = list.length ? 'node' : null
    selectedIds.value = list
    selectedId.value = list[0] || null
  }

  function selectEdge(id: string) {
    selectedId.value = id
    selectedKind.value = 'edge'
    selectedIds.value = []
  }

  function undo() {
    const prev = history.undo(schema.value)
    bumpHistory()
    if (!prev) return
    schema.value = prev
    select(null)
  }

  function redo() {
    const next = history.redo(schema.value)
    bumpHistory()
    if (!next) return
    schema.value = next
    select(null)
  }

  function addNode(
    type: string,
    name?: string,
    at?: { x: number; y: number },
    opts?: { select?: boolean; commit?: boolean },
  ) {
    if (type === 'start' || type === 'end') {
      if (schema.value.nodes.some((n) => n.type === type)) {
        linkWarn.value =
          type === 'start'
            ? '流程只能有一个开始节点'
            : '流程只能有一个结束节点'
        return null
      }
    }
    if (opts?.commit !== false) commitBefore()
    linkWarn.value = ''
    const label = name || nodeLabel(type)
    const size = measureForType(type, label)
    const node: FlowNode = {
      id: createFlowNodeId(),
      type,
      name: label,
      x: at?.x ?? 80 + schema.value.nodes.length * 24,
      y: at?.y ?? 80 + schema.value.nodes.length * 24,
      width: size.w,
      height: size.h,
      props: defaultConfig(type),
    }
    schema.value = {
      ...schema.value,
      nodes: [...schema.value.nodes, node],
    }
    if (opts?.select !== false) selectNode(node.id)
    return node
  }

  function placeNode(type: string, x: number, y: number) {
    return addNode(type, undefined, { x, y })
  }

  function patchNode(id: string, patch: Partial<FlowNode>, opts?: { commit?: boolean }) {
    if (opts?.commit) commitBefore()
    schema.value = {
      ...schema.value,
      nodes: schema.value.nodes.map((n) =>
        n.id === id ? { ...n, ...patch } : n,
      ),
    }
  }

  function patchNodeProps(
    id: string,
    propsPatch: Record<string, unknown>,
    opts?: { commit?: boolean },
  ) {
    if (opts?.commit) commitBefore()
    schema.value = {
      ...schema.value,
      nodes: schema.value.nodes.map((n) =>
        n.id === id
          ? { ...n, props: { ...(n.props || {}), ...propsPatch } }
          : n,
      ),
    }
  }

  function patchEdge(id: string, patch: Partial<FlowEdge>, opts?: { commit?: boolean }) {
    if (opts?.commit) commitBefore()
    schema.value = {
      ...schema.value,
      edges: schema.value.edges.map((e) =>
        e.id === id ? { ...e, ...patch } : e,
      ),
    }
  }

  function patchSettings(
    patch: Record<string, unknown>,
    opts?: { commit?: boolean },
  ) {
    if (opts?.commit !== false) commitBefore()
    schema.value = {
      ...schema.value,
      settings: { ...(schema.value.settings || {}), ...patch },
    }
  }

  function removeSelected() {
    if (selectedKind.value === 'edge' && selectedId.value) {
      commitBefore()
      const id = selectedId.value
      schema.value = {
        ...schema.value,
        edges: schema.value.edges.filter((e) => e.id !== id),
      }
      select(null)
      return
    }
    const ids =
      selectedIds.value.length > 0
        ? selectedIds.value
        : selectedId.value
          ? [selectedId.value]
          : []
    if (!ids.length) return
    const removable = ids.filter((id) => {
      const n = schema.value.nodes.find((node) => node.id === id)
      return n && n.type !== 'start' && n.type !== 'end'
    })
    if (!removable.length) {
      linkWarn.value = '开始/结束节点不可删除'
      return
    }
    if (removable.length < ids.length) {
      linkWarn.value = '开始/结束节点已保留，其余已删除'
    } else {
      linkWarn.value = ''
    }
    commitBefore()
    const set = new Set(removable)
    schema.value = {
      ...schema.value,
      nodes: schema.value.nodes.filter((n) => !set.has(n.id)),
      edges: schema.value.edges.filter(
        (e) => !set.has(e.source) && !set.has(e.target),
      ),
    }
    select(null)
  }

  function connect(
    sourceId: string,
    targetId: string,
    dirs?: {
      startDirection?: FlowPort | string
      endDirection?: FlowPort | string
      commit?: boolean
      select?: boolean
    },
  ) {
    if (sourceId === targetId) return null
    const from = schema.value.nodes.find((n) => n.id === sourceId)
    const to = schema.value.nodes.find((n) => n.id === targetId)
    if (!from || !to) return null
    if (!canNodeBeSource(from)) {
      linkWarn.value = '结束节点不可作为连线起点'
      return null
    }
    if (!canNodeBeTarget(to)) {
      linkWarn.value = '开始节点不可作为连线终点'
      return null
    }
    const startDirection = dirs?.startDirection || 'bottom'
    const endDirection = dirs?.endDirection || 'top'
    const exists = schema.value.edges.some(
      (e) => e.source === sourceId && e.target === targetId,
    )
    if (exists) {
      linkWarn.value = '已存在相同起终点的连线'
      return null
    }
    if (dirs?.commit !== false) commitBefore()
    linkWarn.value = ''
    const points = autoOrthoPoints(from, to, startDirection, endDirection)
    const edge: FlowEdge = {
      id: createFlowEdgeId(),
      source: sourceId,
      target: targetId,
      startDirection,
      endDirection,
      sourcePort: startDirection,
      targetPort: endDirection,
      points,
      props: defaultEdgeProps(),
    }
    schema.value = {
      ...schema.value,
      edges: [...schema.value.edges, edge],
    }
    if (dirs?.select !== false) selectEdge(edge.id)
    return edge
  }

  function setEdgePoints(edgeId: string, points: { x: number; y: number }[]) {
    const edge = schema.value.edges.find((e) => e.id === edgeId)
    if (!edge) return
    const from = schema.value.nodes.find((n) => n.id === edge.source)
    const to = schema.value.nodes.find((n) => n.id === edge.target)
    let next = points.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }))
    if (from && to) {
      const start = portPoint(nodeRect(from), edgeStartDir(edge))
      const end = portPoint(nodeRect(to), edgeEndDir(edge))
      next = reanchorFixedPoints(next, start, end).map((p) => ({
        x: Math.round(p.x),
        y: Math.round(p.y),
      }))
    }
    let textX = edge.textX
    let textY = edge.textY
    if (next.length >= 2 && (edge.label || edge.textX || edge.textY)) {
      const pinned = resolveLabelAnchor(next, edge.textX, edge.textY, edge.label || '')
      textX = Math.round(pinned.x)
      textY = Math.round(pinned.y)
    }
    patchEdge(edgeId, { points: next, fixedPoint: true, textX, textY })
  }

  function setEdgeLabelPosition(edgeId: string, x: number, y: number) {
    patchEdge(edgeId, { textX: Math.round(x), textY: Math.round(y) })
  }

  function reattachEdge(
    edgeId: string,
    which: 'start' | 'end',
    nodeId: string,
    direction: string,
  ) {
    const edge = schema.value.edges.find((e) => e.id === edgeId)
    const node = schema.value.nodes.find((n) => n.id === nodeId)
    if (!edge || !node || !direction) return false
    if (which === 'start') {
      if (node.type === 'end') return false
      if (nodeId === edge.target) return false
      if (nodeId === edge.source && direction === edgeStartDir(edge)) return true
      commitBefore()
      patchEdge(edgeId, {
        source: nodeId,
        startDirection: direction,
        sourcePort: direction,
        points: undefined,
        fixedPoint: false,
      })
    } else {
      if (node.type === 'start') return false
      if (nodeId === edge.source) return false
      const cond = edge.props?.conditionType
      if ((cond === 'else' || edge.props?.isDefault) && node.type === 'carbonCopy') {
        linkWarn.value = 'else 条件不可连接到抄送节点'
        return false
      }
      if (nodeId === edge.target && direction === edgeEndDir(edge)) return true
      commitBefore()
      patchEdge(edgeId, {
        target: nodeId,
        endDirection: direction,
        targetPort: direction,
        points: undefined,
        fixedPoint: false,
      })
    }
    linkWarn.value = ''
    return true
  }

  function moveSelectionBy(
    origins: { id: string; x: number; y: number }[],
    dx: number,
    dy: number,
    edgeOrigins: {
      id: string
      points?: { x: number; y: number }[] | null
      fixedPoint?: boolean
      textX?: number
      textY?: number
    }[] = [],
  ) {
    const set = new Set(origins.map((o) => o.id))
    const originMap = new Map(origins.map((o) => [o.id, o]))
    const edgeMap = new Map(edgeOrigins.map((e) => [e.id, e]))
    schema.value = {
      ...schema.value,
      nodes: schema.value.nodes.map((n) => {
        const o = originMap.get(n.id)
        if (!o) return n
        return {
          ...n,
          x: Math.round(o.x + dx),
          y: Math.round(o.y + dy),
        }
      }),
      edges: schema.value.edges.map((edge) => {
        const eo = edgeMap.get(edge.id)
        if (eo) {
          const next: FlowEdge = { ...edge }
          if (eo.points?.length) {
            next.points = eo.points.map((p) => ({
              x: Math.round(p.x + dx),
              y: Math.round(p.y + dy),
            }))
            next.fixedPoint = eo.fixedPoint
          } else if (!eo.fixedPoint) {
            next.points = undefined
            next.fixedPoint = false
          }
          if (eo.textX || eo.textY) {
            next.textX = Math.round((eo.textX || 0) + dx)
            next.textY = Math.round((eo.textY || 0) + dy)
          }
          return next
        }
        const a = set.has(edge.source)
        const b = set.has(edge.target)
        if (!(a || b)) return edge
        if (a && b && edge.fixedPoint && edge.points?.length) {
          return {
            ...edge,
            points: edge.points.map((p) => ({
              x: Math.round(p.x + dx),
              y: Math.round(p.y + dy),
            })),
            textX: edge.textX ? Math.round(edge.textX + dx) : edge.textX,
            textY: edge.textY ? Math.round(edge.textY + dy) : edge.textY,
          }
        }
        if (!edge.fixedPoint) return { ...edge, points: undefined }
        return edge
      }),
    }
  }

  function alignSelection(mode: string) {
    const ids = selectedIds.value.filter((id) =>
      schema.value.nodes.some((n) => n.id === id),
    )
    if (ids.length < 2) return
    commitBefore()
    const idSet = new Set(ids)
    const nodes = schema.value.nodes.filter((n) => idSet.has(n.id))
    const rects = nodes.map((n) => ({ n, r: nodeRect(n) }))
    const pos = new Map<string, Partial<FlowNode>>()
    rects.forEach(({ n }) => pos.set(n.id, { x: n.x, y: n.y, width: n.width, height: n.height }))

    if (mode === 'left') {
      const x = Math.min(...rects.map(({ r }) => r.x))
      rects.forEach(({ n }) => pos.set(n.id, { ...pos.get(n.id), x }))
    } else if (mode === 'right') {
      const right = Math.max(...rects.map(({ r }) => r.x + r.w))
      rects.forEach(({ n, r }) =>
        pos.set(n.id, { ...pos.get(n.id), x: Math.round(right - r.w) }),
      )
    } else if (mode === 'centerX' || mode === 'h') {
      const cx = rects.reduce((s, { r }) => s + r.cx, 0) / rects.length
      rects.forEach(({ n, r }) =>
        pos.set(n.id, { ...pos.get(n.id), x: Math.round(cx - r.w / 2) }),
      )
    } else if (mode === 'top') {
      const y = Math.min(...rects.map(({ r }) => r.y))
      rects.forEach(({ n }) => pos.set(n.id, { ...pos.get(n.id), y }))
    } else if (mode === 'bottom') {
      const bottom = Math.max(...rects.map(({ r }) => r.y + r.h))
      rects.forEach(({ n, r }) =>
        pos.set(n.id, { ...pos.get(n.id), y: Math.round(bottom - r.h) }),
      )
    } else if (mode === 'centerY' || mode === 'v') {
      const cy = rects.reduce((s, { r }) => s + r.cy, 0) / rects.length
      rects.forEach(({ n, r }) =>
        pos.set(n.id, { ...pos.get(n.id), y: Math.round(cy - r.h / 2) }),
      )
    } else if (mode === 'equalSize') {
      let targetW = Math.max(80, Math.round(rects[0].r.w))
      let targetH = Math.max(36, Math.round(rects[0].r.h))
      if (targetW % 2) targetW += 1
      if (targetH % 2) targetH += 1
      rects.forEach(({ n, r }) => {
        pos.set(n.id, {
          width: targetW,
          height: targetH,
          x: Math.round(r.cx) - targetW / 2,
          y: Math.round(r.cy) - targetH / 2,
        })
      })
    } else if (mode === 'distributeH') {
      const sorted = [...rects].sort((a, b) => a.r.cx - b.r.cx)
      const first = sorted[0].r.cx
      const last = sorted[sorted.length - 1].r.cx
      const gap = (last - first) / (sorted.length - 1)
      sorted.forEach(({ n, r }, i) => {
        pos.set(n.id, { ...pos.get(n.id), x: Math.round(first + gap * i - r.w / 2) })
      })
    } else if (mode === 'distributeV') {
      const sorted = [...rects].sort((a, b) => a.r.cy - b.r.cy)
      const first = sorted[0].r.cy
      const last = sorted[sorted.length - 1].r.cy
      const gap = (last - first) / (sorted.length - 1)
      sorted.forEach(({ n, r }, i) => {
        pos.set(n.id, { ...pos.get(n.id), y: Math.round(first + gap * i - r.h / 2) })
      })
    }

    schema.value = {
      ...schema.value,
      nodes: schema.value.nodes.map((n) => {
        const p = pos.get(n.id)
        return p ? { ...n, ...p } : n
      }),
      edges: schema.value.edges.map((edge) => {
        if (idSet.has(edge.source) && idSet.has(edge.target)) {
          return { ...edge, points: undefined, fixedPoint: false }
        }
        if (
          (idSet.has(edge.source) || idSet.has(edge.target)) &&
          !edge.fixedPoint
        ) {
          return { ...edge, points: undefined }
        }
        if (mode === 'equalSize' && (idSet.has(edge.source) || idSet.has(edge.target))) {
          return { ...edge, points: undefined, fixedPoint: false }
        }
        return edge
      }),
    }
  }

  function setTitle(title: string) {
    commitBefore()
    schema.value = { ...schema.value, title }
  }

  function toggleLinkTool(on?: boolean) {
    linkTool.value = on === undefined ? !linkTool.value : on
  }

  return {
    schema,
    selectedId,
    selectedIds,
    selectedKind,
    selectedNode,
    selectedEdge,
    linkTool,
    linkWarn,
    canUndo,
    canRedo,
    getSchema,
    setSchema,
    select,
    selectNode,
    selectNodes,
    selectEdge,
    commitBefore,
    undo,
    redo,
    addNode,
    placeNode,
    patchNode,
    patchNodeProps,
    patchEdge,
    patchSettings,
    removeSelected,
    connect,
    setEdgePoints,
    setEdgeLabelPosition,
    reattachEdge,
    moveSelectionBy,
    alignSelection,
    setTitle,
    toggleLinkTool,
    dirToCode,
  }
}

export type FlowDesignerApi = ReturnType<typeof useFlowDesigner>
