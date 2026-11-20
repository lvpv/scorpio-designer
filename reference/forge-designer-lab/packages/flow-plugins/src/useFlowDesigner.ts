// @ts-nocheck — 状态机面大，类型随拆分逐步补全
import { computed, reactive } from 'vue'
import {
  dirToCode,
  nodeRect,
  portPoint,
  projectOntoPolyline,
  reanchorFixedPoints,
  resolveLabelAnchor,
} from '@forge/flow-geometry'
import { edgeById, mergeTarget, nodeById, outgoing } from './flowGraph.js'
import { ensureLayout } from './flowLayout'
import { useFlowPlayback } from './playback/useFlowPlayback.js'

const HISTORY_LIMIT = 60

/**
 * @param {{
 *   branchFlow: () => object,
 *   createEdge: Function,
 *   createNode: Function,
 *   defaultConfig: Function,
 *   defaultEdgeData: Function,
 *   defaultSettings: Function,
 *   isGateway: (type: string) => boolean,
 * }} modelApi
 */
export function createFlowDesigner(modelApi) {
  const {
    branchFlow,
    createEdge,
    createNode,
    defaultConfig,
    defaultEdgeData,
    defaultSettings,
    isGateway,
  } = modelApi
  const model = reactive(branchFlow())
  ensureLayout(model)
  const state = reactive({
    mode: 'design',
    // 氚云进入设计器默认不选中节点，右栏为流程属性
    selectedId: '',
    selectedIds: [],
    selectedEdgeId: '',
    linkTool: false,
    linkWarn: '',
    freshId: '',
    showJson: false,
    canUndo: false,
    canRedo: false,
  })
  const past = []
  const future = []
  const selected = computed(() => nodeById(model, state.selectedId))
  const {
    playback,
    start: startPlayback,
    pause: pausePlayback,
    stop: stopPlayback,
    toggle: togglePlayback,
    rebuild: rebuildPlayback,
  } = useFlowPlayback(() => model, state)

  /**
   * 返回可直接发给服务端的流程 Schema 纯对象（与保存载荷一致）。
   * 深拷贝，避免宿主改到设计器内部 reactive。
   */
  function getSchema() {
    return JSON.parse(JSON.stringify({
      processId: model.processId,
      name: model.name,
      settings: model.settings,
      nodes: model.nodes,
      edges: model.edges,
    }))
  }

  function getJson() {
    return JSON.stringify(getSchema(), null, 2)
  }

  /** 从 JSON 文本恢复模型（样例打开 / 粘贴应用） */
  function applyJson(text) {
    const data = typeof text === 'string' ? JSON.parse(text) : text
    if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.edges))
      throw new Error('无效的流程 JSON：需要 nodes / edges')
    commitBefore()
    model.processId = data.processId || model.processId
    model.name = data.name || model.name
    model.settings = { ...defaultSettings(), ...(data.settings || {}) }
    model.nodes = data.nodes.map((n) => ({
      ...n,
      config: { ...defaultConfig(n.nodeType), ...(n.config || {}) },
    }))
    model.edges = data.edges.map((e) => ({ ...defaultEdgeData(), ...e }))
    state.selectedId = ''
    state.selectedIds = []
    state.selectedEdgeId = ''
    ensureLayout(model)
  }

  function downloadJson() {
    const blob = new Blob([getJson()], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${model.settings?.modelKey || model.processId || 'flow'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function syncHistoryFlags() {
    state.canUndo = past.length > 0
    state.canRedo = future.length > 0
  }

  function snapshot() {
    return JSON.stringify(model)
  }

  function commitBefore() {
    const current = snapshot()
    if (past.at(-1) === current)
      return
    past.push(current)
    if (past.length > HISTORY_LIMIT)
      past.shift()
    future.length = 0
    syncHistoryFlags()
  }

  function restore(text) {
    const data = JSON.parse(text)
    model.processId = data.processId
    model.name = data.name
    model.settings = data.settings
    model.nodes = data.nodes
    model.edges = data.edges
    if (state.selectedId && !nodeById(model, state.selectedId))
      state.selectedId = ''
    state.selectedIds = state.selectedIds.filter(id => nodeById(model, id))
    if (!state.selectedIds.length)
      state.selectedId = ''
    else if (!state.selectedIds.includes(state.selectedId))
      state.selectedId = state.selectedIds[0]
    if (state.selectedEdgeId && !edgeById(model, state.selectedEdgeId))
      state.selectedEdgeId = ''
    ensureLayout(model)
  }

  function undo() {
    if (!past.length)
      return
    future.push(snapshot())
    restore(past.pop())
    syncHistoryFlags()
  }

  function redo() {
    if (!future.length)
      return
    past.push(snapshot())
    restore(future.pop())
    syncHistoryFlags()
  }

  function selectNode(id, options = {}) {
    const { additive = false } = options
    state.selectedEdgeId = ''
    if (!id) {
      state.selectedId = ''
      state.selectedIds = []
      return
    }
    if (additive) {
      const set = new Set(state.selectedIds)
      if (set.has(id))
        set.delete(id)
      else
        set.add(id)
      state.selectedIds = [...set]
      state.selectedId = state.selectedIds[0] || id
    }
    else {
      state.selectedId = id
      state.selectedIds = [id]
    }
    if (state.mode === 'settings')
      state.mode = 'design'
  }

  function selectNodes(ids) {
    const list = (ids || []).filter(id => nodeById(model, id))
    state.selectedEdgeId = ''
    state.selectedIds = list
    state.selectedId = list[0] || ''
    if (state.mode === 'settings')
      state.mode = 'design'
  }

  function selectEdge(id) {
    const edge = edgeById(model, id)
    if (!edge)
      return
    state.selectedEdgeId = id
    state.selectedId = edge.source
    state.selectedIds = [edge.source]
    if (state.mode === 'settings')
      state.mode = 'design'
  }

  function remember(id) {
    state.freshId = id
  }

  function insertOnEdge(edgeId, type) {
    const edge = edgeById(model, edgeId)
    if (!edge)
      return
    commitBefore()
    const target = edge.target
    const created = createNode(type)
    model.nodes.push(created)
    edge.target = created.id
    if (isGateway(type)) {
      const left = createNode('approver')
      const right = createNode('approver')
      left.name = '分支A'
      right.name = '分支B'
      model.nodes.push(left, right)
      model.edges.push(
        createEdge(created.id, left.id, { condition: '', isDefault: false }),
        createEdge(created.id, right.id, { condition: '', isDefault: true }),
        createEdge(left.id, target),
        createEdge(right.id, target),
      )
    }
    else {
      model.edges.push(createEdge(created.id, target))
    }
    remember(created.id)
    selectNode(created.id)
  }

  function insertBeforeJoin(joinId, type) {
    const incoming = model.edges.filter(edge => edge.target === joinId)
    if (!incoming.length || !nodeById(model, joinId))
      return
    commitBefore()
    const created = createNode(type)
    model.nodes.push(created)
    for (const edge of incoming)
      edge.target = created.id
    if (isGateway(type)) {
      const left = createNode('approver')
      const right = createNode('approver')
      left.name = '分支A'
      right.name = '分支B'
      model.nodes.push(left, right)
      model.edges.push(
        createEdge(created.id, left.id, { condition: '', isDefault: false }),
        createEdge(created.id, right.id, { condition: '', isDefault: true }),
        createEdge(left.id, joinId),
        createEdge(right.id, joinId),
      )
    }
    else {
      model.edges.push(createEdge(created.id, joinId))
    }
    remember(created.id)
    selectNode(created.id)
  }

  function insertAfter(nodeId, type) {
    const node = nodeById(model, nodeId)
    if (!node)
      return
    commitBefore()
    const created = createNode(type)
    const outs = outgoing(model, nodeId)
    model.nodes.push(created)
    if (isGateway(type)) {
      const left = createNode('approver')
      const right = createNode('approver')
      left.name = '分支A'
      right.name = '分支B'
      model.nodes.push(left, right)
      const target = outs[0]?.target || ''
      if (outs[0])
        outs[0].target = created.id
      else
        model.edges.push(createEdge(nodeId, created.id))
      model.edges.push(
        createEdge(created.id, left.id, { condition: '', isDefault: false }),
        createEdge(created.id, right.id, { condition: '', isDefault: true }),
      )
      if (target) {
        model.edges.push(createEdge(left.id, target), createEdge(right.id, target))
      }
    }
    else if (outs[0]) {
      const target = outs[0].target
      outs[0].target = created.id
      model.edges.push(createEdge(created.id, target))
    }
    else {
      model.edges.push(createEdge(nodeId, created.id))
    }
    remember(created.id)
    selectNode(created.id)
  }

  function addBranch(gatewayId) {
    const gateway = nodeById(model, gatewayId)
    if (!gateway || !isGateway(gateway.nodeType))
      return
    commitBefore()
    const branch = createNode('approver')
    branch.name = '新分支'
    model.nodes.push(branch)
    const join = mergeTarget(model, gatewayId)
    const branchEdge = createEdge(gatewayId, branch.id, { condition: '', isDefault: false })
    model.edges.push(branchEdge)
    if (join)
      model.edges.push(createEdge(branch.id, join))
    remember(branch.id)
    state.selectedId = gatewayId
    state.selectedEdgeId = branchEdge.id
  }

  function removeBranch(edgeId) {
    const edge = edgeById(model, edgeId)
    const gateway = edge && nodeById(model, edge.source)
    if (!edge || !gateway || !isGateway(gateway.nodeType))
      return
    const outs = outgoing(model, gateway.id)
    if (outs.length <= 2)
      return
    commitBefore()
    const join = mergeTarget(model, gateway.id)
    const branchIds = new Set()
    let cursor = edge.target
    const seen = new Set()
    while (cursor && cursor !== join && !seen.has(cursor)) {
      seen.add(cursor)
      branchIds.add(cursor)
      cursor = model.edges.find(item => item.source === cursor)?.target || ''
    }
    model.nodes = model.nodes.filter(item => !branchIds.has(item.id))
    model.edges = model.edges.filter(item => item.id !== edge.id && !branchIds.has(item.source) && !branchIds.has(item.target))
    state.selectedEdgeId = ''
    state.selectedId = gateway.id
  }

  function markDefault(edgeId) {
    const edge = edgeById(model, edgeId)
    if (!edge)
      return
    commitBefore()
    for (const item of model.edges.filter(candidate => candidate.source === edge.source)) {
      const on = item.id === edgeId
      item.isDefault = on
      if (on) {
        item.conditionType = 'else'
        item.condition = ''
        item.formula = ''
        item.label = 'else'
      }
      else if (item.conditionType === 'else') {
        item.conditionType = 'always'
        item.label = ''
      }
    }
  }

  function removeNode(id, options = {}) {
    const { skipHistory = false } = options
    const node = nodeById(model, id)
    if (!node || node.nodeType === 'start' || node.nodeType === 'end')
      return
    if (!skipHistory)
      commitBefore()
    const incoming = model.edges.filter(edge => edge.target === id)
    const outgoingEdges = model.edges.filter(edge => edge.source === id)
    if (isGateway(node.nodeType)) {
      const join = mergeTarget(model, id)
      const branchIds = new Set()
      for (const edge of outgoingEdges) {
        let cursor = edge.target
        const seen = new Set()
        while (cursor && cursor !== join && !seen.has(cursor)) {
          seen.add(cursor)
          branchIds.add(cursor)
          cursor = model.edges.find(item => item.source === cursor)?.target || ''
        }
      }
      model.nodes = model.nodes.filter(item => item.id !== id && !branchIds.has(item.id))
      model.edges = model.edges.filter(edge => edge.source !== id && edge.target !== id && !branchIds.has(edge.source) && !branchIds.has(edge.target))
      if (incoming[0] && join)
        model.edges.push(createEdge(incoming[0].source, join))
    }
    else {
      // 入边×出边全量桥接（保留方向）；避免只接第一条出边导致拓扑错乱、长线跨过仍在画布上的节点
      const bridges = []
      for (const inc of incoming) {
        for (const out of outgoingEdges) {
          if (inc.source === out.target)
            continue
          bridges.push({
            source: inc.source,
            target: out.target,
            startDirection: inc.startDirection || 'bottom',
            endDirection: out.endDirection || 'top',
            single: incoming.length === 1 && outgoingEdges.length === 1,
            out,
          })
        }
      }
      model.nodes = model.nodes.filter(item => item.id !== id)
      model.edges = model.edges.filter(edge => edge.source !== id && edge.target !== id)
      for (const b of bridges) {
        if (!nodeById(model, b.source) || !nodeById(model, b.target))
          continue
        if (model.edges.some(edge => edge.source === b.source && edge.target === b.target))
          continue
        const extra = {
          startDirection: b.startDirection,
          endDirection: b.endDirection,
          startDirectionCode: dirToCode(b.startDirection),
          endDirectionCode: dirToCode(b.endDirection),
          fixedPoint: false,
        }
        if (b.single && b.out) {
          extra.conditionType = b.out.conditionType
          extra.formula = b.out.formula
          extra.condition = b.out.condition
          extra.label = b.out.label
          extra.isDefault = b.out.isDefault
        }
        model.edges.push(createEdge(b.source, b.target, extra))
      }
    }
    state.selectedId = ''
    state.selectedIds = []
    state.selectedEdgeId = ''
  }

  function removeSelectedNodes() {
    const ids = state.selectedIds.filter((id) => {
      const node = nodeById(model, id)
      return node && node.nodeType !== 'start' && node.nodeType !== 'end'
    })
    if (!ids.length)
      return
    commitBefore()
    for (const id of ids)
      removeNode(id, { skipHistory: true })
  }

  function updateEdge(edgeId, patch) {
    const edge = model.edges.find(item => item.id === edgeId)
    if (!edge)
      return false
    const nextType = patch.conditionType ?? edge.conditionType
    const nextDefault = patch.isDefault ?? edge.isDefault
    const targetId = patch.target ?? edge.target
    const target = nodeById(model, targetId)
    if ((nextType === 'else' || nextDefault) && target?.nodeType === 'carbonCopy') {
      state.linkWarn = 'else 条件不可连接到抄送节点'
      return false
    }
    Object.assign(edge, patch)
    state.linkWarn = ''
    return true
  }

  function loadSample() {
    commitBefore()
    const sample = branchFlow()
    model.processId = sample.processId
    model.name = sample.name
    model.settings = sample.settings
    model.nodes = sample.nodes
    model.edges = sample.edges
    state.selectedId = ''
    state.selectedIds = []
    state.selectedEdgeId = ''
    state.mode = 'design'
    ensureLayout(model)
  }

  function placeNode(type, x, y, connectFrom = '') {
    commitBefore()
    const created = createNode(type)
    created.x = x
    created.y = y
    model.nodes.push(created)
    if (connectFrom && nodeById(model, connectFrom)?.nodeType !== 'end')
      model.edges.push(createEdge(connectFrom, created.id, { condition: '', isDefault: false }))
    remember(created.id)
    selectNode(created.id)
  }

  function clearAutoRoutePoints(nodeIds) {
    const set = new Set(nodeIds)
    for (const edge of model.edges) {
      const a = set.has(edge.source)
      const b = set.has(edge.target)
      if (!a && !b)
        continue
      // 两端都在移动集内：固定折点随节点平移，不在此处清掉
      if (a && b && edge.fixedPoint)
        continue
      // 仅一端移动：保留 fixed 中间折点（渲染时重锚端口）；自动边清折点重算
      if (edge.fixedPoint)
        continue
      edge.points = undefined
    }
  }

  /**
   * 多选平移（绝对位移 dx/dy，相对拖拽起点）。
   * 两端均在选中集内的边：折点整体平移，回流线等才能跟着走。
   */
  function moveSelectionBy(origins, dx, dy, edgeOrigins = []) {
    const set = new Set(origins.map(item => item.id))
    for (const item of origins) {
      const node = nodeById(model, item.id)
      if (!node)
        continue
      node.x = Math.round(item.x + dx)
      node.y = Math.round(item.y + dy)
    }
    const handled = new Set()
    for (const eo of edgeOrigins) {
      const edge = edgeById(model, eo.id)
      if (!edge)
        continue
      handled.add(edge.id)
      if (eo.points?.length) {
        edge.points = eo.points.map(p => ({
          x: Math.round(p.x + dx),
          y: Math.round(p.y + dy),
        }))
        edge.fixedPoint = eo.fixedPoint
      }
      else {
        edge.points = undefined
        if (!eo.fixedPoint)
          edge.fixedPoint = false
      }
      // 两端同移：标签绝对坐标跟着平移
      if (eo.textX || eo.textY) {
        edge.textX = Math.round(eo.textX + dx)
        edge.textY = Math.round(eo.textY + dy)
      }
      else if (edge.textX || edge.textY) {
        edge.textX = Math.round((edge.textX || 0) + dx)
        edge.textY = Math.round((edge.textY || 0) + dy)
      }
    }
    for (const edge of model.edges) {
      if (handled.has(edge.id))
        continue
      const a = set.has(edge.source)
      const b = set.has(edge.target)
      if (!(a || b))
        continue
      // 未进快照的两端边 / 单端边：自动路由清折点；fixed 单端保留中段（渲染重锚）
      if (a && b && edge.fixedPoint && Array.isArray(edge.points) && edge.points.length >= 2) {
        edge.points = edge.points.map(p => ({
          x: Math.round(p.x + dx),
          y: Math.round(p.y + dy),
        }))
        if (edge.textX || edge.textY) {
          edge.textX = Math.round((edge.textX || 0) + dx)
          edge.textY = Math.round((edge.textY || 0) + dy)
        }
        continue
      }
      if (!edge.fixedPoint)
        edge.points = undefined
    }
  }

  function connectNodes(source, target, options = {}) {
    if (!source || !target || source === target)
      return null
    const from = nodeById(model, source)
    const to = nodeById(model, target)
    if (!from || !to || from.nodeType === 'end' || to.nodeType === 'start')
      return null
    // else 边禁止指向抄送（docs/12 §4.4）
    if ((options.conditionType === 'else' || options.isDefault) && to.nodeType === 'carbonCopy') {
      state.linkWarn = 'else 条件不可连接到抄送节点'
      return null
    }
    const startDirection = options.startDirection || 'bottom'
    const endDirection = options.endDirection || 'top'
    // 已有同向边：改附着到新端口（任意两端口可连），不静默失败
    const existing = model.edges.find(edge => edge.source === source && edge.target === target)
    if (existing) {
      commitBefore()
      existing.startDirection = startDirection
      existing.endDirection = endDirection
      existing.startDirectionCode = dirToCode(startDirection)
      existing.endDirectionCode = dirToCode(endDirection)
      existing.points = undefined
      existing.fixedPoint = false
      state.linkWarn = ''
      selectEdge(existing.id)
      return existing
    }
    commitBefore()
    const edge = createEdge(source, target, {
      condition: '',
      isDefault: false,
      startDirection,
      endDirection,
      startDirectionCode: dirToCode(startDirection),
      endDirectionCode: dirToCode(endDirection),
      fixedPoint: false,
      ...options,
    })
    edge.startDirection = startDirection
    edge.endDirection = endDirection
    edge.startDirectionCode = dirToCode(startDirection)
    edge.endDirectionCode = dirToCode(endDirection)
    if (to.nodeType === 'carbonCopy' && (edge.conditionType === 'else' || edge.isDefault)) {
      state.linkWarn = 'else 条件不可连接到抄送节点'
      return null
    }
    model.edges.push(edge)
    state.linkWarn = ''
    selectEdge(edge.id)
    return edge
  }

  function toggleLinkTool(force) {
    state.linkTool = typeof force === 'boolean' ? force : !state.linkTool
    if (state.linkTool)
      state.selectedEdgeId = ''
  }

  function moveNode(id, x, y) {
    const node = nodeById(model, id)
    if (!node)
      return
    node.x = x
    node.y = y
    clearAutoRoutePoints([id])
  }

  /** 真 resize：改 width/height（及对侧角导致的 x/y），并清自动折点 */
  function resizeNode(id, patch) {
    const node = nodeById(model, id)
    if (!node)
      return
    if (patch.x != null)
      node.x = patch.x
    if (patch.y != null)
      node.y = patch.y
    if (patch.width != null)
      node.width = Math.max(80, patch.width)
    if (patch.height != null)
      node.height = Math.max(36, patch.height)
    clearAutoRoutePoints([id])
  }

  function moveNodes(ids, dx, dy) {
    const origins = ids.map((id) => {
      const node = nodeById(model, id)
      return { id, x: node?.x || 0, y: node?.y || 0 }
    })
    const edgeOrigins = model.edges
      .filter(edge => ids.includes(edge.source) && ids.includes(edge.target))
      .map(edge => ({
        id: edge.id,
        fixedPoint: !!edge.fixedPoint,
        points: Array.isArray(edge.points) ? edge.points.map(p => ({ ...p })) : null,
      }))
    moveSelectionBy(origins, dx, dy, edgeOrigins)
  }

  function removeEdge(id) {
    if (!edgeById(model, id))
      return
    commitBefore()
    model.edges = model.edges.filter(edge => edge.id !== id)
    state.selectedEdgeId = ''
  }

  function setEdgePoints(edgeId, points) {
    const edge = edgeById(model, edgeId)
    if (!edge)
      return
    const from = nodeById(model, edge.source)
    const to = nodeById(model, edge.target)
    let next = (points || []).map(p => ({ x: Math.round(p.x), y: Math.round(p.y) }))
    if (from && to) {
      const start = portPoint(nodeRect(from), edge.startDirection || 'bottom')
      const end = portPoint(nodeRect(to), edge.endDirection || 'top')
      next = reanchorFixedPoints(next, start, end).map(p => ({
        x: Math.round(p.x),
        y: Math.round(p.y),
      }))
    }
    // 折段拖动后：投影回折线；水平段变短放不下字时改放到竖直段
    if (next.length >= 2 && (edge.label || edge.textX || edge.textY)) {
      const pinned = resolveLabelAnchor(next, edge.textX, edge.textY, edge.label || '')
      edge.textX = Math.round(pinned.x)
      edge.textY = Math.round(pinned.y)
    }
    edge.points = next
    edge.fixedPoint = true
  }

  function setEdgeLabelPosition(edgeId, x, y) {
    const edge = edgeById(model, edgeId)
    if (!edge)
      return
    edge.textX = Math.round(x)
    edge.textY = Math.round(y)
  }

  /**
   * 拖起/终点换端口或换节点（氚云 MoveStartPoint / MoveEndPoint）
   * which: 'start' | 'end'
   */
  function reattachEdge(edgeId, which, nodeId, direction) {
    const edge = edgeById(model, edgeId)
    const node = nodeById(model, nodeId)
    if (!edge || !node || !direction)
      return false
    if (which === 'start') {
      if (node.nodeType === 'end')
        return false
      if (nodeId === edge.target)
        return false
      // 同节点仅改出口方向
      if (nodeId === edge.source && direction === edge.startDirection)
        return true
      if (nodeId !== edge.source
        && model.edges.some(e => e.id !== edgeId && e.source === nodeId && e.target === edge.target))
        return false
      commitBefore()
      edge.source = nodeId
      edge.startDirection = direction
      edge.startDirectionCode = dirToCode(direction)
    }
    else {
      if (node.nodeType === 'start')
        return false
      if (nodeId === edge.source)
        return false
      if ((edge.conditionType === 'else' || edge.isDefault) && node.nodeType === 'carbonCopy') {
        state.linkWarn = 'else 条件不可连接到抄送节点'
        return false
      }
      if (nodeId === edge.target && direction === edge.endDirection)
        return true
      if (nodeId !== edge.target
        && model.edges.some(e => e.id !== edgeId && e.source === edge.source && e.target === nodeId))
        return false
      commitBefore()
      edge.target = nodeId
      edge.endDirection = direction
      edge.endDirectionCode = dirToCode(direction)
    }
    edge.points = undefined
    edge.fixedPoint = false
    state.linkWarn = ''
    return true
  }

  function alignSelection(mode) {
    const ids = state.selectedIds.filter(id => nodeById(model, id))
    if (ids.length < 2)
      return
    commitBefore()
    const nodes = ids.map(id => nodeById(model, id))
    const rects = nodes.map(n => ({ n, r: nodeRect(n) }))
    // 对齐会改变相对位置：两端都在选中集内的边丢掉固定折点，改自动重算
    const idSet = new Set(ids)
    for (const edge of model.edges) {
      if (idSet.has(edge.source) && idSet.has(edge.target)) {
        edge.points = undefined
        edge.fixedPoint = false
      }
      else if (idSet.has(edge.source) || idSet.has(edge.target)) {
        if (!edge.fixedPoint)
          edge.points = undefined
      }
    }
    if (mode === 'left') {
      const x = Math.min(...rects.map(({ r }) => r.x))
      rects.forEach(({ n }) => { n.x = x })
    }
    else if (mode === 'right') {
      const right = Math.max(...rects.map(({ r }) => r.x + r.w))
      rects.forEach(({ n, r }) => { n.x = Math.round(right - r.w) })
    }
    else if (mode === 'centerX' || mode === 'h') {
      // 按真实宽高共轴（氚云主路径中心 X 一致）；禁止写死 61/122
      const cx = rects.reduce((s, { r }) => s + r.cx, 0) / rects.length
      rects.forEach(({ n, r }) => { n.x = Math.round(cx - r.w / 2) })
    }
    else if (mode === 'top') {
      const y = Math.min(...rects.map(({ r }) => r.y))
      rects.forEach(({ n }) => { n.y = y })
    }
    else if (mode === 'bottom') {
      const bottom = Math.max(...rects.map(({ r }) => r.y + r.h))
      rects.forEach(({ n, r }) => { n.y = Math.round(bottom - r.h) })
    }
    else if (mode === 'centerY' || mode === 'v') {
      const cy = rects.reduce((s, { r }) => s + r.cy, 0) / rects.length
      rects.forEach(({ n, r }) => { n.y = Math.round(cy - r.h / 2) })
    }
    else if (mode === 'equalSize') {
      // 以选中首个节点尺寸为基准；改尺寸时保持各自中心（取整）不动
      let targetW = Math.max(80, Math.round(rects[0].r.w))
      let targetH = Math.max(36, Math.round(rects[0].r.h))
      if (targetW % 2)
        targetW += 1
      if (targetH % 2)
        targetH += 1
      rects.forEach(({ n, r }) => {
        const cx = Math.round(r.cx)
        const cy = Math.round(r.cy)
        n.width = targetW
        n.height = targetH
        n.x = cx - targetW / 2
        n.y = cy - targetH / 2
      })
      // 等大小后清全部相关边折点，强制按新尺寸重算端口/折线
      for (const edge of model.edges) {
        if (idSet.has(edge.source) || idSet.has(edge.target)) {
          edge.points = undefined
          edge.fixedPoint = false
        }
      }
    }
    else if (mode === 'distributeH') {
      const sorted = [...rects].sort((a, b) => a.r.cx - b.r.cx)
      const first = sorted[0].r.cx
      const last = sorted[sorted.length - 1].r.cx
      const gap = (last - first) / (sorted.length - 1)
      sorted.forEach(({ n, r }, i) => {
        n.x = Math.round(first + gap * i - r.w / 2)
      })
    }
    else if (mode === 'distributeV') {
      const sorted = [...rects].sort((a, b) => a.r.cy - b.r.cy)
      const first = sorted[0].r.cy
      const last = sorted[sorted.length - 1].r.cy
      const gap = (last - first) / (sorted.length - 1)
      sorted.forEach(({ n, r }, i) => {
        n.y = Math.round(first + gap * i - r.h / 2)
      })
    }
  }

  return {
    model,
    state,
    selected,
    users: [],
    playback,
    startPlayback,
    pausePlayback,
    stopPlayback,
    togglePlayback,
    rebuildPlayback,
    getSchema,
    getJson,
    applyJson,
    downloadJson,
    commitBefore,
    undo,
    redo,
    selectNode,
    selectNodes,
    selectEdge,
    insertAfter,
    insertOnEdge,
    insertBeforeJoin,
    addBranch,
    removeNode,
    removeBranch,
    updateEdge,
    markDefault,
    loadSample,
    placeNode,
    connectNodes,
    toggleLinkTool,
    moveNode,
    resizeNode,
    moveNodes,
    moveSelectionBy,
    setEdgePoints,
    setEdgeLabelPosition,
    reattachEdge,
    alignSelection,
    removeEdge,
    removeSelectedNodes,
  }
}

/** @deprecated 使用 createFlowDesigner */
export const useFlowDesigner = createFlowDesigner
