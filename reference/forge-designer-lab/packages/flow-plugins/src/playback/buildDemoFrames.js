/**
 * 设计器预览 / 运行态共用：按「实例已执行范围」生成回放帧。
 *
 * - 完整跑完：所有可达节点都在 executed 内
 * - 执行到一半：仅已流转节点/边进帧；未到达的节点标 pending（灰色）
 *
 * 帧：node-pulse → edge-flow → …
 */

export const ActionType = {
  Pulse: 'node-pulse',
  EdgeFlow: 'edge-flow',
}

/**
 * 从开始节点 BFS，得到可达顺序与邻接。
 * @returns {{ order: string[], outMap: Map<string, any[]>, nodeById: Map<string, any> }}
 */
function walkGraph(model) {
  const nodes = model?.nodes || []
  const edges = model?.edges || []
  const nodeById = new Map(nodes.map(n => [n.id, n]))
  const outMap = new Map()
  for (const e of edges) {
    if (!outMap.has(e.source))
      outMap.set(e.source, [])
    outMap.get(e.source).push(e)
  }
  const start = nodes.find(n => n.nodeType === 'start') || nodes[0]
  const order = []
  const seen = new Set()
  if (!start)
    return { order, outMap, nodeById }
  const queue = [start.id]
  while (queue.length) {
    const id = queue.shift()
    if (!id || seen.has(id))
      continue
    seen.add(id)
    order.push(id)
    for (const edge of outMap.get(id) || []) {
      if (!seen.has(edge.target))
        queue.push(edge.target)
    }
  }
  return { order, outMap, nodeById }
}

/**
 * 演示用：模拟「流程执行到一半」——不含结束节点；若过短则取前 60%。
 * 真实运行态传入 instance.finishedNodeIds / finishedEdgeIds。
 *
 * @param {{ nodes: Array, edges: Array }} model
 * @param {{ finishedNodeIds?: string[], finishedEdgeIds?: string[], full?: boolean }} [options]
 */
export function buildDemoPlayback(model, options = {}) {
  const nodes = model?.nodes || []
  const edges = model?.edges || []
  const allIds = nodes.map(n => n.id)
  if (!allIds.length) {
    return {
      frames: [],
      executedNodeIds: [],
      executedEdgeIds: [],
      pendingNodeIds: [],
    }
  }

  const { order, outMap, nodeById } = walkGraph(model)

  let executedSet
  let executedEdgeSet

  if (Array.isArray(options.finishedNodeIds) && options.finishedNodeIds.length) {
    executedSet = new Set(options.finishedNodeIds)
    executedEdgeSet = new Set(
      Array.isArray(options.finishedEdgeIds) && options.finishedEdgeIds.length
        ? options.finishedEdgeIds
        : edges
          .filter(e => executedSet.has(e.source) && executedSet.has(e.target))
          .map(e => e.id),
    )
  }
  else if (options.full) {
    executedSet = new Set(order)
    executedEdgeSet = new Set(
      edges.filter(e => executedSet.has(e.source) && executedSet.has(e.target)).map(e => e.id),
    )
  }
  else {
    // 默认半程：去掉 end；若去掉后太少则按顺序取前 60%（至少 1 个）
    const withoutEnd = order.filter(id => nodeById.get(id)?.nodeType !== 'end')
    let pick = withoutEnd
    if (pick.length >= order.length && order.length > 2) {
      const n = Math.max(1, Math.ceil(order.length * 0.6))
      pick = order.slice(0, n).filter(id => nodeById.get(id)?.nodeType !== 'end')
      if (!pick.length)
        pick = order.slice(0, Math.max(1, n - 1))
    }
    if (!pick.length)
      pick = [order[0]]
    executedSet = new Set(pick)
    // 边：源在已执行内，且目标也在已执行内（不到未流转节点）
    executedEdgeSet = new Set()
    for (const id of pick) {
      for (const edge of outMap.get(id) || []) {
        if (executedSet.has(edge.target))
          executedEdgeSet.add(edge.id)
      }
    }
  }

  const pendingNodeIds = allIds.filter(id => !executedSet.has(id))
  const executedNodeIds = order.filter(id => executedSet.has(id))
  const executedEdgeIds = [...executedEdgeSet]

  // 仅在已执行子图上生成回放帧
  const frames = []
  const visited = new Set()
  const startId = executedNodeIds[0] || order[0]
  const queue = startId ? [startId] : []

  while (queue.length) {
    const id = queue.shift()
    if (!id || visited.has(id) || !executedSet.has(id))
      continue
    visited.add(id)
    frames.push({ type: ActionType.Pulse, nodeId: id })

    for (const edge of outMap.get(id) || []) {
      if (!executedEdgeSet.has(edge.id))
        continue
      frames.push({
        type: ActionType.EdgeFlow,
        edgeId: edge.id,
        from: edge.source,
        to: edge.target,
      })
      if (!visited.has(edge.target) && executedSet.has(edge.target))
        queue.push(edge.target)
    }
  }

  return {
    frames,
    executedNodeIds,
    executedEdgeIds,
    pendingNodeIds,
  }
}

/** @deprecated 兼容旧调用：返回帧数组 */
export function buildDemoFrames(model, options) {
  return buildDemoPlayback(model, options).frames
}
