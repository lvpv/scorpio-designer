import { describe, expect, it } from 'vitest'
import {
  aggregateColumn,
  evaluateFormula,
  normalizeAggregateKind,
} from '../formula'

describe('aggregateColumn', () => {
  it('sum / avg / count / min / max', () => {
    const vals = [1, '2', null, '', 3]
    expect(aggregateColumn(vals, 'sum')).toBe(6)
    expect(aggregateColumn(vals, 'avg')).toBe(2)
    expect(aggregateColumn(vals, 'count')).toBe(3)
    expect(aggregateColumn(vals, 'min')).toBe(1)
    expect(aggregateColumn(vals, 'max')).toBe(3)
    expect(aggregateColumn(vals, 'none')).toBeNull()
  })
})

describe('evaluateFormula', () => {
  it('SUM over main field list via sub table path', () => {
    const v = evaluateFormula('SUM({D1.amt})', {
      values: {},
      subTables: {
        D1: [{ amt: 10 }, { amt: 20 }, { amt: '5' }],
      },
    })
    expect(v).toBe(35)
  })

  it('arithmetic with field refs', () => {
    expect(
      evaluateFormula('{price}*{qty}', {
        values: { price: 12.5, qty: 2 },
      }),
    ).toBe(25)
  })

  it('normalizeAggregateKind', () => {
    expect(normalizeAggregateKind('SUM')).toBe('sum')
    expect(normalizeAggregateKind('x')).toBe('none')
  })
})
