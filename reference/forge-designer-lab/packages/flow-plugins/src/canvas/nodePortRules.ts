/**
 * 端口规则：优先 NodePlugin.ports，否则按 start/end 硬编码回退。
 */

type PortCapable = {
  canBeSource?: boolean
  canBeTarget?: boolean
}

type RegistryLike = {
  getNode?: (type: string) => { ports?: PortCapable } | undefined
} | null | undefined

type NodeLike = {
  nodeType?: string
} | null | undefined

export function canNodeBeSource(node: NodeLike, registry?: RegistryLike): boolean {
  if (!node)
    return false
  const ports = registry?.getNode?.(node.nodeType || '')?.ports
  if (ports?.canBeSource != null)
    return !!ports.canBeSource
  return node.nodeType !== 'end'
}

export function canNodeBeTarget(node: NodeLike, registry?: RegistryLike): boolean {
  if (!node)
    return false
  const ports = registry?.getNode?.(node.nodeType || '')?.ports
  if (ports?.canBeTarget != null)
    return !!ports.canBeTarget
  return node.nodeType !== 'start'
}
