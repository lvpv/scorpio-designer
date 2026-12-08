import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  fieldCodesHiddenByCollapsedGroups,
  indexAfterGroupEnd,
  nestByGroupTitle,
} from '../groupTitle'

function f(
  code: string,
  type: string,
  label = code,
): FormFieldNode {
  return { code, type, label, props: {} }
}

describe('groupTitle collapse / nest', () => {
  const list = [
    f('g1', 'groupTitle', '一组'),
    f('a', 'input'),
    f('b', 'input'),
    f('g2', 'groupTitle', '二组'),
    f('c', 'input'),
    f('d', 'number'),
  ]

  it('hides fields until next groupTitle when collapsed', () => {
    const hidden = fieldCodesHiddenByCollapsedGroups(list, new Set(['g1']))
    expect([...hidden].sort()).toEqual(['a', 'b'])
  })

  it('can collapse multiple groups', () => {
    const hidden = fieldCodesHiddenByCollapsedGroups(
      list,
      new Set(['g1', 'g2']),
    )
    expect([...hidden].sort()).toEqual(['a', 'b', 'c', 'd'])
  })

  it('leading ungrouped fields nest under synthetic', () => {
    const nested = nestByGroupTitle([
      f('x', 'input'),
      f('g1', 'groupTitle'),
      f('y', 'input'),
    ])
    expect(nested[0]?.synthetic).toBe(true)
    expect(nested[0]?.children.map((n) => n.code)).toEqual(['x'])
    expect(nested[1]?.code).toBe('g1')
    expect(nested[1]?.children.map((n) => n.code)).toEqual(['y'])
  })

  it('indexAfterGroupEnd inserts before next groupTitle', () => {
    expect(indexAfterGroupEnd(list, 'g1')).toBe(3)
    expect(indexAfterGroupEnd(list, 'g2')).toBe(6)
    expect(indexAfterGroupEnd(list, 'missing')).toBe(6)
  })
})
