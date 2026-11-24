/** 校验与默认值工具单测 */
import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION, type FormSchema } from '@scorpio/core'
import { collectDefaultValues } from './defaults'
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
