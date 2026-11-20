/** 字段树工具单测 */
import { describe, expect, it } from 'vitest'
import { appendNode, findNode, removeNode, updateNode } from './tree'
import type { FormFieldNode } from '@scorpio/core'

const tree: FormFieldNode[] = [
  { code: 'F0000001', type: 'input', label: 'A' },
  {
    code: 'F0000002',
    type: 'column',
    children: [{ code: 'F0000003', type: 'number', label: 'B' }],
  },
]

describe('tree helpers', () => {
  it('finds nested node', () => {
    expect(findNode(tree, 'F0000003')?.label).toBe('B')
  })

  it('updates nested label', () => {
    const next = updateNode(tree, 'F0000003', { label: 'B2' })
    expect(findNode(next, 'F0000003')?.label).toBe('B2')
    expect(findNode(tree, 'F0000003')?.label).toBe('B')
  })

  it('appends into container', () => {
    const next = appendNode(
      tree,
      { code: 'F0000004', type: 'switch', label: 'C' },
      'F0000002',
    )
    expect(findNode(next, 'F0000002')?.children?.map((c) => c.code)).toEqual([
      'F0000003',
      'F0000004',
    ])
  })

  it('removes node', () => {
    const next = removeNode(tree, 'F0000002')
    expect(findNode(next, 'F0000003')).toBeNull()
    expect(next).toHaveLength(1)
  })
})
