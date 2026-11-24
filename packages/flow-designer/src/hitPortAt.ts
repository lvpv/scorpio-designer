import {
  PORTS,
  nodeRect,
  portPoint,
  type FlowNodeLike,
  type PortDirection,
} from '@scorpio/flow-geometry'

export type PortHit = {
  nodeId: string
  direction: PortDirection
  x: number
  y: number
}

/** 世界坐标命中最近端口 */
export function hitPortAt(
  nodes: FlowNodeLike[] | null | undefined,
  worldX: number,
  worldY: number,
  threshold = 14,
  excludeId = '',
): PortHit | null {
  let best: PortHit | null = null
  let bestDist = threshold
  for (const node of nodes || []) {
    if (excludeId && node.id === excludeId) continue
    const rect = nodeRect(node)
    for (const dir of PORTS) {
      const p = portPoint(rect, dir)
      const d = Math.hypot(p.x - worldX, p.y - worldY)
      if (d <= bestDist) {
        bestDist = d
        best = {
          nodeId: String(node.id),
          direction: dir,
          x: p.x,
          y: p.y,
        }
      }
    }
  }
  return best
}
