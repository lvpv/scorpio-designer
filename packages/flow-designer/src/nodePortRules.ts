/**
 * 端口规则 —— 对齐 lab canvas/nodePortRules.ts
 * 优先插件 ports；否则 start 不可作终点、end 不可作起点。
 */

type PortCapable = {
  canBeSource?: boolean
  canBeTarget?: boolean
}

type RegistryLike = {
  getNode?: (type: string) => { ports?: PortCapable } | undefined
} | null | undefined

type NodeLike = {
  type?: string
  nodeType?: string
} | null | undefined

function nodeTypeOf(node: NodeLike) {
  return node?.type || node?.nodeType || ''
}

export function canNodeBeSource(node: NodeLike, registry?: RegistryLike): boolean {
  if (!node) return false
  const ports = registry?.getNode?.(nodeTypeOf(node))?.ports
  if (ports?.canBeSource != null) return !!ports.canBeSource
  return nodeTypeOf(node) !== 'end'
}

export function canNodeBeTarget(node: NodeLike, registry?: RegistryLike): boolean {
  if (!node) return false
  const ports = registry?.getNode?.(nodeTypeOf(node))?.ports
  if (ports?.canBeTarget != null) return !!ports.canBeTarget
  return nodeTypeOf(node) !== 'start'
}
