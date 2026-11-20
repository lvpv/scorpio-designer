/**
 * 边是否应高亮（单选边，或多选时两端都在选中集）
 */
export function isEdgeHighlighted(
  edge: { id: string, source: string, target: string },
  state?: {
    selectedEdgeId?: string
    selectedIds?: string[]
  } | null,
): boolean {
  if (state?.selectedEdgeId === edge.id)
    return true
  const ids = state?.selectedIds
  if (!ids?.length || state?.selectedEdgeId)
    return false
  return ids.length > 1 && ids.includes(edge.source) && ids.includes(edge.target)
}

/**
 * 预览回放边 class
 */
export function edgePlayClass(
  edgeId: string,
  {
    previewing,
    flowingEdgeId,
    flowedEdgeIds = [],
    pendingEdgeIds = [],
  }: {
    previewing?: boolean
    flowingEdgeId?: string
    flowedEdgeIds?: string[]
    pendingEdgeIds?: string[]
  } = {},
): { flowed: boolean, flowing: boolean, pending: boolean } {
  const flowing = !!previewing && flowingEdgeId === edgeId
  const flowed = !!previewing && flowedEdgeIds.includes(edgeId) && !flowing
  const pending = !!previewing && pendingEdgeIds.includes(edgeId) && !flowing && !flowed
  return { flowed, flowing, pending }
}
