/** 一期联动/显隐求值单测 */
import { describe, expect, it } from 'vitest'
import { evaluateRules } from '../evaluateRules'
import type { FormSchema } from '../types'

describe('evaluateRules', () => {
  it('hides target when visibility when=false', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'visibility',
          target: 'F0000002',
          when: { operator: 'eq', field: 'F0000001', value: 'yes' },
        },
      ],
    }
    expect(evaluateRules(schema, { F0000001: 'no' }).hidden.F0000002).toBe(true)
    expect(evaluateRules(schema, { F0000001: 'yes' }).hidden.F0000002).toBe(false)
  })

  it('applies linkage hide/show/set', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'F0000001', value: 1 },
          action: 'hide',
          target: 'F0000002',
        },
        {
          kind: 'linkage',
          when: { operator: 'empty', field: 'F0000003' },
          action: 'set',
          target: 'F0000004',
          value: 'filled',
        },
      ],
    }
    const r = evaluateRules(schema, { F0000001: 1, F0000003: '' })
    expect(r.hidden.F0000002).toBe(true)
    expect(r.valuesPatch.F0000004).toBe('filled')
  })

  it('supports neq', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'visibility',
          target: 'F0000002',
          when: { operator: 'neq', field: 'F0000001', value: 'x' },
        },
      ],
    }
    expect(evaluateRules(schema, { F0000001: 'y' }).hidden.F0000002).toBe(false)
    expect(evaluateRules(schema, { F0000001: 'x' }).hidden.F0000002).toBe(true)
  })

  it('chains set into later when within one pass (working copy)', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'F0000001', value: 1 },
          action: 'set',
          target: 'F0000002',
          value: 'x',
        },
        {
          kind: 'visibility',
          target: 'F0000003',
          when: { operator: 'eq', field: 'F0000002', value: 'x' },
        },
      ],
    }
    // 入参里没有 F0000002；同轮 set 后 visibility 应立刻可见
    const r = evaluateRules(schema, { F0000001: 1 })
    expect(r.valuesPatch.F0000002).toBe('x')
    expect(r.hidden.F0000003).toBe(false)

    // 首条不命中时，后续 when 仍读原始空值 → 隐藏
    const r2 = evaluateRules(schema, { F0000001: 0 })
    expect(r2.valuesPatch.F0000002).toBeUndefined()
    expect(r2.hidden.F0000003).toBe(true)
  })

  it('hides target when visibility formula is true (氚云隐藏条件)', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'visibility',
          target: 'F0000002',
          when: { operator: 'formula', expression: '{F0000001}>10000' },
        },
      ],
    }
    expect(
      evaluateRules(schema, { F0000001: 20000 }).hidden.F0000002,
    ).toBe(true)
    expect(
      evaluateRules(schema, { F0000001: 5000 }).hidden.F0000002,
    ).toBe(false)
  })

  it('later set overrides earlier set on same target', () => {
    const schema: Pick<FormSchema, 'rules'> = {
      rules: [
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'F0000001', value: 1 },
          action: 'set',
          target: 'F0000002',
          value: 'first',
        },
        {
          kind: 'linkage',
          when: { operator: 'eq', field: 'F0000001', value: 1 },
          action: 'set',
          target: 'F0000002',
          value: 'second',
        },
      ],
    }
    expect(evaluateRules(schema, { F0000001: 1 }).valuesPatch.F0000002).toBe(
      'second',
    )
  })
})
