import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  childrenToSlots,
  normalizeColumnCount,
  slotsToChildren,
} from '../columnLayout'

describe('columnLayout', () => {
  it('normalizes column count to 2..4', () => {
    expect(normalizeColumnCount(1)).toBe(2)
    expect(normalizeColumnCount(3)).toBe(3)
    expect(normalizeColumnCount(9)).toBe(4)
  })

  it('maps children by layout.col with one item per slot', () => {
    const children: FormFieldNode[] = [
      { code: 'F1', type: 'input', layout: { col: 0 } },
      { code: 'F2', type: 'number', layout: { col: 1 } },
      { code: 'F3', type: 'switch', layout: { col: 0 } },
    ]
    const slots = childrenToSlots(children, 2)
    expect(slots[0]?.map((n) => n.code)).toEqual(['F1'])
    expect(slots[1]?.map((n) => n.code)).toEqual(['F2'])
  })

  it('writes layout.col when flattening slots', () => {
    const slots: FormFieldNode[][] = [
      [{ code: 'F1', type: 'input' }],
      [],
      [{ code: 'F2', type: 'date' }],
    ]
    const children = slotsToChildren(slots)
    expect(children).toEqual([
      { code: 'F1', type: 'input', layout: { span: 24, col: 0 } },
      { code: 'F2', type: 'date', layout: { span: 24, col: 2 } },
    ])
  })
})
