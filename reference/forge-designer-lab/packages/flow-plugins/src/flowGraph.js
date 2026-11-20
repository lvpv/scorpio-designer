/** 与 app flowModel.GATEWAY_TYPES 对齐；宿主可覆写 createFlowDesigner.isGateway */
const GATEWAY_TYPES = new Set()
function isGateway(nodeType) {
  return GATEWAY_TYPES.has(nodeType)
}

export function nodeById(model, id) {
  return model.nodes.find(item => item.id === id) || null
}

export function outgoing(model, id) {
  return model.edges.filter(edge => edge.source === id)
}

function reachable(model, id, bucket = new Set()) {
  if (!id || bucket.has(id))
    return bucket
  bucket.add(id)
  for (const edge of outgoing(model, id))
    reachable(model, edge.target, bucket)
  return bucket
}

export function mergeTarget(model, gatewayId) {
  const outs = outgoing(model, gatewayId)
  if (outs.length < 2)
    return ''
  const sets = outs.map(edge => reachable(model, edge.target))
  const hit = model.nodes.find(node => sets.every(set => set.has(node.id)))
  return hit?.id || ''
}

export function edgeById(model, id) {
  return model.edges.find(edge => edge.id === id) || null
}

export function edgeBetween(model, source, target) {
  return model.edges.find(edge => edge.source === source && edge.target === target) || null
}

export function tailEdge(model, startId, joinId) {
  let id = startId
  const seen = new Set()
  while (id && id !== joinId && !seen.has(id)) {
    seen.add(id)
    const outs = outgoing(model, id)
    const direct = outs.find(edge => edge.target === joinId)
    if (direct)
      return direct
    if (outs.length !== 1)
      return null
    id = outs[0].target
  }
  return null
}

export function sequenceFrom(model, startId, stopId = '') {
  const items = []
  let id = startId
  const seen = new Set()
  while (id && id !== stopId && !seen.has(id)) {
    seen.add(id)
    const node = nodeById(model, id)
    if (!node)
      break
    items.push(node)
    if (isGateway(node.nodeType))
      break
    const next = outgoing(model, id)
    if (next.length !== 1)
      break
    id = next[0].target
  }
  return items
}
