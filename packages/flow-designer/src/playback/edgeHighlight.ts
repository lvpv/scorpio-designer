/** 预览回放边 class（对齐 lab edgeHighlight.ts） */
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
): { flowed: boolean; flowing: boolean; pending: boolean } {
  const flowing = !!previewing && flowingEdgeId === edgeId
  const flowed =
    !!previewing && flowedEdgeIds.includes(edgeId) && !flowing
  const pending =
    !!previewing &&
    pendingEdgeIds.includes(edgeId) &&
    !flowing &&
    !flowed
  return { flowed, flowing, pending }
}
