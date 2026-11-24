import { describe, expect, it } from 'vitest'
import { createEmptyFlowSchema } from './createEmpty'
import { createFlowEdgeId, createFlowNodeId } from './codes'
import { validateFlowSchema } from './validate'

describe('validateFlowSchema', () => {
  it('accepts default start→fillSheet→end graph', () => {
    const s = createEmptyFlowSchema()
    expect(s.nodes.map((n) => n.type)).toEqual(['start', 'fillSheet', 'end'])
    expect(s.edges).toHaveLength(2)
    expect(validateFlowSchema(s).ok).toBe(true)
  })

  it('rejects dangling edge', () => {
    const s = createEmptyFlowSchema()
    s.nodes.push({
      id: createFlowNodeId(),
      type: 'start',
      name: '开始',
      x: 0,
      y: 0,
    })
    s.edges.push({
      id: createFlowEdgeId(),
      source: s.nodes[0]!.id,
      target: 'missing',
    })
    const r = validateFlowSchema(s)
    expect(r.ok).toBe(false)
    expect(r.issues.some((i) => i.path.includes('target'))).toBe(true)
  })
})
