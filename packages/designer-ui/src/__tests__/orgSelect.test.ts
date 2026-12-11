import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  ORG_SCOPE_NONE,
  buildOrgLookup,
  buildOrgTree,
  collectOrgSubtreeIds,
  flattenOrgTree,
  isOrgFieldType,
  mergeOrgScopeIds,
  normalizeOrgSelection,
  normalizeScopeIds,
  orgSelectionModel,
  scopeIdsFromFieldValue,
  scopeOrgTree,
  type OrgEntity,
} from '../orgCatalog'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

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
        children: [
          { id: 'u1', name: '张三', kind: 'user', parentId: 'd2', deptName: '研发' },
          { id: 'u2', name: '李四', kind: 'user', parentId: 'd2', deptName: '研发' },
        ],
      },
      { id: 'd3', name: '市场', kind: 'dept' },
    ],
  },
]

describe('orgCatalog', () => {
  it('builds nested tree from flat parentId list', () => {
    const flat: OrgEntity[] = [
      { id: 'd1', name: '总部', kind: 'dept', parentId: null },
      { id: 'd2', name: '研发', kind: 'dept', parentId: 'd1' },
      { id: 'd2a', name: '前端', kind: 'dept', parentId: 'd2' },
      { id: 'd3', name: '市场', kind: 'dept', parentId: 'd1' },
    ]
    const nested = buildOrgTree(flat)
    expect(nested).toHaveLength(1)
    expect(nested[0]?.id).toBe('d1')
    expect(nested[0]?.children?.map((c) => c.id)).toEqual(['d2', 'd3'])
    expect(nested[0]?.children?.[0]?.children?.map((c) => c.id)).toEqual([
      'd2a',
    ])
  })

  it('keeps dept roots when user ids collide with dept ids', () => {
    const flat: OrgEntity[] = [
      { id: '100', name: '芋道源码', kind: 'dept', parentId: null },
      { id: '101', name: '深圳总公司', kind: 'dept', parentId: '100' },
      { id: '100', name: '测试号02', kind: 'user', parentId: '100' },
      { id: '103', name: '研发部门', kind: 'dept', parentId: '101' },
      { id: '103', name: '源码', kind: 'user', parentId: '103' },
    ]
    const nested = buildOrgTree(flat)
    expect(nested).toHaveLength(1)
    expect(nested[0]).toMatchObject({ id: '100', kind: 'dept', name: '芋道源码' })
    const shenzhen = nested[0]?.children?.find((c) => c.id === '101')
    expect(shenzhen?.kind).toBe('dept')
    expect(nested[0]?.children?.some((c) => c.kind === 'user' && c.name === '测试号02')).toBe(
      true,
    )
    const rd = shenzhen?.children?.find((c) => c.id === '103' && c.kind === 'dept')
    expect(rd?.name).toBe('研发部门')
    expect(rd?.children?.some((c) => c.kind === 'user' && c.name === '源码')).toBe(true)
    const lookupUser = buildOrgLookup(nested, 'user')
    expect(lookupUser.get('100')?.kind).toBe('user')
    const lookupDept = buildOrgLookup(nested, 'dept')
    expect(lookupDept.get('100')?.kind).toBe('dept')
  })

  it('flattens and scopes tree', () => {
    expect(flattenOrgTree(tree).map((n) => n.id)).toEqual([
      'd1',
      'd2',
      'u1',
      'u2',
      'd3',
    ])
    /* scope 保留命中 + 祖先 + 子孙（限定在部门下可选人员/子部门） */
    const scoped = scopeOrgTree(tree, ['d2'])
    expect(flattenOrgTree(scoped).map((n) => n.id)).toEqual([
      'd1',
      'd2',
      'u1',
      'u2',
    ])
    expect(collectOrgSubtreeIds(tree, 'd2')).toEqual(['d2', 'u1', 'u2'])
    expect(scopeOrgTree(tree, [ORG_SCOPE_NONE])).toEqual([])
  })

  it('normalizes selection to entities', () => {
    const lookup = buildOrgLookup(tree)
    expect(normalizeOrgSelection('u1', false, lookup)[0]?.name).toBe('张三')
    expect(normalizeOrgSelection(['u1', 'u2'], true, lookup)).toHaveLength(2)
    expect(orgSelectionModel([{ id: 'u1', name: '张三', kind: 'user' }], false)).toMatchObject({
      id: 'u1',
    })
    expect(normalizeScopeIds([{ id: 'd2' }, 'd3'])).toEqual(['d2', 'd3'])
  })

  it('merges static scope with dept field value', () => {
    expect(scopeIdsFromFieldValue({ id: 'd2', name: '研发', kind: 'dept' })).toEqual([
      'd2',
    ])
    expect(scopeIdsFromFieldValue([{ id: 'd2' }, { id: 'd3' }])).toEqual([
      'd2',
      'd3',
    ])
    expect(mergeOrgScopeIds(['d1'], ['d2'])).toEqual(['d1', 'd2'])
    expect(mergeOrgScopeIds([], [], { hasScopeField: true })).toEqual([
      ORG_SCOPE_NONE,
    ])
    expect(mergeOrgScopeIds([], [], { hasScopeField: false })).toBeNull()
  })

  it('recognizes org field types', () => {
    expect(isOrgFieldType('userSelect')).toBe(true)
    expect(isOrgFieldType('deptMulti')).toBe(true)
    expect(isOrgFieldType('input')).toBe(false)
  })
})

describe('org select wiring', () => {
  it('plugins + primitive + field component exist', () => {
    const plugins = readFileSync(join(root, 'createBuiltinPlugins.ts'), 'utf8')
    expect(plugins).toMatch(/type: 'userSelect'/)
    expect(plugins).toMatch(/type: 'userMulti'/)
    expect(plugins).toMatch(/type: 'deptSelect'/)
    expect(plugins).toMatch(/type: 'deptMulti'/)
    expect(plugins).toMatch(/SdOrgSelect/)
    expect(
      readFileSync(join(root, 'primitives/SdOrgSelectPrimitive.vue'), 'utf8'),
    ).toMatch(/sd-org-panel/)
    expect(
      readFileSync(join(root, 'components/SdOrgSelect.vue'), 'utf8'),
    ).toMatch(/selectScope/)
    expect(plugins).toMatch(/selectScopeIncludeChildren/)
    expect(
      readFileSync(join(root, 'primitives/SdOrgScopeModal.vue'), 'utf8'),
    ).toMatch(/选人范围|部门范围/)
    expect(
      readFileSync(join(root, 'primitives/SdOrgDefaultModal.vue'), 'utf8'),
    ).toMatch(/动态参数|当前用户/)
    expect(readFileSync(join(root, 'index.ts'), 'utf8')).toMatch(
      /SdOrgDefaultModal/,
    )
    expect(readFileSync(join(root, 'fieldAdapters.ts'), 'utf8')).toMatch(
      /listUsers/,
    )
  })
})
