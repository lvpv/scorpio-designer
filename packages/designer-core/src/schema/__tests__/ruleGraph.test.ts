import { describe, expect, it } from 'vitest'
import { evaluateRules } from '../evaluateRules'
import {
  collectDirtyRuleIndexes,
  compileRuleGraph,
  evaluateRulesIncremental,
  extractFormulaFieldRefs,
} from '../ruleGraph'
import type { FormSchema } from '../types'

describe('ruleGraph', () => {
  it('extracts formula field refs', () => {
    expect(extractFormulaFieldRefs('{A}+{B}*2')).toEqual(['A', 'B'])
  })

  it('collects dirty rules with set chain', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'A', value: 1 },
          action: 'set',
          target: 'B',
          value: 10,
        },
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'B', value: 10 },
          action: 'set',
          target: 'C',
          value: 20,
        },
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'Z', value: 1 },
          action: 'set',
          target: 'Y',
          value: 9,
        },
      ],
    }
    const graph = compileRuleGraph(schema)
    expect(collectDirtyRuleIndexes(graph, ['A'])).toEqual([0, 1])
    expect(collectDirtyRuleIndexes(graph, ['Z'])).toEqual([2])
  })

  it('copy + setFormula linkage', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'flag', value: true },
          action: 'copy',
          target: 'name2',
          value: 'name1',
        },
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'flag', value: true },
          action: 'setFormula',
          target: 'total',
          value: '{qty}*2',
        },
      ],
    }
    const r = evaluateRules(schema, {
      flag: true,
      name1: '张三',
      name2: '',
      qty: 5,
      total: 0,
    })
    expect(r.valuesPatch.name2).toBe('张三')
    expect(r.valuesPatch.total).toBe(10)
  })

  it('incremental matches full eval for dirty subset', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'visibility',
          target: 'X',
          when: { operator: 'eq', field: 'A', value: 1 },
        },
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'A', value: 1 },
          action: 'set',
          target: 'B',
          value: 9,
        },
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'Z', value: 1 },
          action: 'set',
          target: 'Y',
          value: 8,
        },
      ],
    }
    const values = { A: 1, B: 0, Z: 0, Y: 0 }
    const full = evaluateRules(schema, values)
    const inc = evaluateRulesIncremental(schema, values, ['A'])
    expect(inc.valuesPatch.B).toBe(full.valuesPatch.B)
    expect(inc.hidden.X).toBe(full.hidden.X)
  })
})
