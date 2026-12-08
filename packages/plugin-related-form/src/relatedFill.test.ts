import { describe, expect, it } from 'vitest'
import { applyRelatedFillMap } from './relatedFill'

describe('applyRelatedFillMap', () => {
  it('maps source attrs to target codes', () => {
    expect(
      applyRelatedFillMap(
        { title: 'F1', amount: 'F2' },
        { title: '请假单', amount: 3, id: 'r1' },
      ),
    ).toEqual({ F1: '请假单', F2: 3 })
  })

  it('clears targets when row is null', () => {
    expect(applyRelatedFillMap({ title: 'F1' }, null)).toEqual({ F1: '' })
  })

  it('ignores empty target codes', () => {
    expect(applyRelatedFillMap({ title: '' }, { title: 'x' })).toEqual({})
  })
})
