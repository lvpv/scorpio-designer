/** 校验与默认值工具单测 */
import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION, type FormSchema } from '@scorpio/designer-core'
import { collectDefaultValues, recomputeFormulaDefaults } from './defaults'
import { validateFields } from './validate'

const schema: FormSchema = {
  schemaVersion: SCHEMA_VERSION,
  code: 'Dtest',
  fieldSeq: 2,
  fields: [
    {
      code: 'F0000001',
      type: 'input',
      label: '姓名',
      props: { required: true, defaultValue: '' },
    },
    {
      code: 'F0000002',
      type: 'input',
      label: '备注',
      props: { pattern: '^[a-z]+$', defaultValue: 'abc' },
    },
  ],
}

describe('collectDefaultValues', () => {
  it('picks defaultValue from props', () => {
    expect(collectDefaultValues(schema)).toEqual({
      F0000001: '',
      F0000002: 'abc',
    })
  })
})

describe('recomputeFormulaDefaults', () => {
  it('refreshes defaultFormula when dependency changes', () => {
    const s: FormSchema = {
      schemaVersion: SCHEMA_VERSION,
      code: 'Dfx',
      fieldSeq: 2,
      fields: [
        { code: 'qty', type: 'number', label: '数量', props: {} },
        {
          code: 'amt',
          type: 'number',
          label: '金额',
          props: {
            defaultValueMode: 'formula',
            defaultFormula: '{qty}*2',
          },
        },
      ],
    }
    expect(recomputeFormulaDefaults(s, { qty: 10, amt: 0 }).amt).toBe(20)
    expect(recomputeFormulaDefaults(s, { qty: 7, amt: 999 }).amt).toBe(14)
  })

  it('recomputes formula/summary expression', () => {
    const s: FormSchema = {
      schemaVersion: SCHEMA_VERSION,
      code: 'Dexpr',
      fieldSeq: 2,
      fields: [
        { code: 'price', type: 'number', label: '单价', props: {} },
        {
          code: 'total',
          type: 'formula',
          label: '合计',
          props: { expression: '{price}*3' },
        },
      ],
    }
    expect(collectDefaultValues(s).total).toBe(0)
    expect(recomputeFormulaDefaults(s, { price: 4, total: 0 }).total).toBe(12)
    expect(recomputeFormulaDefaults(s, { price: 7, total: 99 }).total).toBe(21)
  })
})

describe('validateFields', () => {
  it('requires visible required fields', () => {
    const errors = validateFields({
      fields: schema.fields,
      values: { F0000001: '', F0000002: 'abc' },
      hidden: {},
      getPlugin: () => undefined,
    })
    expect(errors.F0000001).toBe('请完善必填信息')
  })

  it('skips hidden required fields', () => {
    const errors = validateFields({
      fields: schema.fields,
      values: { F0000001: '', F0000002: 'abc' },
      hidden: { F0000001: true },
      getPlugin: () => undefined,
    })
    expect(errors.F0000001).toBeUndefined()
  })

  it('checks pattern', () => {
    const errors = validateFields({
      fields: schema.fields,
      values: { F0000001: 'ok', F0000002: 'ABC' },
      hidden: {},
      getPlugin: () => undefined,
    })
    expect(errors.F0000002).toBeTruthy()
  })
})
