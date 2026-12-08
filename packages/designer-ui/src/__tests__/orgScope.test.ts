import { describe, expect, it } from 'vitest'
import { ORG_SCOPE_NONE, type OrgEntity } from '../orgCatalog'
import {
  filterUsersByOrgScope,
  normalizeOrgScopeConfig,
  orgScopeConfigToProps,
  resolveOrgScopeNodeIds,
  scopeOrgTreeByConfig,
} from '../orgScope'

const tree: OrgEntity[] = [
  {
    id: 'd1',
    name: '总部',
    kind: 'dept',
    children: [
      {
        id: 'd2',
        name: '研发',
        kind: 'dept',
        parentId: 'd1',
        children: [
          {
            id: 'd2a',
            name: '前端',
            kind: 'dept',
            parentId: 'd2',
            children: [
              {
                id: 'u3',
                name: '王五',
                kind: 'user',
                parentId: 'd2a',
              },
            ],
          },
          { id: 'u1', name: '张三', kind: 'user', parentId: 'd2' },
          { id: 'u2', name: '李四', kind: 'user', parentId: 'd2' },
        ],
      },
      { id: 'd3', name: '市场', kind: 'dept', parentId: 'd1' },
    ],
  },
]

describe('orgScope', () => {
  it('normalizes legacy ids + field into selectScope', () => {
    const cfg = normalizeOrgScopeConfig(
      {
        selectScopeIds: ['d2'],
        selectScopeField: 'F_dept',
        selectScopeIncludeChildren: false,
      },
      'user',
    )
    expect(cfg.includeChildren).toBe(false)
    expect(cfg.items).toEqual([
      { id: 'd2', name: 'd2', kind: 'user' },
      { id: 'F_dept', name: 'F_dept', kind: 'field' },
    ])
  })

  it('resolves field + preset into node ids', () => {
    expect(
      resolveOrgScopeNodeIds(
        {
          items: [{ id: 'F1', name: '所属部门', kind: 'field' }],
          includeChildren: true,
        },
        { values: {} },
      ),
    ).toEqual([ORG_SCOPE_NONE])

    expect(
      resolveOrgScopeNodeIds(
        {
          items: [
            { id: 'd2', name: '研发', kind: 'dept' },
            { id: 'F1', name: '部门', kind: 'field' },
          ],
          includeChildren: true,
        },
        {
          values: {
            F1: { id: 'd3', name: '市场', kind: 'dept' },
          },
        },
      ),
    ).toEqual(['d2', 'd3'])

    expect(
      resolveOrgScopeNodeIds(
        {
          items: [{ id: '-1', name: '当前用户所在部门', kind: 'preset' }],
          includeChildren: true,
        },
        { currentOrgId: 'd2' },
      ),
    ).toEqual(['d2'])
  })

  it('filters users by dept with/without children', () => {
    const users = [
      { id: 'u1', name: '张三', kind: 'user' as const, parentId: 'd2' },
      { id: 'u2', name: '李四', kind: 'user' as const, parentId: 'd2' },
      { id: 'u3', name: '王五', kind: 'user' as const, parentId: 'd2a' },
    ]
    const direct = filterUsersByOrgScope(users, tree, ['d2'], false)
    expect(direct.map((u) => u.id)).toEqual(['u1', 'u2'])
    const all = filterUsersByOrgScope(users, tree, ['d2'], true)
    expect(all.map((u) => u.id).sort()).toEqual(['u1', 'u2', 'u3'])
  })

  it('scopes tree by includeChildren', () => {
    const noChild = scopeOrgTreeByConfig(tree, ['d2'], false)
    const idsNo = noChild.flatMap(function walk(n: OrgEntity): string[] {
      return [n.id, ...(n.children || []).flatMap(walk)]
    })
    expect(idsNo).toEqual(['d1', 'd2'])

    const withChild = scopeOrgTreeByConfig(tree, ['d2'], true)
    const idsYes = withChild.flatMap(function walk(n: OrgEntity): string[] {
      return [n.id, ...(n.children || []).flatMap(walk)]
    })
    expect(idsYes).toContain('d2a')
    expect(idsYes).toContain('u1')
  })

  it('writes compat props from config', () => {
    const props = orgScopeConfigToProps({
      items: [
        { id: 'd2', name: '研发', kind: 'dept' },
        { id: 'F_dept', name: '故障所属部门', kind: 'field' },
      ],
      includeChildren: true,
    })
    expect(props.selectScopeIds).toEqual(['d2'])
    expect(props.selectScopeField).toBe('F_dept')
    expect(props.selectScopeIncludeChildren).toBe(true)
  })
})
