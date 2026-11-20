import type { FlowNodeLike } from '@forge/flow-geometry'

type LayoutNode = FlowNodeLike & {
  id: string
  nodeType?: string
  x?: number
  y?: number
  width?: number
  height?: number
}

type LayoutEdge = {
  source: string
  target: string
}

type LayoutModel = {
  nodes: LayoutNode[]
  edges: LayoutEdge[]
}

/**
 * 把节点几何落到整数像素（半像素是默认发虚主因）。
 */
export function snapNodePixel(node: LayoutNode | null | undefined): void {
  if (!node)
    return
  if (typeof node.x === 'number')
    node.x = Math.round(node.x)
  if (typeof node.y === 'number')
    node.y = Math.round(node.y)
  if (typeof node.width === 'number' && node.width > 0)
    node.width = Math.round(node.width)
  if (typeof node.height === 'number' && node.height > 0)
    node.height = Math.round(node.height)
}

/**
 * 给尚未设置坐标的节点补默认位置。
 * 图中可能有回流边（成环），因此每个节点只入队一次，禁止按层数反复抬升。
 */
export function ensureLayout(model: LayoutModel): void {
  const layerOf = new Map<string, number>()
  const start = model.nodes.find(node => node.nodeType === 'start') || model.nodes[0]
  if (!start)
    return

  const queue = [start.id]
  layerOf.set(start.id, 0)
  while (queue.length) {
    const id = queue.shift()!
    const layer = layerOf.get(id) ?? 0
    for (const edge of model.edges.filter(item => item.source === id)) {
      if (layerOf.has(edge.target))
        continue
      layerOf.set(edge.target, layer + 1)
      queue.push(edge.target)
    }
  }

  // 未从开始可达的节点（孤立/仅回流）排在末列
  let orphanLayer = Math.max(0, ...layerOf.values(), -1) + 1
  for (const node of model.nodes) {
    if (!layerOf.has(node.id))
      layerOf.set(node.id, orphanLayer++)
  }

  const columns = new Map<number, LayoutNode[]>()
  for (const node of model.nodes) {
    const layer = layerOf.get(node.id) ?? 0
    if (!columns.has(layer))
      columns.set(layer, [])
    columns.get(layer)!.push(node)
  }

  for (const [layer, nodes] of columns) {
    nodes.forEach((node, index) => {
      // 扁卡片 122×42：纵向主流程按层排布，间距贴近氚云样本
      if (typeof node.x !== 'number')
        node.x = 200 + index * 160
      if (typeof node.y !== 'number')
        node.y = 48 + layer * 100
      snapNodePixel(node)
    })
  }

  for (const node of model.nodes)
    snapNodePixel(node)
}
