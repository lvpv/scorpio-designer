/**
 * 设计器预览：按「实例已执行范围」生成回放帧（对齐 lab buildDemoFrames.js）
 * 帧：node-pulse → edge-flow → …
 */
import type { FlowSchema } from '@scorpio/flow-schema'

export const ActionType = {
  Pulse: 'node-pulse',
  EdgeFlow: 'edge-flow',
} as const

export type PlaybackFrame =
  | { type: typeof ActionType.Pulse; nodeId: string }
  | {
      type: typeof ActionType.EdgeFlow
      edgeId: string
      from: string
      to: string
    }

export type DemoPlaybackPack = {
  frames: PlaybackFrame[]
  executedNodeIds: string[]
  executedEdgeIds: string[]
  pendingNodeIds: string[]
}

function walkGraph(model: FlowSchema) {
  const nodes = model?.nodes || []
  const edges = model?.edges || []
  const nodeById = new Map(nodes.map((n) => [n.id, n]))
  const outMap = new Map<string, typeof edges>()
  for (const e of edges) {
    if (!outMap.has(e.source)) outMap.set(e.source, [])
    outMap.get(e.source)!.push(e)
  }
  const start = nodes.find((n) => n.type === 'start') || nodes[0]
  const order: string[] = []
  const seen = new Set<string>()
  if (!start) return { order, outMap, nodeById }
  const queue = [start.id]
  while (queue.length) {
    const id = queue.shift()
    if (!id || seen.has(id)) continue
    seen.add(id)
    order.push(id)
    for (const edge of outMap.get(id) || []) {
      if (!seen.has(edge.target)) queue.push(edge.target)
    }
  }
  return { order, outMap, nodeById }
}

/**
 * 演示用：默认模拟「执行到一半」（不含结束）；`full: true` 则跑完全程。
 */
export function buildDemoPlayback(
  model: FlowSchema,
  options: {
    finishedNodeIds?: string[]
    finishedEdgeIds?: string[]
    full?: boolean
  } = {},
): DemoPlaybackPack {
  const nodes = model?.nodes || []
  const edges = model?.edges || []
  const allIds = nodes.map((n) => n.id)
  if (!allIds.length) {
    return {
      frames: [],
      executedNodeIds: [],
      executedEdgeIds: [],
      pendingNodeIds: [],
    }
  }

  const { order, outMap, nodeById } = walkGraph(model)

  let executedSet: Set<string>
  let executedEdgeSet: Set<string>

  if (Array.isArray(options.finishedNodeIds) && options.finishedNodeIds.length) {
    executedSet = new Set(options.finishedNodeIds)
    executedEdgeSet = new Set(
      Array.isArray(options.finishedEdgeIds) && options.finishedEdgeIds.length
        ? options.finishedEdgeIds
        : edges
            .filter((e) => executedSet.has(e.source) && executedSet.has(e.target))
            .map((e) => e.id),
    )
  } else if (options.full) {
    executedSet = new Set(order)
    executedEdgeSet = new Set(
      edges
        .filter((e) => executedSet.has(e.source) && executedSet.has(e.target))
        .map((e) => e.id),
    )
  } else {
    const withoutEnd = order.filter((id) => nodeById.get(id)?.type !== 'end')
    let pick = withoutEnd
    if (pick.length >= order.length && order.length > 2) {
      const n = Math.max(1, Math.ceil(order.length * 0.6))
      pick = order.slice(0, n).filter((id) => nodeById.get(id)?.type !== 'end')
      if (!pick.length) pick = order.slice(0, Math.max(1, n - 1))
    }
    if (!pick.length) pick = [order[0]!]
    executedSet = new Set(pick)
    executedEdgeSet = new Set()
    for (const id of pick) {
      for (const edge of outMap.get(id) || []) {
        if (executedSet.has(edge.target)) executedEdgeSet.add(edge.id)
      }
    }
  }

  const pendingNodeIds = allIds.filter((id) => !executedSet.has(id))
  const executedNodeIds = order.filter((id) => executedSet.has(id))
  const executedEdgeIds = [...executedEdgeSet]

  const frames: PlaybackFrame[] = []
  const visited = new Set<string>()
  const startId = executedNodeIds[0] || order[0]
  const queue = startId ? [startId] : []

  while (queue.length) {
    const id = queue.shift()
    if (!id || visited.has(id) || !executedSet.has(id)) continue
    visited.add(id)
    frames.push({ type: ActionType.Pulse, nodeId: id })

    for (const edge of outMap.get(id) || []) {
      if (!executedEdgeSet.has(edge.id)) continue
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
