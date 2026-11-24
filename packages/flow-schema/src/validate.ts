import { FLOW_SCHEMA_VERSION, type FlowSchema } from './types'

export interface FlowSchemaIssue {
  path: string
  message: string
}

export interface ValidateFlowSchemaResult {
  ok: boolean
  issues: FlowSchemaIssue[]
}

export function validateFlowSchema(input: unknown): ValidateFlowSchemaResult {
  const issues: FlowSchemaIssue[] = []
  if (!input || typeof input !== 'object') {
    return { ok: false, issues: [{ path: '', message: 'schema must be an object' }] }
  }
  const s = input as Partial<FlowSchema>
  if (s.schemaVersion !== FLOW_SCHEMA_VERSION) {
    issues.push({
      path: 'schemaVersion',
      message: `expected ${FLOW_SCHEMA_VERSION}`,
    })
  }
  if (!s.code || typeof s.code !== 'string') {
    issues.push({ path: 'code', message: 'code is required' })
  }
  if (!Array.isArray(s.nodes)) {
    issues.push({ path: 'nodes', message: 'nodes must be an array' })
  } else {
    const ids = new Set<string>()
    s.nodes.forEach((n, i) => {
      const p = `nodes[${i}]`
      if (!n?.id) issues.push({ path: `${p}.id`, message: 'id required' })
      else if (ids.has(n.id))
        issues.push({ path: `${p}.id`, message: `duplicate ${n.id}` })
      else ids.add(n.id)
      if (!n?.type) issues.push({ path: `${p}.type`, message: 'type required' })
      if (typeof n?.x !== 'number' || typeof n?.y !== 'number') {
        issues.push({ path: p, message: 'x/y must be numbers' })
      }
    })
    if (Array.isArray(s.edges)) {
      s.edges.forEach((e, i) => {
        const p = `edges[${i}]`
        if (!e?.id) issues.push({ path: `${p}.id`, message: 'id required' })
        if (!e?.source || !ids.has(e.source)) {
          issues.push({ path: `${p}.source`, message: 'unknown source' })
        }
        if (!e?.target || !ids.has(e.target)) {
          issues.push({ path: `${p}.target`, message: 'unknown target' })
        }
      })
    } else {
      issues.push({ path: 'edges', message: 'edges must be an array' })
    }
  }
  return { ok: issues.length === 0, issues }
}
