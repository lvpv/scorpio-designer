/**
 * 给尚未设置坐标的节点补默认位置（对标验证仓 flowLayout.ensureLayout）。
 * 成环图每个节点只入队一次；缺失坐标按从 start 出发的 BFS 分层竖排。
 */

export type EnsureLayoutNode = {
  id: string
  type?: string
  nodeType?: string
  x?: number
  y?: number
  width?: number
  height?: number
}

export type EnsureLayoutEdge = {
  source: string
  target: string
}

export type EnsureLayoutModel = {
  nodes: EnsureLayoutNode[]
  edges: EnsureLayoutEdge[]
}

function snapNodePixel(node: EnsureLayoutNode): void {
  if (typeof node.x === 'number') node.x = Math.round(node.x)
  if (typeof node.y === 'number') node.y = Math.round(node.y)
  if (typeof node.width === 'number' && node.width > 0)
    node.width = Math.round(node.width)
  if (typeof node.height === 'number' && node.height > 0)
    node.height = Math.round(node.height)
}

function isMissingCoord(node: EnsureLayoutNode): boolean {
  return typeof node.x !== 'number' || typeof node.y !== 'number'
}

/** 整图叠在同一点（含全是 0,0）时视为需重排 */
function isCollapsedCluster(nodes: EnsureLayoutNode[]): boolean {
  if (nodes.length < 2) return false
  const first = nodes[0]!
  const fx = typeof first.x === 'number' ? first.x : 0
  const fy = typeof first.y === 'number' ? first.y : 0
  return nodes.every((n) => {
    const x = typeof n.x === 'number' ? n.x : 0
    const y = typeof n.y === 'number' ? n.y : 0
    return x === fx && y === fy
  })
}

export function ensureLayout(model: EnsureLayoutModel): void {
  if (!model.nodes?.length) return

  const forceAll = isCollapsedCluster(model.nodes)
  if (forceAll) {
    for (const n of model.nodes) {
      delete n.x
      delete n.y
    }
  }

  const layerOf = new Map<string, number>()
  const start =
    model.nodes.find(
      (n) => n.type === 'start' || n.nodeType === 'start',
    ) || model.nodes[0]
  if (!start) return

  const queue = [start.id]
  layerOf.set(start.id, 0)
  while (queue.length) {
    const id = queue.shift()!
    const layer = layerOf.get(id) ?? 0
    for (const edge of model.edges.filter((e) => e.source === id)) {
      if (layerOf.has(edge.target)) continue
      layerOf.set(edge.target, layer + 1)
      queue.push(edge.target)
    }
  }

  let orphanLayer = Math.max(0, ...layerOf.values(), -1) + 1
  for (const node of model.nodes) {
    if (!layerOf.has(node.id)) layerOf.set(node.id, orphanLayer++)
  }

  const columns = new Map<number, EnsureLayoutNode[]>()
  for (const node of model.nodes) {
    const layer = layerOf.get(node.id) ?? 0
    if (!columns.has(layer)) columns.set(layer, [])
    columns.get(layer)!.push(node)
  }

  for (const [layer, nodes] of columns) {
    nodes.forEach((node, index) => {
      if (isMissingCoord(node)) {
        if (typeof node.x !== 'number') node.x = 200 + index * 160
        if (typeof node.y !== 'number') node.y = 48 + layer * 100
      }
      snapNodePixel(node)
    })
  }

  for (const node of model.nodes) snapNodePixel(node)
}
