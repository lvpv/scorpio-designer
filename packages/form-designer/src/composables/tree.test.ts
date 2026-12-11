/** 字段树工具单测 */
import { describe, expect, it } from 'vitest'
import {
  appendNode,
  cloneSubtree,
  findNode,
  formulaFieldTree,
  moveInto,
  moveRelative,
  removeNode,
  updateNode,
  visibilityFieldCandidates,
} from './tree'
import type { FormFieldNode } from '@scorpio/designer-core'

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

  it('lists visibility candidates excluding self and containers', () => {
    const codes = visibilityFieldCandidates(tree, 'F0000003').map((n) => n.code)
    expect(codes).toEqual(['F0000001'])
  })

  it('moves sibling after another', () => {
    const base: FormFieldNode[] = [
      { code: 'F0000001', type: 'input', label: 'A' },
      { code: 'F0000002', type: 'input', label: 'B' },
      { code: 'F0000003', type: 'input', label: 'C' },
    ]
    const next = moveRelative(base, 'F0000003', 'F0000001', 'after')
    expect(next.map((n) => n.code)).toEqual(['F0000001', 'F0000003', 'F0000002'])
  })

  it('rejects move into own descendant', () => {
    const next = moveRelative(tree, 'F0000002', 'F0000003', 'before')
    expect(next).toEqual(tree)
  })

  it('moves into container', () => {
    const next = moveInto(tree, 'F0000001', 'F0000002')
    expect(next.map((n) => n.code)).toEqual(['F0000002'])
    expect(findNode(next, 'F0000002')?.children?.map((c) => c.code)).toEqual([
      'F0000003',
      'F0000001',
    ])
  })

  it('builds formula tree with subTable children', () => {
    const nodes: FormFieldNode[] = [
      { code: 'F0000001', type: 'input', label: '标题' },
      {
        code: 'Dsub1',
        type: 'subTable',
        label: '明细',
        children: [
          { code: 'F0000002', type: 'number', label: '金额' },
          { code: 'F0000003', type: 'input', label: '备注' },
        ],
      },
    ]
    expect(formulaFieldTree(nodes, 'F0000001')).toEqual([
      {
        code: 'Dsub1',
        label: '明细',
        fieldType: 'subTable',
        children: [
          { code: 'F0000002', label: '金额', fieldType: 'number' },
          { code: 'F0000003', label: '备注', fieldType: 'input' },
        ],
      },
    ])
  })

  it('expands dateRange into start/end parts', () => {
    const nodes = [
      { code: 'F0000001', type: 'input', label: '标题' },
      { code: 'F0000002', type: 'dateRange', label: '假期' },
    ]
    expect(formulaFieldTree(nodes, null)).toEqual([
      { code: 'F0000001', label: '标题', fieldType: 'input' },
      {
        code: 'F0000002',
        label: '假期',
        fieldType: 'dateRange',
        children: [
          { code: 'start', label: '开始日期', fieldType: 'date' },
          { code: 'end', label: '结束日期', fieldType: 'date' },
        ],
      },
    ])
    expect(
      formulaFieldTree(nodes, 'F0000002', { excludeRangePart: 'start' }),
    ).toEqual([
      { code: 'F0000001', label: '标题', fieldType: 'input' },
      {
        code: 'F0000002',
        label: '假期',
        fieldType: 'dateRange',
        children: [
          { code: 'end', label: '结束日期', fieldType: 'date' },
        ],
      },
    ])
  })

  it('clones subtree with new codes', () => {
    const { node, nextSeq } = cloneSubtree(
      {
        code: 'F0000002',
        type: 'column',
        children: [{ code: 'F0000003', type: 'input', label: 'B' }],
      },
      3,
    )
    expect(node.code).toBe('F0000004')
    expect(node.children?.[0]?.code).toBe('F0000005')
    expect(node.children?.[0]?.label).toBe('B')
    expect(nextSeq).toBe(5)
  })
})
