import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  defaultWidthForKey,
  gridColWidthPx,
  GRID_COL_DEFAULT_WIDTH,
} from '../subTableColWidth'
import { isAllowedInSubTable } from '../../dnd/sortablePresets'
import { resolveContainerAddTarget } from '../../layout/addTarget'

describe('subTableColWidth', () => {
  it('uses type defaults and overrides', () => {
    expect(defaultWidthForKey('textarea')).toBe(288)
    expect(defaultWidthForKey('unknown')).toBe(GRID_COL_DEFAULT_WIDTH)
    const node: FormFieldNode = {
      code: 'F0000001',
      type: 'input',
      props: { columnWidth: 220 },
    }
    expect(gridColWidthPx(node)).toBe(220)
    expect(gridColWidthPx(node, { F0000001: 300 })).toBe(300)
  })
})

describe('subTable placement', () => {
  it('forbids layout types in subTable', () => {
    expect(isAllowedInSubTable('input')).toBe(true)
    expect(isAllowedInSubTable('subTable')).toBe(false)
    expect(isAllowedInSubTable('tabs')).toBe(false)
    expect(isAllowedInSubTable('column')).toBe(false)
    expect(isAllowedInSubTable('groupTitle')).toBe(false)
    expect(isAllowedInSubTable('description')).toBe(false)
  })

  it('resolves add target to subTable when selected', () => {
    const fields: FormFieldNode[] = [
      {
        code: 'Dsub1',
        type: 'subTable',
        children: [{ code: 'F0000001', type: 'input', label: '列1' }],
      },
    ]
    expect(resolveContainerAddTarget(fields, 'Dsub1')).toEqual({
      type: 'subTable',
      parentCode: 'Dsub1',
    })
    expect(resolveContainerAddTarget(fields, 'F0000001')).toEqual({
      type: 'subTable',
      parentCode: 'Dsub1',
    })
  })
})
