import { describe, expect, it } from 'vitest'
import {
  hasIcon,
  iconForField,
  iconForFormulaField,
  iconForNode,
  listBuiltinIcons,
  registerIcon,
  resolveIcon,
} from '../registry'

describe('icon registry', () => {
  it('resolves lucide-style multi-node icons offline', () => {
    const search = resolveIcon('search')
    expect(search.length).toBeGreaterThan(1)
    expect(search[0][0]).toBe('circle')
    expect(hasIcon('trash')).toBe(true)
    expect(listBuiltinIcons().length).toBeGreaterThan(30)
  })

  it('includes subtable toolbar icons', () => {
    for (const name of ['sort', 'expand', 'collapse', 'resetWidth'] as const) {
      expect(hasIcon(name)).toBe(true)
      expect(resolveIcon(name).length).toBeGreaterThan(0)
    }
  })

  it('maps field and flow node types', () => {
    expect(iconForField('input')).toBe('input')
    expect(iconForField('unknown')).toBe('form')
    expect(iconForNode('approver')).toBe('approver')
    expect(iconForNode('x')).toBe('flow')
  })

  it('maps formula left-tree icons (氚云系统字段 + 业务类型)', () => {
    expect(hasIcon('formulaFx')).toBe(true)
    expect(iconForFormulaField('OwnerId')).toBe('users')
    expect(iconForFormulaField('CreatedTime')).toBe('date')
    expect(iconForFormulaField('F1', 'number')).toBe('number')
    expect(iconForField('formula')).toBe('formulaFx')
  })

  it('allows host registerIcon override', () => {
    registerIcon('customBiz', [['path', { d: 'M0 0h24v24H0z' }]])
    expect(resolveIcon('customBiz')[0][0]).toBe('path')
  })
})
